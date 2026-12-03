# Imagen del backend: Flask + scikit-learn servido con gunicorn
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DATA_DIR=/app/data \
    MODELS_DIR=/app/models \
    DB_DIR=/app/db

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

# --preload: importa el CSV y entrena el modelo una sola vez antes de lanzar los workers
CMD ["gunicorn", "--preload", "--workers", "2", "--timeout", "300", \
     "--bind", "0.0.0.0:5000", "--access-logfile", "-", "app:create_app()"]
