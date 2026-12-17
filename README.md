# Monitoring System

An end-to-end infrastructure and application monitoring system built using **Docker, Express.js, Prometheus, Grafana, and Node Exporter**.

This project demonstrates practical implementation of monitoring and observability concepts in a containerized environment.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Monitoring:** Prometheus, Node Exporter
- **Visualization:** Grafana
- **Containerization:** Docker, Docker Compose
- **Query Language:** PromQL
- **Environment:** Linux (Ubuntu / WSL2)

## Architecture

```text
Linux Infrastructure
       |
       v
  Node Exporter

Express.js API
       |
   prom-client
       |
       v
   Prometheus
       |
       v
    Grafana
       |
   Dashboards
```

All services are orchestrated using Docker Compose and communicate over a shared Docker network.

## Implemented Features

**Infrastructure Monitoring**
- CPU utilization and system load
- RAM and memory usage
- Disk and filesystem monitoring
- Network traffic
- System uptime

**Application Monitoring**
- Express.js REST API
- Custom Prometheus metrics
- HTTP request Counter
- Active request Gauge
- Request duration Histogram
- HTTP status code monitoring
- Application health endpoint

**DevOps Implementation**
- Custom Docker image and Dockerfile
- Docker Compose orchestration
- Container health checks
- Docker networking and port mapping
- Persistent Prometheus and Grafana volumes
- Prometheus target monitoring
- Grafana dashboard integration

## Project Screenshots

### Infrastructure Monitoring — Grafana

![Grafana Dashboard](docs/screenshots/grafana-infrastructure-dashboard.png)

### Prometheus Targets

![Prometheus Targets](docs/screenshots/prometheus-targets.png)

### Express.js Application Metrics

![Express API Metrics](docs/screenshots/express-api-metrics.png)

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Application health |
| GET | `/api/users` | Users API |
| GET | `/api/products` | Products API |
| GET | `/api/orders` | Orders API |
| GET | `/api/test-error` | Error testing |
| GET | `/metrics` | Prometheus metrics |

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Run the Project

```bash
git clone https://github.com/YOUR_USERNAME/monitoring-system.git

cd monitoring-system

docker compose up -d --build
```

### Verify Services

```bash
docker compose ps
```

### Local Access

After starting the monitoring stack:

| Service | Local Address |
|---|---|
| Express API | `http://localhost:4000` |
| Prometheus | `http://localhost:9092` |
| Prometheus Targets | `http://localhost:9092/targets` |
| Grafana | `http://localhost:3002` |
| Node Exporter Metrics | `http://localhost:9101/metrics` |

## Example PromQL Queries

**Total HTTP Requests**
```promql
sum(http_requests_total)
```

**API Request Rate**
```promql
sum(rate(http_requests_total[1m]))
```

**Linux CPU Usage**
```promql
100 * (1 - avg by (instance) (
  rate(node_cpu_seconds_total{mode="idle"}[5m])
))
```

## Future Improvements

- cAdvisor for container resource monitoring
- Prometheus alerting and Alertmanager
- Centralized logging with Grafana Loki
- Distributed tracing with OpenTelemetry

## Project Status

**Version 1 — Core Monitoring Implementation**

Infrastructure monitoring and Express.js application metrics collection are implemented using Prometheus and Grafana.

---

Built as a hands-on DevOps project to demonstrate practical monitoring, containerization, and infrastructure observability.
