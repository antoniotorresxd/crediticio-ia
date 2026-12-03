"""
app.py
------
Punto de entrada del backend. Crea la aplicación Flask, prepara los datos y el
modelo al arrancar, y registra las rutas (blueprints).

Ejecución:
  - Desarrollo:  python app.py
  - Producción:  gunicorn --preload -b 0.0.0.0:5000 "app:create_app()"
    (--preload hace que la inicialización corra una sola vez antes de crear los workers)
"""

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

import carga
import config
import db
import modelo
from routes import BLUEPRINTS


def inicializar():
    """
    Prepara todo lo necesario antes de atender peticiones:
      1. Crea las carpetas y tablas.
      2. Si la tabla clientes está vacía, importa el CSV a SQLite.
      3. Si no existe un modelo guardado, lo entrena.
    """
    config.asegurar_directorios()
    db.crear_tablas()

    if db.contar_clientes() == 0:
        carga.importar_dataset()
    else:
        print(f"[init] La base de datos ya tiene {db.contar_clientes()} clientes.")

    if not modelo.modelo_existe():
        modelo.entrenar()
    else:
        print(f"[init] Modelo existente: {modelo.cargar_modelo()['nombre']}")


def create_app():
    inicializar()

    app = Flask(__name__)
    app.json.ensure_ascii = False          # acentos legibles en las respuestas JSON
    app.json.sort_keys = False             # respeta el orden original de las llaves
    app.config["MAX_CONTENT_LENGTH"] = 50 * 1024 * 1024   # límite de 50 MB por archivo

    for blueprint in BLUEPRINTS:
        app.register_blueprint(blueprint)

    @app.get("/api/health")
    def health():
        return jsonify({
            "estado": "ok",
            "clientes": db.contar_clientes(),
            "modelo": modelo.cargar_modelo()["nombre"] if modelo.modelo_existe() else None,
        })

    # Todos los errores se devuelven como JSON para que el frontend los muestre
    @app.errorhandler(HTTPException)
    def error_http(error):
        return jsonify({"error": error.description}), error.code

    @app.errorhandler(Exception)
    def error_general(error):
        app.logger.exception(error)
        return jsonify({"error": "Error interno del servidor"}), 500

    return app


if __name__ == "__main__":
    create_app().run(host="0.0.0.0", port=5000, debug=False)
