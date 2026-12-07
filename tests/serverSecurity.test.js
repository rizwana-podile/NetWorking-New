const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createServer, checkRateLimit } = require('../src/server');

describe('NetPulse HTTP server security headers and rate limit', () => {
  it('sets security headers on /health and /api/cidr responses', async () => {
    const server = createServer();
    const resHeaders = {};
    let body = '';
    await new Promise((resolve) => {
      const req = new EventEmitter();
      req.method = 'GET';
      req.url = '/api/cidr?cidr=192.168.10.5/24';
      req.socket = { remoteAddress: '10.1.1.1' };
      const res = new EventEmitter();
      res.statusCode = 200;
      res.setHeader = (k, v) => { resHeaders[k.toLowerCase()] = v; };
      res.writeHead = (c, h = {}) => { res.statusCode = c; Object.entries(h).forEach(([k, v]) => res.setHeader(k, v)); };
      res.end = (chunk) => { body = String(chunk || ''); resolve(); };
      server.emit('request', req, res);
    });
    assert.equal(resHeaders['x-content-type-options'], 'nosniff');
    assert.equal(resHeaders['x-frame-options'], 'DENY');
    assert.equal(JSON.parse(body).data.networkAddress, '192.168.10.0');
  });

  it('enforces per-IP sliding window limit', () => {
    assert.equal(checkRateLimit('test-ip-1', 2, 60000), true);
    assert.equal(checkRateLimit('test-ip-1', 2, 60000), true);
    assert.equal(checkRateLimit('test-ip-1', 2, 60000), false);
  });
});
