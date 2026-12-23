const { ipv4ToInt, intToIpv4, parseCidr } = require('./cidr');

/**
 * Deduplicate, eliminate shadowed prefixes, and merge adjacent sibling IPv4 CIDRs.
 */
function coalesceCidrs(cidrs) {
  if (!Array.isArray(cidrs)) {
    throw new Error('cidrs must be an array of CIDR strings');
  }
  if (cidrs.length === 0) return [];

  const intervals = cidrs.map((entry) => {
    const parsed = parseCidr(entry);
    return {
      start: ipv4ToInt(parsed.networkAddress),
      end: ipv4ToInt(parsed.broadcastAddress)
    };
  });

  intervals.sort((a, b) => a.start - b.start || a.end - b.end);

  const merged = [];
  for (const iv of intervals) {
    if (merged.length === 0) {
      merged.push({ ...iv });
      continue;
    }
    const prev = merged[merged.length - 1];
    if (iv.start <= prev.end + 1) {
      if (iv.end > prev.end) prev.end = iv.end;
    } else {
      merged.push({ ...iv });
    }
  }

  const result = [];
  for (const range of merged) {
    let cur = range.start;
    while (cur <= range.end) {
      let maxPrefix = 32;
      while (maxPrefix > 0) {
        const size = 2 ** (32 - (maxPrefix - 1));
        if (cur % size !== 0) break;
        if (cur + size - 1 > range.end) break;
        maxPrefix -= 1;
      }
      result.push(`${intToIpv4(cur >>> 0)}/${maxPrefix}`);
      cur += 2 ** (32 - maxPrefix);
    }
  }
  return result;
}

module.exports = { coalesceCidrs };
