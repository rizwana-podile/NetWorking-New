const { parseCidr } = require('./cidr');

function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportCidrsToCsv(cidrs) {
  if (!Array.isArray(cidrs)) {
    throw new Error('cidrs must be an array');
  }
  const headers = ['cidr', 'prefix', 'netmask', 'networkAddress', 'broadcastAddress', 'firstUsable', 'lastUsable', 'totalHosts', 'usableHosts'];
  const lines = [headers.join(',')];
  for (const cidr of cidrs) {
    const info = parseCidr(cidr);
    lines.push(headers.map(h => escapeCsvCell(info[h])).join(','));
  }
  return lines.join('\n');
}

module.exports = { escapeCsvCell, exportCidrsToCsv };
