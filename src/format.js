const { ipv4ToInt, intToIpv4, parseCidr, ipInCidr } = require('./cidr');

function toBinaryIpv4(ip) {
  const num = ipv4ToInt(ip);
  return [24, 16, 8, 0].map(shift => ((num >>> shift) & 255).toString(2).padStart(8, '0')).join('.');
}

function getWildcardMask(cidr) {
  const parsed = parseCidr(cidr);
  const maskInt = ipv4ToInt(parsed.netmask);
  return intToIpv4((~maskInt) >>> 0);
}

function classifyIpv4Scope(ip) {
  // Validate IPv4 format first
  ipv4ToInt(ip);
  if (ipInCidr(ip, '127.0.0.0/8')) return 'loopback';
  if (ipInCidr(ip, '10.0.0.0/8') || ipInCidr(ip, '172.16.0.0/12') || ipInCidr(ip, '192.168.0.0/16')) return 'private-rfc1918';
  if (ipInCidr(ip, '100.64.0.0/10')) return 'cgnat-rfc6598';
  if (ipInCidr(ip, '169.254.0.0/16')) return 'link-local';
  if (ipInCidr(ip, '224.0.0.0/4')) return 'multicast';
  if (ipInCidr(ip, '240.0.0.0/4')) return 'reserved';
  if (ipInCidr(ip, '0.0.0.0/8')) return 'unspecified';
  return 'public';
}

module.exports = { toBinaryIpv4, getWildcardMask, classifyIpv4Scope };
