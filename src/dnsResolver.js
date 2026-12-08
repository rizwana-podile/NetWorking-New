const dns = require('node:dns').promises;

const HOSTNAME_REGEX = /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

function validateHostname(hostname) {
  if (typeof hostname !== 'string') return null;
  const clean = hostname.trim().toLowerCase();
  if (!clean || !HOSTNAME_REGEX.test(clean)) return null;
  return clean;
}

async function resolveWithTimeout(hostname, { timeoutMs = 2000, lookupFn = dns.lookup } = {}) {
  const validHost = validateHostname(hostname);
  if (!validHost) {
    throw new Error('Invalid hostname format');
  }
  const safeTimeout = Number.isFinite(timeoutMs) && timeoutMs > 0 ? Math.min(timeoutMs, 30000) : 2000;
  const start = Date.now();
  let timerId = null;

  try {
    const records = await Promise.race([
      lookupFn(validHost, { all: true }),
      new Promise((_, reject) => {
        timerId = setTimeout(() => {
          reject(new Error(`DNS lookup timed out after ${safeTimeout}ms`));
        }, safeTimeout);
      })
    ]);

    return {
      hostname: validHost,
      durationMs: Date.now() - start,
      addresses: Array.isArray(records) ? records.map((r) => ({ address: r.address, family: r.family })) : []
    };
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

module.exports = { validateHostname, resolveWithTimeout };
