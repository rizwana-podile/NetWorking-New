const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { summarizeProbeSeries } = require('../src/telemetryStats');

describe('NetPulse telemetryStats', () => {
  it('calculates percentiles, jitter, and packet loss percentage', () => {
    const stats = summarizeProbeSeries([
      { ok: true, latencyMs: 10 },
      { ok: true, latencyMs: 20 },
      { ok: true, latencyMs: 30 },
      { ok: false, latencyMs: null },
      { ok: true, latencyMs: 100 }
    ]);
    assert.equal(stats.total, 5);
    assert.equal(stats.successCount, 4);
    assert.equal(stats.packetLossPct, 20);
    assert.equal(stats.minMs, 10);
    assert.equal(stats.maxMs, 100);
    assert.equal(stats.p99Ms, 100);
    assert.ok(stats.jitterMs > 0);
  });
});
