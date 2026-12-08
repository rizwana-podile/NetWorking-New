const http = require('node:http');
const https = require('node:https');

function validateHttpTarget(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL must be a non-empty string');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid URL format');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported protocol '${parsed.protocol}'. Only http and https are allowed`);
  }
  return parsed;
}

function probeHttpEndpoint(rawUrl, { timeoutMs = 3000, method = 'GET', requestFn = null } = {}) {
  const parsed = validateHttpTarget(rawUrl);
  const safeTimeout = Number.isFinite(timeoutMs) && timeoutMs > 0 ? Math.min(timeoutMs, 30000) : 3000;
  const transportRequest = requestFn || (parsed.protocol === 'https:' ? https.request : http.request);
  const start = Date.now();

  return new Promise((resolve) => {
    const req = transportRequest(
      parsed,
      { method, timeout: safeTimeout },
      (res) => {
        res.resume();
        res.on('end', () => {
          resolve({
            url: parsed.toString(),
            ok: res.statusCode >= 200 && res.statusCode < 400,
            statusCode: res.statusCode,
            latencyMs: Date.now() - start,
            error: null
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error(`HTTP probe timed out after ${safeTimeout}ms`));
    });

    req.on('error', (err) => {
      resolve({
        url: parsed.toString(),
        ok: false,
        statusCode: null,
        latencyMs: Date.now() - start,
        error: err.message
      });
    });

    req.end();
  });
}

module.exports = { validateHttpTarget, probeHttpEndpoint };
