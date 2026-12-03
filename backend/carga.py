"""
carga.py
--------
Módulo de CARGA DE DATOS.

1. Lee el CSV original de Kaggle.
2. Calcula los parámetros de limpieza (percentiles, medianas, máximos válidos).
3. Limpia los datos con esos parámetros.
4. Guarda el resultado en la tabla `clientes` de SQLite.

Los mismos parámetros de limpieza se reutilizan después para limpiar los datos
de un cliente nuevo antes de predecir (ver `limpiar_datos`).
"""

import pandas as pd

import config
import db


# ---------------------------------------------------------------------------
# Lectura de archivos
# ---------------------------------------------------------------------------
def leer_csv(ruta):
    """
    Lee el CSV del dataset. La primera columna (sin nombre) es solo un índice,
    así que se descarta.
    """
    if not ruta.exists():
        raise FileNotFoundError(
            f"No se encontró el dataset en {ruta}. Descárgalo de Kaggle (ver README)."
        )
    df = pd.read_csv(ruta)
    # Columna índice sin nombre: pandas la llama "Unnamed: 0"
    columnas_indice = [c for c in df.columns if c.startswith("Unnamed")]
    return df.drop(columns=columnas_indice)


# ---------------------------------------------------------------------------
# Limpieza
# ---------------------------------------------------------------------------
def calcular_parametros_limpieza(df):
    """
    Obtiene, a partir del dataset de entrenamiento, los valores necesarios para
    limpiar cualquier registro:
      - limites:  percentil 99 de las columnas con valores extremos
      - max_validos: máximo conteo real (sin 96/98) en columnas de atrasos
      - medianas: mediana de cada predictora (para imputar nulos)
    """
    parametros = {"limites": {}, "max_validos": {}, "medianas": {}}

    for columna in config.COLUMNAS_RECORTE:
        parametros["limites"][columna] = float(df[columna].quantile(config.PERCENTIL_RECORTE))

    for columna in config.COLUMNAS_ATRASOS:
        validos = df.loc[~df[columna].isin(config.CODIGOS_ATIPICOS), columna]
        parametros["max_validos"][columna] = int(validos.max())

    # Las medianas se calculan DESPUÉS de recortar, para que coincidan con los datos limpios
    temporal = aplicar_recortes(df.copy(), parametros)
    for columna in config.PREDICTORAS:
        parametros["medianas"][columna] = float(temporal[columna].median())

    return parametros


def aplicar_recortes(df, parametros):
    """Recorta valores extremos y reemplaza los códigos 96/98 de atrasos."""
    for columna, limite in parametros["limites"].items():
        if columna in df:
            df[columna] = df[columna].clip(lower=0, upper=limite)

    # 96 y 98 no son conteos reales: se tratan como atípicos y se sustituyen por el
    # máximo conteo válido de la columna (siguen indicando "muchos atrasos").
    for columna, maximo in parametros["max_validos"].items():
        if columna in df:
            es_codigo = df[columna].isin(config.CODIGOS_ATIPICOS)
            df.loc[es_codigo, columna] = maximo
    return df


def limpiar_datos(df, parametros):
    """
    Aplica la limpieza completa a un DataFrame con las 10 predictoras:
    recortes + imputación de nulos con la mediana.
    """
    df = df.copy()
    for columna in config.PREDICTORAS:
        df[columna] = pd.to_numeric(df[columna], errors="coerce")
    df = aplicar_recortes(df, parametros)
    for columna in config.PREDICTORAS:
        df[columna] = df[columna].fillna(parametros["medianas"][columna])
    return df


# ---------------------------------------------------------------------------
# Proceso completo de importación
# ---------------------------------------------------------------------------
def importar_dataset():
    """
    Lee el CSV, lo limpia y lo guarda en SQLite. Devuelve el número de filas
    guardadas. También registra en `metadatos` los nulos originales y los
    parámetros de limpieza.
    """
    print(f"[carga] Leyendo {config.CSV_ENTRENAMIENTO} ...")
    df = leer_csv(config.CSV_ENTRENAMIENTO)
    filas_originales = len(df)

    # Información del dataset ANTES de limpiar (para el resumen)
    nulos_originales = {c: int(n) for c, n in df.isna().sum().items()}
    codigos_96_98 = {
        c: int(df[c].isin(config.CODIGOS_ATIPICOS).sum()) for c in config.COLUMNAS_ATRASOS
    }

    # Filtrar edad = 0 (registro inválido)
    edad_cero = int((df["age"] == 0).sum())
    df = df[df["age"] > 0].reset_index(drop=True)

    parametros = calcular_parametros_limpieza(df)
    df = limpiar_datos(df, parametros)

    # Columnas enteras: se guardan como int para que la tabla quede limpia
    columnas_enteras = [c for c in config.PREDICTORAS
                        if c not in ("RevolvingUtilizationOfUnsecuredLines", "DebtRatio")]
    df[columnas_enteras] = df[columnas_enteras].round().astype(int)
    df[config.OBJETIVO] = df[config.OBJETIVO].astype(int)

    # Guardar en SQLite (reemplaza la tabla si ya existía)
    df.insert(0, "id", range(1, len(df) + 1))
    with db.conexion() as con:
        df.to_sql("clientes", con, if_exists="replace", index=False, chunksize=10000)
        con.execute("CREATE INDEX IF NOT EXISTS idx_clientes_edad ON clientes(age)")
        con.execute(f"CREATE INDEX IF NOT EXISTS idx_clientes_obj ON clientes({config.OBJETIVO})")

    db.guardar_metadato("parametros_limpieza", parametros)
    db.guardar_metadato("info_carga", {
        "filas_originales": filas_originales,
        "filas_limpias": len(df),
        "nulos_originales": nulos_originales,
        "codigos_96_98": codigos_96_98,
        "edad_cero_eliminados": edad_cero,
    })
    print(f"[carga] {len(df)} registros guardados en SQLite.")
    return len(df)


def cargar_clientes():
    """Lee la tabla clientes completa como DataFrame (sin la columna id)."""
    with db.conexion() as con:
        df = pd.read_sql_query("SELECT * FROM clientes", con)
    return df.drop(columns=["id"])


def obtener_parametros():
    """Parámetros de limpieza guardados durante la importación."""
    return db.leer_metadato("parametros_limpieza")
