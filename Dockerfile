FROM python:3.11-slim

WORKDIR /app

# Install system dependencies for psycopg2 / scientific packages if needed
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r backend/requirements.txt

COPY backend ./backend
COPY models ./models
COPY data ./data
COPY scripts ./scripts

ENV PYTHONPATH=/app
ENV APP_ENV=production
ENV DEBUG=false
ENV DATABASE_URL=sqlite:///./warroom.db
ENV AUTO_SEED_DEMO=true
ENV CORS_ORIGINS=*

EXPOSE 8000

CMD ["sh", "-c", "uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
