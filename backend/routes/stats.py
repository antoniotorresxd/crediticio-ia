"""
Rutas de estadística descriptiva y agregados para gráficas.
"""

from flask import Blueprint, jsonify

import procesamiento

bp = Blueprint("stats", __name__, url_prefix="/api")


@bp.get("/stats")
def estadisticas():
    return jsonify(procesamiento.calcular_estadisticas())
