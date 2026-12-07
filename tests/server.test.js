const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');

describe('NetPulse HTTP server endpoints', () => {
  const server = createServer();
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(() => new Promise((resolve) => server.close(resolve)));

  it('GET /health returns service status and uptime', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'netpulse-toolkit');
    assert.equal(typeof body.uptime, 'number');
  });

  it('GET /api/cidr computes subnet details for valid CIDR', async () => {
    const res = await fetch(`${baseUrl}/api/cidr?cidr=192.168.10.5/24`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.cidr, '192.168.10.0/24');
    assert.equal(body.data.netmask, '255.255.255.0');
    assert.equal(body.data.networkAddress, '192.168.10.0');
    assert.equal(body.data.broadcastAddress, '192.168.10.255');
    assert.equal(body.data.usableHosts, 254);
  });

  it('GET /api/cidr evaluates ip containment when ip query param is provided', async () => {
    const inside = await fetch(`${baseUrl}/api/cidr?cidr=10.0.0.0/8&ip=10.42.1.9`);
    assert.equal(inside.status, 200);
    const insideBody = await inside.json();
    assert.equal(insideBody.data.containsIp, true);

    const outside = await fetch(`${baseUrl}/api/cidr?cidr=10.0.0.0/8&ip=11.0.0.1`);
    assert.equal(outside.status, 200);
    const outsideBody = await outside.json();
    assert.equal(outsideBody.data.containsIp, false);
  });

  it('GET /api/cidr returns 400 on invalid CIDR or invalid IP', async () => {
    const badCidr = await fetch(`${baseUrl}/api/cidr?cidr=invalid`);
    assert.equal(badCidr.status, 400);
    const badCidrBody = await badCidr.json();
    assert.equal(badCidrBody.success, false);

    const badIp = await fetch(`${baseUrl}/api/cidr?cidr=10.0.0.0/24&ip=999.1.1.1`);
    assert.equal(badIp.status, 400);
    const badIpBody = await badIp.json();
    assert.equal(badIpBody.success, false);
  });

  it('returns 404 JSON payload for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/unknown-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, 'Not Found');
  });
});
