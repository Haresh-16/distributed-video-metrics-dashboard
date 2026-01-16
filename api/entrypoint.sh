#!/usr/bin/env sh
set -e

if [ "$1" = "runserver" ]; then
  python manage.py migrate --noinput
  python manage.py runserver 0.0.0.0:8000
elif [ "$1" = "consume" ]; then
  python manage.py migrate --noinput
  python manage.py consume_kafka
else
  exec "$@"
fi
