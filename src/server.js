const http = require('http');
const { parseCidr, ipInCidr } = require('./cidr');

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', service: 'netpulse-toolkit', uptime: process.uptime() }));
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/cidr') {
      const cidr = url.searchParams.get('cidr') || '';
      const checkIp = url.searchParams.get('ip');
      try {
        const info = parseCidr(cidr);
        const result = checkIp ? { ...info, containsIp: ipInCidr(checkIp, cidr) } : info;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: result }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: err.message }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not Found' }));
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 4100);
  createServer().listen(port, () => console.log(`NetPulse listening on port ${port}`));
}

module.exports = { createServer };
