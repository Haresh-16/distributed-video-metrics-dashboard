import math
from datetime import timedelta

from django.conf import settings
from django.http import JsonResponse
from django.utils import timezone

from .models import VideoEvent


def health(request):
    return JsonResponse({"ok": True})


def _window_start(minutes: int):
    return timezone.now() - timedelta(minutes=minutes)


def _percentile(values, p):
    if not values:
        return None
    values = sorted(values)
    k = (len(values) - 1) * (p / 100.0)
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return values[int(k)]
    return values[f] * (c - k) + values[c] * (k - f)


def metrics_summary(request):
    minutes = int(request.GET.get("minutes", settings.METRICS_WINDOW_MINUTES))
    start = _window_start(minutes)
    qs = VideoEvent.objects.filter(ts__gte=start)

    total = qs.count()
    successes = qs.filter(success=True).count()
    duration_values = list(qs.values_list("duration_ms", flat=True))

    success_rate = (successes / total) if total else 0.0
    throughput_per_min = total / minutes if minutes else 0.0

    return JsonResponse({
        "window_minutes": minutes,
        "total_events": total,
        "successes": successes,
        "success_rate": success_rate,
        "throughput_per_min": throughput_per_min,
        "duration_ms_p50": _percentile(duration_values, 50),
        "duration_ms_p95": _percentile(duration_values, 95),
    })


def metrics_timeseries(request):
    minutes = int(request.GET.get("minutes", settings.METRICS_WINDOW_MINUTES))
    start = _window_start(minutes)
    qs = VideoEvent.objects.filter(ts__gte=start).order_by("ts")

    # bucket by minute
    buckets = {}
    for ev in qs:
        key = ev.ts.replace(second=0, microsecond=0)
        b = buckets.setdefault(key, {"ts": key.isoformat(), "total": 0, "success": 0})
        b["total"] += 1
        if ev.success:
            b["success"] += 1

    series = []
    for _, b in sorted(buckets.items(), key=lambda x: x[0]):
        total = b["total"]
        success = b["success"]
        series.append({
            "ts": b["ts"],
            "throughput": total,
            "success_rate": (success / total) if total else 0.0,
        })

    return JsonResponse({"window_minutes": minutes, "series": series})
