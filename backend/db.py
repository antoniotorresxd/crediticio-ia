"""
db.py
-----
Conexión a SQLite y creación de tablas.

Tablas:
  - clientes     : registros del dataset ya limpios (los crea carga.py con pandas)
  - predicciones : historial de consultas hechas desde el formulario
  - metadatos    : pares clave/valor en JSON (nulos originales, parámetros de limpieza...)
"""

import json
import sqlite3
from contextlib import contextmanager

import config

ESQUEMA = """
CREATE TABLE IF NOT EXISTS predicciones (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha         TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    datos         TEXT    NOT NULL,   -- JSON con las 10 variables de entrada
    probabilidad  REAL    NOT NULL,
    nivel         TEXT    NOT NULL,   -- Bajo / Medio / Alto
    factores      TEXT    NOT NULL,   -- JSON con los 3 factores principales
    modelo        TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS metadatos (
    clave  TEXT PRIMARY KEY,
    valor  TEXT NOT NULL              -- JSON
);
"""


def obtener_conexion():
    """Abre una conexión nueva a la base de datos (una por petición)."""
    config.asegurar_directorios()
    conexion = sqlite3.connect(config.RUTA_DB)
    conexion.row_factory = sqlite3.Row  # permite acceder a columnas por nombre
    return conexion


@contextmanager
def conexion():
    """Context manager: abre, confirma (commit) y cierra la conexión."""
    con = obtener_conexion()
    try:
        yield con
        con.commit()
    finally:
        con.close()


def crear_tablas():
    """Crea las tablas fijas si no existen."""
    with conexion() as con:
        con.executescript(ESQUEMA)


def tabla_existe(nombre):
    """Indica si una tabla existe en la base de datos."""
    with conexion() as con:
        fila = con.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name=?", (nombre,)
        ).fetchone()
    return fila is not None


def contar_clientes():
    """Número de registros en la tabla clientes (0 si aún no existe)."""
    if not tabla_existe("clientes"):
        return 0
    with conexion() as con:
        return con.execute("SELECT COUNT(*) FROM clientes").fetchone()[0]


# ---------------------------------------------------------------------------
# Metadatos (clave -> JSON)
# ---------------------------------------------------------------------------
def guardar_metadato(clave, valor):
    with conexion() as con:
        con.execute(
            "INSERT OR REPLACE INTO metadatos (clave, valor) VALUES (?, ?)",
            (clave, json.dumps(valor)),
        )


def leer_metadato(clave, por_defecto=None):
    with conexion() as con:
        fila = con.execute("SELECT valor FROM metadatos WHERE clave=?", (clave,)).fetchone()
    return json.loads(fila["valor"]) if fila else por_defecto


# ---------------------------------------------------------------------------
# Predicciones (historial)
# ---------------------------------------------------------------------------
def guardar_prediccion(datos, probabilidad, nivel, factores, modelo):
    """Inserta una consulta en el historial y devuelve su id."""
    with conexion() as con:
        cursor = con.execute(
            """INSERT INTO predicciones (datos, probabilidad, nivel, factores, modelo)
               VALUES (?, ?, ?, ?, ?)""",
            (json.dumps(datos), probabilidad, nivel, json.dumps(factores), modelo),
        )
        return cursor.lastrowid


def listar_predicciones(limite=200):
    """Devuelve las consultas más recientes primero."""
    with conexion() as con:
        filas = con.execute(
            "SELECT * FROM predicciones ORDER BY id DESC LIMIT ?", (limite,)
        ).fetchall()
    resultado = []
    for fila in filas:
        resultado.append({
            "id": fila["id"],
            "fecha": fila["fecha"],
            "datos": json.loads(fila["datos"]),
            "probabilidad": fila["probabilidad"],
            "nivel": fila["nivel"],
            "factores": json.loads(fila["factores"]),
            "modelo": fila["modelo"],
        })
    return resultado


def contar_predicciones():
    with conexion() as con:
        return con.execute("SELECT COUNT(*) FROM predicciones").fetchone()[0]
