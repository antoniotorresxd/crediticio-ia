# CrediRiesgo · Sistema de Evaluación de Riesgo Crediticio

Sistema web, con presentación de informe académico, que estima la **probabilidad de que un cliente caiga en morosidad grave** (atraso de 90 días
o más en los próximos 2 años) usando Machine Learning sobre el dataset *Give Me Some Credit*.

Incluye un backend en Flask con un modelo de scikit-learn y una base de datos SQLite, y un frontend en
React con estilo de informe académico (figuras y tablas numeradas) que incluye indicadores, gráficas, explorador de datos, evaluación individual,
carga masiva por CSV e historial de consultas.

---

## Dataset

| Dato | Valor |
|---|---|
| Nombre | Give Me Some Credit |
| Autores | Credit Fusion & Will Cukierski (2011) |
| Fuente | Kaggle: <https://www.kaggle.com/c/GiveMeSomeCredit> |
| Archivo usado | `cs-training.csv` → guardado como `data/GiveMeSomeCredit-training.csv` |
| Registros | 150,000 (149,999 tras la limpieza) |
| Variables | 1 objetivo + 10 predictoras |
| Morosidad | 6.68 % (clases desbalanceadas) |

**Cómo obtenerlo:** entra a la competencia en Kaggle → pestaña *Data* → descarga `cs-training.csv`,
renómbralo a `GiveMeSomeCredit-training.csv` y colócalo en la carpeta `data/`.
El CSV no se sube al repositorio (`data/*.csv` está en `.gitignore`).

### Variables

| Columna | Descripción |
|---|---|
| `SeriousDlqin2yrs` | **Objetivo.** 1 = atraso de 90+ días en los últimos 2 años |
| `RevolvingUtilizationOfUnsecuredLines` | Saldo de tarjetas/líneas personales ÷ su límite |
| `age` | Edad en años |
| `NumberOfTime30-59DaysPastDueNotWorse` | Veces con atraso de 30-59 días |
| `DebtRatio` | Pagos mensuales de deuda y gastos fijos ÷ ingreso mensual |
| `MonthlyIncome` | Ingreso mensual |
| `NumberOfOpenCreditLinesAndLoans` | Créditos y líneas abiertas |
| `NumberOfTimes90DaysLate` | Veces con atraso de 90+ días |
| `NumberRealEstateLoansOrLines` | Créditos hipotecarios |
| `NumberOfTime60-89DaysPastDueNotWorse` | Veces con atraso de 60-89 días |
| `NumberOfDependents` | Dependientes económicos |

### Limpieza aplicada (`backend/carga.py`)

1. Se descarta la primera columna (índice sin nombre).
2. Se elimina el registro con `age = 0`.
3. `RevolvingUtilizationOfUnsecuredLines`, `DebtRatio` y `MonthlyIncome` se recortan al **percentil 99**.
4. En las tres columnas de atrasos, los códigos **96 y 98** (269 registros) no son conteos reales: se tratan
   como atípicos y se reemplazan por el máximo conteo válido de la columna (13, 17 y 11).
5. Los nulos de `MonthlyIncome` (29,731) y `NumberOfDependents` (3,924) se imputan con la **mediana**.

Los mismos parámetros (percentiles, máximos y medianas) se guardan con el modelo y se aplican a cada
cliente nuevo antes de predecir.

---

## Arquitectura

```
┌──────────────────────┐        ┌─────────────────────────────────────────────┐
│ Navegador            │        │ docker compose                              │
│ http://localhost:3000│──────▶ │  web  (nginx :80 → host :3000)              │
└──────────────────────┘        │   ├─ sirve el build de React (Vite)         │
                                │   └─ /api/* ──proxy──▶ api (gunicorn :5000) │
                                │                         ├─ Flask + blueprints│
                                │                         ├─ scikit-learn      │
                                │                         └─ SQLite            │
                                │  Volúmenes: ./data (ro) · modelos · basedatos│
                                └─────────────────────────────────────────────┘
```

```
backend/
  app.py              # crea la app Flask, inicializa datos/modelo y registra rutas
  config.py           # rutas de archivos, columnas, parámetros de limpieza, umbrales de riesgo
  carga.py            # lee el CSV, limpia y guarda en SQLite
  procesamiento.py    # estadística descriptiva y agregados para gráficas
  modelo.py           # entrenamiento, evaluación, guardado y predicción (+ factores)
  db.py               # conexión SQLite y tablas (clientes, predicciones, metadatos)
  routes/             # blueprints: dataset, stats, modelo, prediccion
frontend/
  src/api.js          # cliente de la API
  src/pages/          # Dashboard, Explorar, Modelo, Evaluar, CargaMasiva, Historial
  src/components/     # Sidebar, UI (tarjetas, KPI, estados), gráficas, medidor
  nginx.conf          # sirve el build y hace proxy de /api → api:5000
data/                 # CSV del dataset (volumen de solo lectura)
docker-compose.yml
```

### Flujo al arrancar

1. Se crean las tablas de SQLite.
2. Si la tabla `clientes` está vacía, se importa y limpia el CSV.
3. Si no existe `models/modelo.joblib`, se entrenan **Regresión Logística** y **Random Forest**
   (ambos con `class_weight="balanced"`, split 80/20 estratificado), se elige el de mayor **ROC-AUC** y se
   guardan `modelo.joblib` y `metricas.json`.

Gunicorn se ejecuta con `--preload`, así que este proceso corre una sola vez antes de crear los workers.
La primera vez tarda menos de un minuto; en arranques posteriores se reutilizan los volúmenes.

