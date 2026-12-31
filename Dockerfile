FROM node:24-bookworm-slim AS ui
WORKDIR /src
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 BIDSTRIKE_ENV=production BIDSTRIKE_DB=/data/auction.sqlite3
WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home bidstrike && install -d -o bidstrike -g bidstrike /data
COPY --chown=bidstrike:bidstrike backend/ .
COPY --chown=bidstrike:bidstrike deploy/backup.py /app/deploy/backup.py
COPY --from=ui --chown=bidstrike:bidstrike /src/dist /app/frontend/dist
USER bidstrike
CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi --bind 0.0.0.0:8002 --workers 2 --access-logfile -"]
