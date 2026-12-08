FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY nuvyra.py .
ENV PYTHONUNBUFFERED=1
CMD ["sh", "-c", "gunicorn --workers 1 --threads 4 --log-level debug --capture-output --error-logfile - --bind 0.0.0.0:${PORT:-10000} nuvyra:app"]
