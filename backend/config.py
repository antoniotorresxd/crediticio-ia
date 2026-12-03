"""
config.py
---------
Configuración central del sistema: rutas de archivos, nombres de columnas,
parámetros de limpieza y umbrales de riesgo.

Todas las rutas pueden sobrescribirse con variables de entorno, lo que
permite usar la misma configuración en local y dentro de Docker.
"""

import os
from pathlib import Path

# ---------------------------------------------------------------------------
# Rutas de archivos
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent

# Carpeta del CSV original (en Docker se monta como volumen de solo lectura)
DATA_DIR = Path(os.getenv("DATA_DIR", BASE_DIR.parent / "data"))
CSV_ENTRENAMIENTO = Path(
    os.getenv("CSV_ENTRENAMIENTO", DATA_DIR / "GiveMeSomeCredit-training.csv")
)

# Carpeta donde se guardan el modelo entrenado y sus métricas
MODELS_DIR = Path(os.getenv("MODELS_DIR", BASE_DIR / "models"))
RUTA_MODELO = MODELS_DIR / "modelo.joblib"
RUTA_METRICAS = MODELS_DIR / "metricas.json"

# Carpeta de la base de datos SQLite y de los CSV exportados por lote
DB_DIR = Path(os.getenv("DB_DIR", BASE_DIR / "db"))
RUTA_DB = DB_DIR / "crediticio.db"
EXPORT_DIR = DB_DIR / "exportaciones"

# ---------------------------------------------------------------------------
# Columnas del dataset
# ---------------------------------------------------------------------------
OBJETIVO = "SeriousDlqin2yrs"

# Las 10 variables predictoras, en el orden en que las recibe el modelo
PREDICTORAS = [
    "RevolvingUtilizationOfUnsecuredLines",
    "age",
    "NumberOfTime30-59DaysPastDueNotWorse",
    "DebtRatio",
    "MonthlyIncome",
    "NumberOfOpenCreditLinesAndLoans",
    "NumberOfTimes90DaysLate",
    "NumberRealEstateLoansOrLines",
    "NumberOfTime60-89DaysPastDueNotWorse",
    "NumberOfDependents",
]

# Nombres legibles en español (se usan en la API y en el frontend)
NOMBRES_ES = {
    "SeriousDlqin2yrs": "Moroso (90+ días en 2 años)",
    "RevolvingUtilizationOfUnsecuredLines": "Uso de crédito revolvente",
    "age": "Edad",
    "NumberOfTime30-59DaysPastDueNotWorse": "Atrasos de 30-59 días",
    "DebtRatio": "Razón de deuda",
    "MonthlyIncome": "Ingreso mensual",
    "NumberOfOpenCreditLinesAndLoans": "Créditos y préstamos abiertos",
    "NumberOfTimes90DaysLate": "Atrasos de 90+ días",
    "NumberRealEstateLoansOrLines": "Créditos hipotecarios",
    "NumberOfTime60-89DaysPastDueNotWorse": "Atrasos de 60-89 días",
    "NumberOfDependents": "Dependientes económicos",
}

# ---------------------------------------------------------------------------
# Parámetros de limpieza
# ---------------------------------------------------------------------------
# Columnas con valores extremos que se recortan a un percentil alto
COLUMNAS_RECORTE = ["RevolvingUtilizationOfUnsecuredLines", "DebtRatio", "MonthlyIncome"]
PERCENTIL_RECORTE = 0.99

# Columnas de atrasos donde 96 y 98 son códigos especiales (no conteos reales)
COLUMNAS_ATRASOS = [
    "NumberOfTime30-59DaysPastDueNotWorse",
    "NumberOfTimes90DaysLate",
    "NumberOfTime60-89DaysPastDueNotWorse",
]
CODIGOS_ATIPICOS = [96, 98]

# Columnas con nulos que se imputan con la mediana
COLUMNAS_IMPUTAR = ["MonthlyIncome", "NumberOfDependents"]

# ---------------------------------------------------------------------------
# Modelo y riesgo
# ---------------------------------------------------------------------------
SEMILLA = 42
PROPORCION_PRUEBA = 0.2

# Umbrales de probabilidad para clasificar el nivel de riesgo
UMBRAL_RIESGO_MEDIO = 0.3   # prob < 0.3  -> Bajo
UMBRAL_RIESGO_ALTO = 0.6    # prob < 0.6  -> Medio ; prob >= 0.6 -> Alto

# Límite de filas devueltas en JSON al evaluar un lote (el CSV trae todas)
MAX_FILAS_LOTE_JSON = 1000


def asegurar_directorios():
    """Crea las carpetas de trabajo si todavía no existen."""
    for carpeta in (MODELS_DIR, DB_DIR, EXPORT_DIR):
        carpeta.mkdir(parents=True, exist_ok=True)
