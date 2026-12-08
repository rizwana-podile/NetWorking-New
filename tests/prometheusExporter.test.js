const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { formatPrometheusMetrics } = require('../src/prometheusExporter');

describe('NetPulse Prometheus text exposition formatter', () => {
  it('renders HELP/TYPE headers and escapes label values', () => {
    const out = formatPrometheusMetrics([
      { target: 'api.example.com', region: 'us-"east"', up: true, latencyMs: 14.5 },
      { target: 'db.example.com', region: 'eu-west', up: false, latencyMs: null }
    ]);
    assert.ok(out.includes('# TYPE netpulse_probe_up gauge'));
    assert.ok(out.includes('netpulse_probe_up{target="api.example.com",region="us-\\"east\\""} 1'));
    assert.ok(out.includes('netpulse_probe_latency_ms{target="api.example.com",region="us-\\"east\\""} 14.5'));
    assert.ok(out.includes('netpulse_probe_up{target="db.example.com",region="eu-west"} 0'));
  });
});
