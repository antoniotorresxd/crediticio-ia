"""
modelo.py
---------
Módulo de PROCESAMIENTO (parte de Machine Learning).

- Entrena y compara Regresión Logística y Random Forest.
- Elige el mejor según ROC-AUC sobre el conjunto de prueba.
- Guarda el modelo (models/modelo.joblib) y sus métricas (models/metricas.json).
- Predice la probabilidad de morosidad de clientes nuevos y explica qué
  variables empujan más el riesgo.
"""

import json
from datetime import datetime

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, confusion_matrix, f1_score,
                             precision_score, recall_score, roc_auc_score,
                             roc_curve)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

import carga
import config

# Modelo cargado en memoria (se llena la primera vez que se usa)
_paquete_modelo = None


# ---------------------------------------------------------------------------
# Definición de modelos candidatos
# ---------------------------------------------------------------------------
def crear_modelos():
    """
    Devuelve los dos modelos a comparar. Ambos usan class_weight="balanced"
    porque solo ~6.7 % de los clientes son morosos: así el modelo da más peso
    a la clase minoritaria en lugar de predecir siempre "no moroso".
    """
    return {
        "Regresión Logística": Pipeline([
            ("escalado", StandardScaler()),   # la regresión logística necesita escalas similares
            ("clasificador", LogisticRegression(
                class_weight="balanced", max_iter=1000, random_state=config.SEMILLA)),
        ]),
        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            max_depth=12,
            min_samples_leaf=20,
            class_weight="balanced",
            n_jobs=-1,
            random_state=config.SEMILLA,
        ),
    }


def importancia_variables(modelo):
    """
    Importancia de cada variable, normalizada para que sume 1.
    - Random Forest: feature_importances_ (reducción media de impureza).
    - Regresión Logística: valor absoluto de los coeficientes (variables escaladas).
    """
    if isinstance(modelo, Pipeline):
        valores = np.abs(modelo.named_steps["clasificador"].coef_[0])
    else:
        valores = modelo.feature_importances_
    valores = valores / valores.sum()

    lista = [
        {"variable": var, "nombre": config.NOMBRES_ES[var], "importancia": round(float(v), 4)}
        for var, v in zip(config.PREDICTORAS, valores)
    ]
    return sorted(lista, key=lambda x: x["importancia"], reverse=True)


def puntos_curva_roc(y_real, y_prob, max_puntos=100):
    """Calcula la curva ROC y la reduce a ~100 puntos para graficarla."""
    fpr, tpr, _ = roc_curve(y_real, y_prob)
    indices = np.linspace(0, len(fpr) - 1, min(max_puntos, len(fpr))).astype(int)
    return [{"fpr": round(float(fpr[i]), 4), "tpr": round(float(tpr[i]), 4)} for i in indices]


def evaluar(modelo, X_prueba, y_prueba):
    """Calcula todas las métricas de un modelo sobre el conjunto de prueba."""
    y_prob = modelo.predict_proba(X_prueba)[:, 1]
    y_pred = (y_prob >= 0.5).astype(int)
    vn, fp, fn, vp = confusion_matrix(y_prueba, y_pred).ravel()

    return {
        "accuracy": round(float(accuracy_score(y_prueba, y_pred)), 4),
        "precision": round(float(precision_score(y_prueba, y_pred)), 4),
        "recall": round(float(recall_score(y_prueba, y_pred)), 4),
        "f1": round(float(f1_score(y_prueba, y_pred)), 4),
        "roc_auc": round(float(roc_auc_score(y_prueba, y_prob)), 4),
        "matriz_confusion": {
            "verdaderos_negativos": int(vn), "falsos_positivos": int(fp),
            "falsos_negativos": int(fn), "verdaderos_positivos": int(vp),
        },
        "curva_roc": puntos_curva_roc(y_prueba, y_prob),
        "importancia": importancia_variables(modelo),
    }


