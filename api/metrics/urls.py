from django.urls import path
from . import views

urlpatterns = [
    path('health', views.health),
    path('metrics/summary', views.metrics_summary),
    path('metrics/timeseries', views.metrics_timeseries),
]