### Factores de riesgo

Para explicar cada predicción, el sistema reemplaza una variable a la vez por la mediana del dataset
(un "cliente típico") y mide cuánto cambia la probabilidad. Las 3 variables que más la elevan se
reportan como factores principales (en puntos porcentuales).

### Niveles de riesgo (`config.py`)

| Probabilidad | Nivel |
|---|---|
| < 0.30 | Bajo |
| 0.30 – 0.59 | Medio |
| ≥ 0.60 | Alto |

---

## Resultados del modelo

Conjunto de prueba: 30,000 registros (20 %, estratificado). Umbral de clasificación: 0.5.

| Métrica | Regresión Logística | **Random Forest (elegido)** |
|---|---|---|
| Accuracy | 0.7994 | **0.8328** |
| Precision | 0.2151 | **0.2450** |
| Recall | **0.7556** | 0.7212 |
| F1 | 0.3348 | **0.3657** |
| ROC-AUC | 0.8590 | **0.8679** |

Matriz de confusión (Random Forest): VN = 23,538 · FP = 4,457 · FN = 559 · VP = 1,446.

Variables más importantes: uso de crédito revolvente (34.8 %), atrasos de 90+ días (17.9 %),
atrasos de 30-59 días (16.7 %), atrasos de 60-89 días (8.9 %), edad (6.1 %).

> La precisión baja es esperable: con `class_weight="balanced"` el modelo prioriza detectar morosos
> (recall alto) a cambio de más falsos positivos. En riesgo crediticio es preferible revisar de más que
> aprobar a quien no pagará. Las cifras pueden variar ligeramente según la versión de scikit-learn.

---

## Cómo correrlo

### Con Docker (recomendado)

Requisitos: Docker y Docker Compose. Coloca el CSV en `data/` y ejecuta:

```bash
docker compose up --build
```

Abre <http://localhost:3000>. La primera vez el servicio `api` importa el CSV y entrena el modelo;
`web` espera a que el healthcheck de `api` esté en verde.

Para empezar desde cero (borrar la base de datos y reentrenar el modelo):

```bash
docker compose down -v
```

### En local (desarrollo)

```bash
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python app.py                     # API en http://localhost:5000
```

```bash
cd frontend && npm install && npm run dev   # http://localhost:5173 (proxy /api → :5000)
```

---

## API (prefijo `/api`)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio |
| GET | `/dataset/resumen` | Total de registros, columnas, nulos originales, % de morosidad |
| GET | `/dataset/registros?page=&size=&edad_min=&edad_max=&moroso=` | Tabla paginada con filtros |
| GET | `/stats` | Descriptivas, histogramas, morosidad por edad/atrasos/ingreso, correlación |
| GET | `/modelo/metricas` | Métricas, matriz de confusión, curva ROC, importancia, comparación |
| POST | `/predecir` | JSON con las 10 variables → probabilidad, nivel y 3 factores (se guarda en el historial) |
| GET | `/predicciones` | Historial de consultas |
| POST | `/predecir/lote` | CSV (campo `archivo`) → resultados + enlace de descarga |
| GET | `/predecir/lote/<archivo>` | Descarga el CSV de resultados |

Ejemplo:

```bash
curl -X POST http://localhost:3000/api/predecir -H "Content-Type: application/json" -d '{"RevolvingUtilizationOfUnsecuredLines":0.35,"age":45,"NumberOfTime30-59DaysPastDueNotWorse":0,"DebtRatio":0.3,"MonthlyIncome":5400,"NumberOfOpenCreditLinesAndLoans":8,"NumberOfTimes90DaysLate":0,"NumberRealEstateLoansOrLines":1,"NumberOfTime60-89DaysPastDueNotWorse":0,"NumberOfDependents":1}'
```

Para la carga masiva hay un archivo de ejemplo en `frontend/public/ejemplo_lote.csv`
(también se puede descargar desde la página *Carga masiva*).

---

## Relación con la rúbrica

| Módulo | Dónde |
|---|---|
| Carga de datos | `carga.py` (CSV → limpieza → SQLite al arrancar), `POST /predecir/lote` |
| Procesamiento | `procesamiento.py` (estadística descriptiva), `modelo.py` (RL vs RF) |
| Visualización | Secciones 1-3: cifras resumen, tablas, figuras con Recharts y mapa de correlación |
| Interacción | Formulario de evaluación individual, filtros de exploración, registro de consultas y evaluación por lote |
| Funciones / control / archivos / modularización | Módulos separados por responsabilidad; lectura y escritura de CSV, JSON y joblib; validaciones con `if`/`for` |

---

## Capturas sugeridas para el reporte

1. **Panorama general**: resumen, cifras clave y Figuras 1-4 (morosidad por atrasos, edad e ingreso).
2. **Exploración de datos**: Tabla 1 filtrada (por ejemplo, edad 30-40, solo morosos), Tabla 2 de estadística descriptiva y Figura 6 (correlación).
3. **Modelo predictivo**: metodología, Tabla 3 (comparación), Figura 7 (curva ROC) y Figura 8 (matriz de confusión).
4. **Evaluación individual**: resultado del caso de ejemplo «riesgo alto» con la escala de probabilidad y la tabla de factores.
5. **Evaluación por lote**: Tabla 4 con los resultados del CSV de ejemplo y el botón de descarga.
6. **Registro de consultas**: Tabla 5 con una fila desplegada.
7. **Terminal**: `docker compose ps` con ambos servicios en estado *healthy*.
