const net = require('net');

/**
 * Measure TCP handshake latency with strict timeout cleanup.
 */
function probeTcp(host, port = 443, timeoutMs = 2000) {
  return new Promise((resolve) => {
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
      resolve({ ok: false, host, port, latencyMs: null, error: 'Invalid host or port' });
      return;
    }

    const start = process.hrtime.bigint();
    const socket = new net.Socket();
    let settled = false;

    const finish = (ok, error = null) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      const latencyMs = ok ? Math.round(Number(process.hrtime.bigint() - start) / 1e4) / 100 : null;
      resolve({ ok, host, port, latencyMs, error });
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false, 'Connection timed out'));
    socket.once('error', (err) => finish(false, err.message));
    socket.connect(port, host);
  });
}

module.exports = { probeTcp };
