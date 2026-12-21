const { parseCidr, ipInCidr } = require('./cidr');

function runCli(argv = process.argv.slice(2)) {
  const args = argv.filter(a => a !== '--json');
  const asJson = argv.includes('--json');
  const [cidr, ip] = args;

  if (!cidr || cidr === '--help' || cidr === '-h') {
    return {
      exitCode: cidr ? 0 : 1,
      output: 'Usage: node src/cli.js <cidr> [ip] [--json]'
    };
  }

  try {
    const parsed = parseCidr(cidr);
    const data = ip ? { ...parsed, checkedIp: ip, containsIp: ipInCidr(ip, cidr) } : parsed;
    if (asJson) {
      return { exitCode: 0, output: JSON.stringify(data, null, 2) };
    }
    const lines = [
      `CIDR:            ${data.cidr}`,
      `Netmask:         ${data.netmask}`,
      `Network:         ${data.networkAddress}`,
      `Broadcast:       ${data.broadcastAddress}`,
      `Usable Range:    ${data.firstUsable} - ${data.lastUsable}`,
      `Hosts (Usable):  ${data.totalHosts} (${data.usableHosts})`
    ];
    if (ip) lines.push(`Contains ${ip}: ${data.containsIp}`);
    return { exitCode: 0, output: lines.join('\n') };
  } catch (err) {
    return { exitCode: 1, output: `Error: ${err.message}` };
  }
}

if (require.main === module) {
  const result = runCli();
  const stream = result.exitCode === 0 ? process.stdout : process.stderr;
  stream.write(result.output + '\n');
  process.exit(result.exitCode);
}

module.exports = { runCli };
