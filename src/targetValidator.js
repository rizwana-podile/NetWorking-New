const net = require('net');
const { ipInCidr } = require('./cidr');

const BLOCKED_IPV4_CIDRS = [
  '0.0.0.0/8',
  '10.0.0.0/8',
  '100.64.0.0/10',
  '127.0.0.0/8',
  '169.254.0.0/16',
  '172.16.0.0/12',
  '192.168.0.0/16',
  '224.0.0.0/4'
];

const BLOCKED_HOSTNAMES = new Set(['localhost', 'localhost.localdomain', 'metadata.google.internal']);

function validateProbeTarget(host) {
  if (typeof host !== 'string' || !host.trim()) {
    return { allowed: false, reason: 'Target host is required' };
  }
  const normalized = host.trim().toLowerCase();
  if (BLOCKED_HOSTNAMES.has(normalized) || normalized.endsWith('.local') || normalized.endsWith('.internal')) {
    return { allowed: false, reason: 'Local and internal hostnames are blocked' };
  }

  const ipVersion = net.isIP(normalized);
  if (ipVersion === 4) {
    for (const cidr of BLOCKED_IPV4_CIDRS) {
      if (ipInCidr(normalized, cidr)) {
        return { allowed: false, reason: `Private or reserved IPv4 range (${cidr}) is blocked` };
      }
    }
    return { allowed: true };
  }

  if (ipVersion === 6) {
    if (normalized === '::1' || normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80')) {
      return { allowed: false, reason: 'Private or loopback IPv6 address is blocked' };
    }
    return { allowed: true };
  }

  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(normalized)) {
    return { allowed: false, reason: 'Invalid hostname format' };
  }
  return { allowed: true };
}

module.exports = { validateProbeTarget, BLOCKED_IPV4_CIDRS };
