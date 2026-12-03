"""
Rutas del dataset: resumen general y tabla paginada con filtros.
"""

from flask import Blueprint, jsonify, request

import config
import db

bp = Blueprint("dataset", __name__, url_prefix="/api/dataset")


def _entero(nombre, por_defecto=None, minimo=None, maximo=None):
    """Lee un parámetro entero de la URL, validando sus límites."""
    valor = request.args.get(nombre, "").strip()
    if valor == "":
        return por_defecto
    try:
        numero = int(valor)
    except ValueError:
        raise ValueError(f"El parámetro '{nombre}' debe ser un número entero")
    if minimo is not None and numero < minimo:
        numero = minimo
    if maximo is not None and numero > maximo:
        numero = maximo
    return numero


@bp.get("/resumen")
def resumen():
    """Total de registros, columnas, nulos originales y % de morosidad."""
    info = db.leer_metadato("info_carga", {})
    with db.conexion() as con:
        total, morosos = con.execute(
            f"SELECT COUNT(*), SUM({config.OBJETIVO}) FROM clientes"
        ).fetchone()

    columnas = [
        {"variable": c, "nombre": config.NOMBRES_ES[c],
         "tipo": "objetivo" if c == config.OBJETIVO else "predictora",
         "nulos_originales": info.get("nulos_originales", {}).get(c, 0)}
        for c in [config.OBJETIVO] + config.PREDICTORAS
    ]
    return jsonify({
        "total_registros": total,
        "registros_originales": info.get("filas_originales"),
        "registros_eliminados": info.get("edad_cero_eliminados", 0),
        "total_columnas": len(columnas),
        "columnas": columnas,
        "nulos_originales": info.get("nulos_originales", {}),
        "total_nulos_originales": sum(info.get("nulos_originales", {}).values()),
        "codigos_96_98": info.get("codigos_96_98", {}),
        "morosos": int(morosos or 0),
        "porcentaje_morosidad": round(100 * (morosos or 0) / total, 2) if total else 0,
    })


@bp.get("/registros")
def registros():
    """Tabla paginada. Filtros opcionales: edad_min, edad_max y moroso (0/1)."""
    try:
        pagina = _entero("page", 1, minimo=1)
        tamano = _entero("size", 20, minimo=1, maximo=200)
        edad_min = _entero("edad_min")
        edad_max = _entero("edad_max")
        moroso = _entero("moroso")
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    # Se construye el WHERE dinámicamente, siempre con parámetros (evita inyección SQL)
    condiciones, valores = [], []
    if edad_min is not None:
        condiciones.append("age >= ?")
        valores.append(edad_min)
    if edad_max is not None:
        condiciones.append("age <= ?")
        valores.append(edad_max)
    if moroso in (0, 1):
        condiciones.append(f"{config.OBJETIVO} = ?")
        valores.append(moroso)
    where = ("WHERE " + " AND ".join(condiciones)) if condiciones else ""

    with db.conexion() as con:
        total = con.execute(f"SELECT COUNT(*) FROM clientes {where}", valores).fetchone()[0]
        filas = con.execute(
            f"SELECT * FROM clientes {where} ORDER BY id LIMIT ? OFFSET ?",
            valores + [tamano, (pagina - 1) * tamano],
        ).fetchall()

    return jsonify({
        "pagina": pagina,
        "tamano": tamano,
        "total": total,
        "paginas": max(1, -(-total // tamano)),  # división redondeando hacia arriba
        "columnas": ["id", config.OBJETIVO] + config.PREDICTORAS,
        "registros": [dict(fila) for fila in filas],
    })
