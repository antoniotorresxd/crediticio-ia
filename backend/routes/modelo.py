"""
Rutas del modelo de Machine Learning: métricas de evaluación.
"""

from flask import Blueprint, jsonify

import db
import modelo

bp = Blueprint("modelo", __name__, url_prefix="/api/modelo")


@bp.get("/metricas")
def metricas():
    if not modelo.modelo_existe():
        return jsonify({"error": "El modelo aún no ha sido entrenado"}), 503
    datos = modelo.leer_metricas()
    datos["consultas_realizadas"] = db.contar_predicciones()
    return jsonify(datos)
