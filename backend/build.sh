#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt

# Preserve SQLite for local development. Managed production deployments should set DATABASE_URL.
if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is not set; using SQLite"
fi

python manage.py collectstatic --no-input
python manage.py migrate --no-input
