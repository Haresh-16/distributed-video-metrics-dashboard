import json
import os
from datetime import datetime, timezone

from django.conf import settings
from django.core.management.base import BaseCommand

from kafka import KafkaConsumer

from metrics.models import VideoEvent


def _parse_ts(ts_value):
    if ts_value is None:
        return datetime.now(timezone.utc)
    if isinstance(ts_value, (int, float)):
        return datetime.fromtimestamp(ts_value / 1000.0, tz=timezone.utc)
    if isinstance(ts_value, str):
        try:
            # ISO8601
            dt = datetime.fromisoformat(ts_value.replace("Z", "+00:00"))
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc)
        except Exception:
            return datetime.now(timezone.utc)
    return datetime.now(timezone.utc)


class Command(BaseCommand):
    help = "Consume video events from Kafka and store them in the DB"

    def handle(self, *args, **options):
        broker = os.getenv("KAFKA_BROKER", settings.KAFKA_BROKER)
        topic = os.getenv("KAFKA_TOPIC", settings.KAFKA_TOPIC)

        self.stdout.write(self.style.SUCCESS(f"Connecting to Kafka broker={broker} topic={topic}"))

        consumer = KafkaConsumer(
            topic,
            bootstrap_servers=[broker],
            auto_offset_reset='earliest',
            enable_auto_commit=True,
            group_id='metrics-api-consumer',
            value_deserializer=lambda v: json.loads(v.decode('utf-8')),
        )

        for msg in consumer:
            data = msg.value
            VideoEvent.objects.create(
                ts=_parse_ts(data.get("ts")),
                source=data.get("source", "collector"),
                video_id=str(data.get("video_id", ""))[:256],
                url=str(data.get("url", "")),
                success=bool(data.get("success", False)),
                duration_ms=int(data.get("duration_ms", 0) or 0),
                error=str(data.get("error", "")),
            )
