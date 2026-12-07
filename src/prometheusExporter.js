/**
 * Format probe and SLA telemetry in Prometheus text exposition format.
 */
function escapeLabel(val) {
  return String(val ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

function formatPrometheusMetrics(targets = []) {
  const lines = [
    '# HELP netpulse_probe_latency_ms Measured probe latency in milliseconds',
    '# TYPE netpulse_probe_latency_ms gauge',
    '# HELP netpulse_probe_up Target reachability (1 = up, 0 = down)',
    '# TYPE netpulse_probe_up gauge'
  ];

  for (const t of targets) {
    const labels = `target="${escapeLabel(t.target)}",region="${escapeLabel(t.region || 'default')}"`;
    lines.push(`netpulse_probe_up{${labels}} ${t.up ? 1 : 0}`);
    if (Number.isFinite(t.latencyMs)) {
      lines.push(`netpulse_probe_latency_ms{${labels}} ${t.latencyMs}`);
    }
  }
  return lines.join('\n') + '\n';
}

module.exports = { formatPrometheusMetrics, escapeLabel };
