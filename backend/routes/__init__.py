"""
Paquete de rutas (blueprints de Flask). Cada archivo agrupa los endpoints de
un módulo del sistema y se registra en app.py con el prefijo /api.
"""

from .dataset import bp as dataset_bp
from .stats import bp as stats_bp
from .modelo import bp as modelo_bp
from .prediccion import bp as prediccion_bp

BLUEPRINTS = [dataset_bp, stats_bp, modelo_bp, prediccion_bp]
