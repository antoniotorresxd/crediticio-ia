"""
procesamiento.py
----------------
Módulo de PROCESAMIENTO (parte estadística).

Calcula estadística descriptiva y los agregados que el frontend usa para las
gráficas. Como el dataset no cambia mientras corre el servidor, el resultado se
calcula una sola vez y se guarda en memoria (caché).
"""

from functools import lru_cache

import numpy as np
import pandas as pd

import carga
import config


def _redondear(valor, decimales=4):
    """Convierte tipos de numpy a float de Python redondeado (serializable a JSON)."""
    if valor is None or (isinstance(valor, float) and np.isnan(valor)):
        return None
    return round(float(valor), decimales)


# ---------------------------------------------------------------------------
# Estadística descriptiva
# ---------------------------------------------------------------------------
def descriptivas(df):
    """Media, desviación, mínimo, cuartiles y máximo de cada variable."""
    resultado = []
    for columna in [config.OBJETIVO] + config.PREDICTORAS:
        serie = df[columna]
        resultado.append({
            "variable": columna,
            "nombre": config.NOMBRES_ES[columna],
            "media": _redondear(serie.mean()),
            "desviacion": _redondear(serie.std()),
            "minimo": _redondear(serie.min()),
            "q1": _redondear(serie.quantile(0.25)),
            "mediana": _redondear(serie.median()),
            "q3": _redondear(serie.quantile(0.75)),
            "maximo": _redondear(serie.max()),
        })
    return resultado


# ---------------------------------------------------------------------------
# Histogramas
# ---------------------------------------------------------------------------
def histograma(serie, bordes, formato="{:.0f}"):
    """
    Cuenta cuántos valores caen en cada intervalo [borde_i, borde_i+1).
    Devuelve una lista de {rango, cantidad} lista para graficar.
    """
    conteos, bordes = np.histogram(serie, bins=bordes)
    datos = []
    for i, cantidad in enumerate(conteos):
        etiqueta = f"{formato.format(bordes[i])}-{formato.format(bordes[i + 1])}"
        datos.append({"rango": etiqueta, "cantidad": int(cantidad)})
    return datos


# ---------------------------------------------------------------------------
# Tasa de morosidad por grupos
# ---------------------------------------------------------------------------
def tasa_por_grupo(df, grupos):
    """
    Agrupa por la serie `grupos` (categorías) y calcula, para cada grupo,
    el número de clientes y el porcentaje que cayó en morosidad.
    """
    tabla = (
        df.groupby(grupos, observed=True)[config.OBJETIVO]
        .agg(["count", "mean"])
        .reset_index()
    )
    resultado = []
    for _, fila in tabla.iterrows():
        resultado.append({
            "grupo": str(fila.iloc[0]),
            "clientes": int(fila["count"]),
            "tasa": _redondear(fila["mean"] * 100, 2),  # en porcentaje
        })
    return resultado


def grupos_edad(df):
    bordes = [0, 30, 40, 50, 60, 70, 200]
    etiquetas = ["<30", "30-39", "40-49", "50-59", "60-69", "70+"]
    return pd.cut(df["age"], bins=bordes, labels=etiquetas, right=False)


def grupos_atrasos(df):
    """Total de atrasos (30-59 + 60-89 + 90+), agrupando 5 o más."""
    total = df[config.COLUMNAS_ATRASOS].sum(axis=1)
    return total.apply(lambda n: "5+" if n >= 5 else str(int(n))).rename("atrasos")


def grupos_ingreso(df):
    bordes = [-1, 2000, 4000, 6000, 8000, 10000, 15000, np.inf]
    etiquetas = ["<2k", "2k-4k", "4k-6k", "6k-8k", "8k-10k", "10k-15k", "15k+"]
    return pd.cut(df["MonthlyIncome"], bins=bordes, labels=etiquetas, right=False)


# ---------------------------------------------------------------------------
# Correlación
# ---------------------------------------------------------------------------
def matriz_correlacion(df):
    """Correlación de Pearson entre todas las variables (incluida la objetivo)."""
    columnas = [config.OBJETIVO] + config.PREDICTORAS
    corr = df[columnas].corr().round(3)
    return {
        "variables": columnas,
        "nombres": [config.NOMBRES_ES[c] for c in columnas],
        "valores": corr.values.tolist(),
    }


# ---------------------------------------------------------------------------
# Punto de entrada
# ---------------------------------------------------------------------------
@lru_cache(maxsize=1)
def calcular_estadisticas():
    """Calcula todas las estadísticas una sola vez (se guarda en caché)."""
    df = carga.cargar_clientes()

    return {
        "descriptivas": descriptivas(df),
        "histogramas": {
            "edad": histograma(df["age"], list(range(20, 111, 5))),
            "ingreso": histograma(
                df["MonthlyIncome"],
                list(range(0, int(df["MonthlyIncome"].max()) + 2500, 2500)),
            ),
        },
        "morosidad": {
            "por_edad": tasa_por_grupo(df, grupos_edad(df)),
            "por_atrasos": sorted(
                tasa_por_grupo(df, grupos_atrasos(df)),
                key=lambda g: 99 if g["grupo"] == "5+" else int(g["grupo"]),
            ),
            "por_ingreso": tasa_por_grupo(df, grupos_ingreso(df)),
        },
        "correlacion": matriz_correlacion(df),
    }
