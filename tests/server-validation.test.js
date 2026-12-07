const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');

function request(port, path, method = 'GET') {
  return fetch(`http://127.0.0.1:${port}${path}`, { method }).then(async (res) => ({
    status: res.status,
    headers: res.headers,
    body: await res.json()
  }));
}

describe('NetPulse HTTP server validation and error handling', () => {
  const server = createServer();
  let port;

  after(() => new Promise((resolve) => server.close(resolve)));

  it('starts server on ephemeral port and sets nosniff header', async () => {
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        port = server.address().port;
        resolve();
      });
    });
    const res = await request(port, '/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.body.status, 'ok');
  });

  it('rejects missing cidr and empty ip query parameter with 400', async () => {
    const missing = await request(port, '/api/cidr');
    assert.equal(missing.status, 400);
    assert.equal(missing.body.success, false);
    assert.match(missing.body.message, /cidr/i);

    const emptyIp = await request(port, '/api/cidr?cidr=10.0.0.0/24&ip=');
    assert.equal(emptyIp.status, 400);
    assert.equal(emptyIp.body.success, false);
  });

  it('returns 405 with Allow header for unsupported methods on known routes', async () => {
    const postHealth = await request(port, '/health', 'POST');
    assert.equal(postHealth.status, 405);
    assert.equal(postHealth.headers.get('allow'), 'GET');

    const postCidr = await request(port, '/api/cidr?cidr=10.0.0.0/24', 'POST');
    assert.equal(postCidr.status, 405);
    assert.equal(postCidr.headers.get('allow'), 'GET');
  });
});
