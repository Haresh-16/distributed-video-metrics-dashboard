from django.db import models


class VideoEvent(models.Model):
    ts = models.DateTimeField()
    source = models.CharField(max_length=64, default="collector")
    video_id = models.CharField(max_length=256, blank=True, default="")
    url = models.TextField(blank=True, default="")
    success = models.BooleanField(default=False)
    duration_ms = models.IntegerField(default=0)
    error = models.TextField(blank=True, default="")

    class Meta:
        indexes = [
            models.Index(fields=["ts"]),
            models.Index(fields=["success"]),
        ]
