const { ipv4ToInt, intToIpv4, parseCidr } = require('./cidr');

/**
 * Allocate contiguous non-overlapping IPv4 subnets using VLSM (largest-first).
 * @param {string} baseCidr - Parent CIDR block (e.g. '10.0.0.0/22').
 * @param {Array<{name: string, hosts: number}>} requests - Subnet host requirements.
 */
function allocateVlsm(baseCidr, requests) {
  const parent = parseCidr(baseCidr);
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('requests must be a non-empty array');
  }

  const normalized = requests.map((req, idx) => {
    if (!req || typeof req !== 'object') throw new Error(`Invalid request at index ${idx}`);
    const name = typeof req.name === 'string' && req.name.trim() ? req.name.trim() : `subnet-${idx + 1}`;
    const hosts = Number(req.hosts);
    if (!Number.isInteger(hosts) || hosts < 1) {
      throw new Error(`Subnet '${name}' hosts must be a positive integer`);
    }
    const needed = hosts <= 2 && req.pointToPoint ? hosts : hosts + 2;
    let blockSize = 1;
    let hostBits = 0;
    while (blockSize < needed) {
      blockSize *= 2;
      hostBits += 1;
    }
    const prefix = 32 - hostBits;
    return { name, requestedHosts: hosts, blockSize, prefix };
  });

  normalized.sort((a, b) => b.blockSize - a.blockSize || a.name.localeCompare(b.name));

  let cursor = ipv4ToInt(parent.networkAddress);
  const parentEnd = ipv4ToInt(parent.broadcastAddress);
  const allocations = [];

  for (const item of normalized) {
    const remainder = cursor % item.blockSize;
    if (remainder !== 0) {
      cursor = (cursor + (item.blockSize - remainder)) >>> 0;
    }
    const end = cursor + item.blockSize - 1;
    if (cursor > parentEnd || end > parentEnd) {
      throw new Error(`Insufficient address space in ${parent.cidr} for subnet '${item.name}' (/${item.prefix})`);
    }
    const subnet = parseCidr(`${intToIpv4(cursor)}/${item.prefix}`);
    allocations.push({
      name: item.name,
      requestedHosts: item.requestedHosts,
      ...subnet
    });
    cursor = end + 1;
  }

  const allocatedCount = allocations.reduce((sum, a) => sum + a.totalHosts, 0);
  return {
    parent: parent.cidr,
    totalAddresses: parent.totalHosts,
    allocatedAddresses: allocatedCount,
    unallocatedAddresses: parent.totalHosts - allocatedCount,
    allocations
  };
}

module.exports = { allocateVlsm };
