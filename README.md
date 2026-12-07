# NetPulse — Network Diagnostics & Observability Toolkit

A zero-dependency Node.js network engineering toolkit and HTTP diagnostics service for IPv4 CIDR subnetting, latency percentile & jitter analysis, SLA error-budget tracking, alert hysteresis evaluation, and Prometheus metrics export.

## Quick Start

```bash
npm test
npm start
```

---

## API Endpoints

- `GET /health` — Service health and uptime
- `GET /api/cidr?cidr=10.20.0.0/24&ip=10.20.0.42` — IPv4 subnet breakdown & containment check

## Container Usage

```bash
docker build -t netpulse-toolkit .
docker run -p 4100:4100 netpulse-toolkit
```
