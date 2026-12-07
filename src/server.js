const http = require('http');
const { parseCidr, ipInCidr } = require('./cidr');

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

function createServer() {
  return http.createServer((req, res) => {
    let url;
    try {
      url = new URL(req.url || '/', 'http://localhost');
    } catch {
      sendJson(res, 400, { success: false, message: 'Invalid request URL' });
      return;
    }

    if (url.pathname === '/health') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { success: false, message: 'Method Not Allowed' }, { Allow: 'GET' });
        return;
      }
      sendJson(res, 200, { status: 'ok', service: 'netpulse-toolkit', uptime: process.uptime() });
      return;
    }

    if (url.pathname === '/api/cidr') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { success: false, message: 'Method Not Allowed' }, { Allow: 'GET' });
        return;
      }
      const cidr = url.searchParams.get('cidr');
      if (!cidr || !cidr.trim()) {
        sendJson(res, 400, { success: false, message: 'Query parameter "cidr" is required' });
        return;
      }
      const hasIpParam = url.searchParams.has('ip');
      const checkIp = url.searchParams.get('ip');
      try {
        const info = parseCidr(cidr);
        const result = hasIpParam ? { ...info, containsIp: ipInCidr(checkIp, cidr) } : info;
        sendJson(res, 200, { success: true, data: result });
      } catch (err) {
        sendJson(res, 400, { success: false, message: err.message });
      }
      return;
    }

    sendJson(res, 404, { success: false, message: 'Not Found' });
  });
}

if (require.main === module) {
  const rawPort = process.env.PORT || '4100';
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error(`Invalid PORT configuration: ${rawPort}`);
    process.exit(1);
  }

  const server = createServer().listen(port, () => console.log(`NetPulse listening on port ${port}`));
  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = { createServer, sendJson };
