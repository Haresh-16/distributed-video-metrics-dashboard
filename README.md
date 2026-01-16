# Distributed Video Metrics Dashboard

A functional, Dockerized demo of a distributed video collection pipeline and real-time-ish metrics dashboard.

- **collector/**: Node.js service that (optionally) uses Puppeteer to crawl pages and emits events to Kafka.
- **api/**: Django REST API that consumes Kafka events into SQLite and serves aggregated metrics.
- **dashboard/**: React + D3 dashboard that visualizes throughput and success rate.

## Quickstart

### 1) Prereqs
- Docker + Docker Compose

### 2) Run the stack

```bash
cp .env.example .env
docker compose up --build
```

### 3) Open
- API: http://localhost:8000/api/health
- Dashboard: http://localhost:5173

By default the collector runs in `MOCK_MODE=true` and generates realistic events so the dashboard works out of the box.

## Switching to real crawling

1) Set `MOCK_MODE=false` in `.env`
2) Provide a newline-separated list of URLs in `COLLECTOR_SEED_URLS` (or mount a file and tweak `collector/src/config.js`).

Note: many sites block automation; use sites you have permission to crawl.

## Metrics implemented
- Crawling success rate
- Processing throughput (events/min)
- Latency (duration_ms) percentiles (p50/p95) for recent window

## Architecture

### Data flow

`collector` → Kafka topic (`video_events`) → `api-consumer` (Django management command) → SQLite → `api` (DRF endpoints) → `dashboard` (React/D3).

### Runtime (Docker Compose)

- `api`: runs the Django web server on port 8000.
- `api-consumer`: runs the Kafka consumer that ingests events into the database.
- `collector`: produces events (mock by default; optional Puppeteer crawl).
- `dashboard`: polls the API and renders charts on port 5173.
