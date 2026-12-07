/**
 * Compute latency percentiles (p50/p95/p99), RFC 3550 jitter, and packet loss ratio.
 */
function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

function summarizeProbeSeries(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    return { total: 0, successCount: 0, packetLossPct: 0, minMs: 0, maxMs: 0, meanMs: 0, p50Ms: 0, p95Ms: 0, p99Ms: 0, jitterMs: 0 };
  }

  const latencies = samples.filter((s) => s && s.ok && Number.isFinite(s.latencyMs) && s.latencyMs >= 0).map((s) => s.latencyMs);
  const packetLossPct = Math.round(((samples.length - latencies.length) / samples.length) * 10000) / 100;

  if (latencies.length === 0) {
    return { total: samples.length, successCount: 0, packetLossPct, minMs: 0, maxMs: 0, meanMs: 0, p50Ms: 0, p95Ms: 0, p99Ms: 0, jitterMs: 0 };
  }

  const sorted = [...latencies].sort((a, b) => a - b);
  const meanMs = Math.round((latencies.reduce((a, b) => a + b, 0) / latencies.length) * 100) / 100;

  let jitter = 0;
  for (let i = 1; i < latencies.length; i += 1) {
    const diff = Math.abs(latencies[i] - latencies[i - 1]);
    jitter += (diff - jitter) / 16;
  }

  return {
    total: samples.length,
    successCount: latencies.length,
    packetLossPct,
    minMs: sorted[0],
    maxMs: sorted[sorted.length - 1],
    meanMs,
    p50Ms: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
    p99Ms: percentile(sorted, 99),
    jitterMs: Math.round(jitter * 100) / 100
  };
}

module.exports = { summarizeProbeSeries, percentile };
