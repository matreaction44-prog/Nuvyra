FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY nuvyra.py .
COPY catalogo_nuvyra.json .
COPY frontend ./frontend
RUN mkdir -p /data
ENV NUVYRA_DB=/data/index.db
CMD ["sh", "-c", "gunicorn --workers 1 --threads 4 --bind 0.0.0.0:${PORT:-10000} nuvyra:app"]
