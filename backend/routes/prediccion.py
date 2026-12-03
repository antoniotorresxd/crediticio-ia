"""
Rutas de predicción: cliente individual, historial y evaluación por lote (CSV).
"""

import re
from datetime import datetime

import pandas as pd
from flask import Blueprint, jsonify, request, send_from_directory

import config
import db
import modelo

bp = Blueprint("prediccion", __name__, url_prefix="/api")

# Rango válido para cada variable de entrada: (mínimo, máximo, permite vacío)
RANGOS = {
    "RevolvingUtilizationOfUnsecuredLines": (0, 100, False),
    "age": (18, 120, False),
    "NumberOfTime30-59DaysPastDueNotWorse": (0, 98, False),
    "DebtRatio": (0, 1_000_000, False),
    "MonthlyIncome": (0, 10_000_000, True),
    "NumberOfOpenCreditLinesAndLoans": (0, 100, False),
    "NumberOfTimes90DaysLate": (0, 98, False),
    "NumberRealEstateLoansOrLines": (0, 100, False),
    "NumberOfTime60-89DaysPastDueNotWorse": (0, 98, False),
    "NumberOfDependents": (0, 30, True),
}


def validar_cliente(datos):
    """
    Revisa que vengan las 10 variables y que sean números dentro de rango.
    Devuelve (datos_limpios, errores). MonthlyIncome y NumberOfDependents
    pueden ir vacíos: el modelo los imputa con la mediana.
    """
    limpios, errores = {}, {}
    for variable, (minimo, maximo, opcional) in RANGOS.items():
        valor = datos.get(variable)
        if valor is None or str(valor).strip() == "":
            if opcional:
                limpios[variable] = None
            else:
                errores[variable] = "Campo obligatorio"
            continue
        try:
            numero = float(valor)
        except (TypeError, ValueError):
            errores[variable] = "Debe ser un número"
            continue
        if not (minimo <= numero <= maximo):
            errores[variable] = f"Debe estar entre {minimo} y {maximo}"
        else:
            limpios[variable] = numero
    return limpios, errores


@bp.post("/predecir")
def predecir():
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return jsonify({"error": "Se esperaba un JSON con las variables del cliente"}), 400

    limpios, errores = validar_cliente(datos)
    if errores:
        return jsonify({"error": "Datos inválidos", "campos": errores}), 400

    resultado = modelo.predecir_cliente(limpios)
    resultado["id"] = db.guardar_prediccion(
        limpios, resultado["probabilidad"], resultado["nivel"],
        resultado["factores"], resultado["modelo"],
    )
    return jsonify(resultado)


@bp.get("/predicciones")
def historial():
    limite = request.args.get("limite", default=200, type=int)
    return jsonify(db.listar_predicciones(max(1, min(limite, 1000))))


@bp.post("/predecir/lote")
def predecir_lote():
    """
    Recibe un CSV (campo 'archivo') con las 10 variables, evalúa todas las filas,
    guarda un CSV con los resultados y devuelve un resumen + vista previa.
    """
    archivo = request.files.get("archivo")
    if archivo is None or archivo.filename == "":
        return jsonify({"error": "Adjunta un archivo CSV en el campo 'archivo'"}), 400
    if not archivo.filename.lower().endswith(".csv"):
        return jsonify({"error": "El archivo debe tener extensión .csv"}), 400

    try:
        df = pd.read_csv(archivo)
    except Exception as error:  # CSV corrupto o vacío
        return jsonify({"error": f"No se pudo leer el CSV: {error}"}), 400

    # Si trae la columna índice sin nombre (como el CSV de Kaggle), se usa como ID
    df = df.rename(columns={c: "id_cliente" for c in df.columns if c.startswith("Unnamed")})
    faltantes = [c for c in config.PREDICTORAS if c not in df.columns]
    if faltantes:
        return jsonify({"error": "Faltan columnas en el CSV", "faltantes": faltantes}), 400
    if df.empty:
        return jsonify({"error": "El CSV no tiene filas"}), 400
    if "id_cliente" not in df.columns:
        df.insert(0, "id_cliente", range(1, len(df) + 1))

    resultados = modelo.predecir_df(df)

    # Armar tabla de salida: ID + variables + resultado
    salida = df[["id_cliente"] + config.PREDICTORAS].copy()
    salida["probabilidad"] = [r["probabilidad"] for r in resultados]
    salida["nivel_riesgo"] = [r["nivel"] for r in resultados]
    for k in range(3):
        # Solo se reporta el factor si realmente aumenta el riesgo del cliente
        salida[f"factor_{k + 1}"] = [
            r["factores"][k]["nombre"] if r["factores"][k]["contribucion"] > 0 else ""
            for r in resultados
        ]

    # Manejo de archivos: guardar el CSV de resultados en disco para descargarlo
    nombre = f"lote_{datetime.now():%Y%m%d_%H%M%S_%f}.csv"
    config.asegurar_directorios()
    salida.to_csv(config.EXPORT_DIR / nombre, index=False, encoding="utf-8")

    conteo = salida["nivel_riesgo"].value_counts().to_dict()
    vista = salida.head(config.MAX_FILAS_LOTE_JSON).astype(object)
    vista = vista.where(pd.notna(vista), None)  # NaN -> null en JSON
    return jsonify({
        "archivo": nombre,
        "descarga": f"/api/predecir/lote/{nombre}",
        "total": len(salida),
        "mostrados": len(vista),
        "resumen": {nivel: int(conteo.get(nivel, 0)) for nivel in ("Bajo", "Medio", "Alto")},
        "probabilidad_media": round(float(salida["probabilidad"].mean()), 4),
        "resultados": vista.to_dict(orient="records"),
    })


@bp.get("/predecir/lote/<nombre>")
def descargar_lote(nombre):
    """Descarga el CSV de resultados generado por /predecir/lote."""
    if not re.fullmatch(r"lote_[0-9_]+\.csv", nombre):
        return jsonify({"error": "Nombre de archivo inválido"}), 400
    return send_from_directory(config.EXPORT_DIR, nombre, as_attachment=True,
                               download_name=f"resultados_{nombre}")
