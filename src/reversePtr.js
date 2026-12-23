const { ipv4ToInt, intToIpv4, parseCidr } = require('./cidr');

/**
 * Convert an IPv4 address into its reverse-DNS in-addr.arpa domain name.
 */
function ipToReversePtr(ip) {
  const num = ipv4ToInt(ip);
  const octets = intToIpv4(num).split('.');
  return `${octets.reverse().join('.')}.in-addr.arpa.`;
}

/**
 * Return the RFC 2317 / octet-aligned reverse-DNS zone name for an IPv4 CIDR block.
 */
function cidrToReverseZone(cidr) {
  const parsed = parseCidr(cidr);
  const octets = parsed.networkAddress.split('.');
  if (parsed.prefix <= 8) return `${octets[0]}.in-addr.arpa.`;
  if (parsed.prefix <= 16) return `${octets[1]}.${octets[0]}.in-addr.arpa.`;
  if (parsed.prefix <= 24) return `${octets[2]}.${octets[1]}.${octets[0]}.in-addr.arpa.`;
  return `${octets[3]}-${parsed.prefix}.${octets[2]}.${octets[1]}.${octets[0]}.in-addr.arpa.`;
}

/**
 * Generate bounded PTR records for an IPv4 subnet using a hostname formatter.
 */
function generatePtrRecords(cidr, { maxRecords = 256, hostnamePrefix = 'host' } = {}) {
  const parsed = parseCidr(cidr);
  if (!Number.isInteger(maxRecords) || maxRecords < 1 || maxRecords > 1024) {
    throw new Error('maxRecords must be an integer between 1 and 1024');
  }
  const safePrefix = String(hostnamePrefix || 'host').replace(/[^a-zA-Z0-9-]/g, '') || 'host';
  const start = ipv4ToInt(parsed.firstUsable);
  const count = Math.min(parsed.usableHosts, maxRecords);
  const records = [];
  for (let i = 0; i < count; i++) {
    const ip = intToIpv4((start + i) >>> 0);
    records.push({
      ip,
      ptr: ipToReversePtr(ip),
      hostname: `${safePrefix}-${ip.replace(/\./g, '-')}.local.`
    });
  }
  return {
    cidr: parsed.cidr,
    zone: cidrToReverseZone(parsed.cidr),
    truncated: parsed.usableHosts > count,
    records
  };
}

module.exports = { ipToReversePtr, cidrToReverseZone, generatePtrRecords };
