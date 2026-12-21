const { ipv4ToInt, intToIpv4 } = require('./cidr');

/**
 * Convert an inclusive IPv4 range [startIp, endIp] into the minimal list of CIDR blocks.
 */
function rangeToCidrs(startIp, endIp) {
  let start = ipv4ToInt(startIp);
  const end = ipv4ToInt(endIp);
  if (start > end) {
    throw new Error('startIp must be less than or equal to endIp');
  }

  const cidrs = [];
  while (start <= end) {
    // Largest power-of-two block aligned to start
    let maxSize = start === 0 ? 2 ** 32 : (start & -start) >>> 0;
    const remaining = end - start + 1;
    while (maxSize > remaining) {
      maxSize = maxSize / 2;
    }
    const prefix = 32 - Math.log2(maxSize);
    cidrs.push(`${intToIpv4(start)}/${prefix}`);
    const nextStart = start + maxSize;
    if (nextStart > 0xffffffff) break;
    start = nextStart >>> 0;
  }
  return cidrs;
}

module.exports = { rangeToCidrs };