# ---------------------------------------------------------------------------
# Entrenamiento
# ---------------------------------------------------------------------------
def entrenar():
    """
    Entrena ambos modelos, los compara y guarda el mejor junto con sus métricas.
    Devuelve el diccionario de métricas.
    """
    df = carga.cargar_clientes()
    X = df[config.PREDICTORAS]
    y = df[config.OBJETIVO]

    # División estratificada: train y test conservan la misma proporción de morosos
    X_ent, X_pru, y_ent, y_pru = train_test_split(
        X, y, test_size=config.PROPORCION_PRUEBA, stratify=y, random_state=config.SEMILLA
    )

    resultados = {}
    modelos_entrenados = {}
    for nombre, modelo in crear_modelos().items():
        print(f"[modelo] Entrenando {nombre} ...")
        modelo.fit(X_ent, y_ent)
        resultados[nombre] = evaluar(modelo, X_pru, y_pru)
        modelos_entrenados[nombre] = modelo
        print(f"[modelo]   ROC-AUC = {resultados[nombre]['roc_auc']}")

    # El mejor modelo es el de mayor ROC-AUC
    mejor = max(resultados, key=lambda n: resultados[n]["roc_auc"])
    print(f"[modelo] Mejor modelo: {mejor}")

    metricas = {
        "modelo_elegido": mejor,
        "criterio": "ROC-AUC",
        "fecha_entrenamiento": datetime.now().isoformat(timespec="seconds"),
        "registros_entrenamiento": int(len(X_ent)),
        "registros_prueba": int(len(X_pru)),
        "umbral_clasificacion": 0.5,
        **{k: v for k, v in resultados[mejor].items()},
        "comparacion": [
            {"modelo": nombre, **{k: v for k, v in res.items()
                                  if k not in ("curva_roc", "importancia", "matriz_confusion")}}
            for nombre, res in resultados.items()
        ],
        "curvas_roc": {nombre: res["curva_roc"] for nombre, res in resultados.items()},
        "detalle_modelos": {
            nombre: {"matriz_confusion": res["matriz_confusion"], "importancia": res["importancia"]}
            for nombre, res in resultados.items()
        },
    }

    # Guardar archivos: modelo (binario con joblib) y métricas (texto JSON)
    config.asegurar_directorios()
    paquete = {
        "modelo": modelos_entrenados[mejor],
        "nombre": mejor,
        "parametros_limpieza": carga.obtener_parametros(),
    }
    joblib.dump(paquete, config.RUTA_MODELO)
    with open(config.RUTA_METRICAS, "w", encoding="utf-8") as archivo:
        json.dump(metricas, archivo, ensure_ascii=False, indent=2)

    global _paquete_modelo
    _paquete_modelo = paquete
    return metricas


def modelo_existe():
    return config.RUTA_MODELO.exists() and config.RUTA_METRICAS.exists()


def cargar_modelo():
    """Carga el modelo desde disco (solo la primera vez)."""
    global _paquete_modelo
    if _paquete_modelo is None:
        _paquete_modelo = joblib.load(config.RUTA_MODELO)
    return _paquete_modelo


def leer_metricas():
    with open(config.RUTA_METRICAS, encoding="utf-8") as archivo:
        return json.load(archivo)


# ---------------------------------------------------------------------------
# Predicción
# ---------------------------------------------------------------------------
def nivel_riesgo(probabilidad):
    """Traduce una probabilidad a nivel de riesgo usando los umbrales de config."""
    if probabilidad < config.UMBRAL_RIESGO_MEDIO:
        return "Bajo"
    elif probabilidad < config.UMBRAL_RIESGO_ALTO:
        return "Medio"
    return "Alto"


def calcular_factores(modelo, X, prob_original, medianas):
    """
    Explica la predicción de cada fila: para cada variable se reemplaza su valor
    por la mediana del dataset (un "cliente típico") y se vuelve a predecir.
    Contribución = prob_original - prob_con_mediana.
      > 0  la variable AUMENTA el riesgo de este cliente
      < 0  la variable lo DISMINUYE
    Devuelve una matriz (filas x variables) con las contribuciones.
    """
    contribuciones = np.zeros((len(X), len(config.PREDICTORAS)))
    for j, variable in enumerate(config.PREDICTORAS):
        X_mod = X.copy()
        X_mod[variable] = medianas[variable]
        contribuciones[:, j] = prob_original - modelo.predict_proba(X_mod)[:, 1]
    return contribuciones


def top_factores(fila_contrib, fila_datos, medianas, n=3):
    """Los n factores que más empujan el riesgo hacia arriba para un cliente."""
    orden = np.argsort(fila_contrib)[::-1][:n]
    factores = []
    for j in orden:
        variable = config.PREDICTORAS[j]
        factores.append({
            "variable": variable,
            "nombre": config.NOMBRES_ES[variable],
            "valor": round(float(fila_datos[variable]), 4),
            "mediana": round(float(medianas[variable]), 4),
            "contribucion": round(float(fila_contrib[j]), 4),
            "efecto": "aumenta" if fila_contrib[j] > 0 else "disminuye",
        })
    return factores


def predecir_df(df_entrada):
    """
    Predice un DataFrame con las 10 predictoras (crudas). Limpia los datos con
    los mismos parámetros del entrenamiento y devuelve una lista de resultados.
    """
    paquete = cargar_modelo()
    modelo = paquete["modelo"]
    parametros = paquete["parametros_limpieza"]
    medianas = parametros["medianas"]

    X = carga.limpiar_datos(df_entrada[config.PREDICTORAS], parametros)[config.PREDICTORAS]
    probabilidades = modelo.predict_proba(X)[:, 1]
    contribuciones = calcular_factores(modelo, X, probabilidades, medianas)

    resultados = []
    for i in range(len(X)):
        prob = float(probabilidades[i])
        resultados.append({
            "probabilidad": round(prob, 4),
            "nivel": nivel_riesgo(prob),
            "factores": top_factores(contribuciones[i], X.iloc[i], medianas),
        })
    return resultados


def predecir_cliente(datos):
    """Predice un solo cliente a partir de un diccionario con las 10 variables."""
    df = pd.DataFrame([datos], columns=config.PREDICTORAS)
    resultado = predecir_df(df)[0]
    resultado["modelo"] = cargar_modelo()["nombre"]
    return resultado
