const { ipv4ToInt, intToIpv4, parseCidr } = require('./cidr');

const MAX_SPLIT_SUBNETS = 1024;

/**
 * Split a parent IPv4 CIDR block into equal child subnets of `newPrefix`.
 */
function splitSubnet(parentCidr, newPrefix) {
  const parent = parseCidr(parentCidr);
  if (!Number.isInteger(newPrefix) || newPrefix < parent.prefix || newPrefix > 32) {
    throw new Error(`New prefix must be an integer between ${parent.prefix} and 32`);
  }

  const count = 2 ** (newPrefix - parent.prefix);
  if (count > MAX_SPLIT_SUBNETS) {
    throw new Error(`Split exceeds maximum allowed subnets (${MAX_SPLIT_SUBNETS})`);
  }

  const baseInt = ipv4ToInt(parent.networkAddress);
  const blockSize = 2 ** (32 - newPrefix);
  const subnets = [];

  for (let i = 0; i < count; i += 1) {
    const netInt = (baseInt + i * blockSize) >>> 0;
    subnets.push(parseCidr(`${intToIpv4(netInt)}/${newPrefix}`));
  }
  return subnets;
}

/**
 * Detect overlapping pairs among a list of CIDR strings.
 */
function findOverlappingCidrs(cidrs) {
  if (!Array.isArray(cidrs)) {
    throw new Error('cidrs must be an array');
  }
  const parsed = cidrs.map((c) => {
    const info = parseCidr(c);
    return {
      cidr: info.cidr,
      start: ipv4ToInt(info.networkAddress),
      end: ipv4ToInt(info.broadcastAddress)
    };
  });

  const overlaps = [];
  for (let i = 0; i < parsed.length; i += 1) {
    for (let j = i + 1; j < parsed.length; j += 1) {
      const a = parsed[i];
      const b = parsed[j];
      if (a.start <= b.end && b.start <= a.end) {
        overlaps.push([a.cidr, b.cidr]);
      }
    }
  }
  return overlaps;
}

module.exports = { splitSubnet, findOverlappingCidrs, MAX_SPLIT_SUBNETS };
