/**
 * Parse and compute IPv4 CIDR subnet boundaries.
 */
function ipv4ToInt(ip) {
  if (typeof ip !== 'string') throw new Error('Invalid IPv4 address');
  const trimmed = ip.trim();
  if (!trimmed) throw new Error('Invalid IPv4 address');
  const parts = trimmed.split('.');
  if (parts.length !== 4) throw new Error('Invalid IPv4 address');
  let num = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) throw new Error('Invalid IPv4 octet');
    if (part.length > 1 && part.startsWith('0')) throw new Error('IPv4 octet cannot have leading zeros');
    const val = Number(part);
    if (val < 0 || val > 255) throw new Error('IPv4 octet out of range');
    num = (num << 8) | val;
  }
  return num >>> 0;
}

function intToIpv4(num) {
  if (typeof num !== 'number' || !Number.isInteger(num) || num < 0 || num > 0xffffffff) {
    throw new Error('Invalid 32-bit unsigned IPv4 integer');
  }
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

function parseCidr(cidr) {
  if (typeof cidr !== 'string') {
    throw new Error('CIDR notation must be in <ip>/<prefix> format');
  }
  const parts = cidr.trim().split('/');
  if (parts.length !== 2) {
    throw new Error('CIDR notation must be in <ip>/<prefix> format');
  }
  const [ipPart, prefixPart] = parts;
  if (!/^\d+$/.test(prefixPart)) throw new Error('Invalid CIDR prefix length');
  if (prefixPart.length > 1 && prefixPart.startsWith('0')) {
    throw new Error('CIDR prefix cannot have leading zeros');
  }
  const prefix = Number(prefixPart);
  if (prefix < 0 || prefix > 32) throw new Error('CIDR prefix must be between 0 and 32');

  const ipInt = ipv4ToInt(ipPart);
  const mask = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalHosts = 2 ** (32 - prefix);
  const usableHosts = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);

  return {
    cidr: `${intToIpv4(network)}/${prefix}`,
    prefix,
    netmask: intToIpv4(mask),
    networkAddress: intToIpv4(network),
    broadcastAddress: intToIpv4(broadcast),
    firstUsable: prefix >= 31 ? intToIpv4(network) : intToIpv4((network + 1) >>> 0),
    lastUsable: prefix >= 31 ? intToIpv4(broadcast) : intToIpv4((broadcast - 1) >>> 0),
    totalHosts,
    usableHosts
  };
}

function ipInCidr(ip, cidr) {
  const ipInt = ipv4ToInt(ip);
  const parsed = parseCidr(cidr);
  const netInt = ipv4ToInt(parsed.networkAddress);
  const bcastInt = ipv4ToInt(parsed.broadcastAddress);
  return ipInt >= netInt && ipInt <= bcastInt;
}

module.exports = { ipv4ToInt, intToIpv4, parseCidr, ipInCidr };
