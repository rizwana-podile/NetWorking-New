const hits = new Map();

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function checkRateLimit(ip, max = 60, windowMs = 60000) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

const http = require('http');
const { parseCidr, ipInCidr } = require('./cidr');

function createServer() {
  return http.createServer((req, res) => {
    applySecurityHeaders(res);
    const clientIp = (req.socket && req.socket.remoteAddress) || 'unknown';
    if (!checkRateLimit(clientIp, Number(process.env.RATE_LIMIT_MAX || 120))) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Rate limit exceeded' }));
      return;
    }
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

module.exports = { createServer, applySecurityHeaders, checkRateLimit };
