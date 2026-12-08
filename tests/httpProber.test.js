const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { validateHttpTarget, probeHttpEndpoint } = require('../src/httpProber');

test('validateHttpTarget allows http/https and rejects file/ftp or invalid URLs', () => {
  assert.equal(validateHttpTarget('https://example.com/health').hostname, 'example.com');
  assert.throws(() => validateHttpTarget('file:///etc/passwd'), /Unsupported protocol/);
  assert.throws(() => validateHttpTarget('not-a-url'), /Invalid URL/);
});

test('probeHttpEndpoint records ok status and handles timeouts cleanly', async () => {
  const okResult = await probeHttpEndpoint('https://api.example.com/health', {
    timeoutMs: 1000,
    requestFn: (_url, _opts, cb) => {
      const req = new EventEmitter();
      req.end = () => {
        const res = new EventEmitter();
        res.statusCode = 200;
        res.resume = () => {};
        cb(res);
        res.emit('end');
      };
      req.destroy = () => {};
      return req;
    }
  });
  assert.equal(okResult.ok, true);
  assert.equal(okResult.statusCode, 200);
  assert.equal(okResult.error, null);

  const timeoutResult = await probeHttpEndpoint('https://slow.example.com/health', {
    timeoutMs: 50,
    requestFn: () => {
      const req = new EventEmitter();
      req.end = () => {
        setTimeout(() => req.emit('timeout'), 5);
      };
      req.destroy = (err) => req.emit('error', err);
      return req;
    }
  });
  assert.equal(timeoutResult.ok, false);
  assert.match(timeoutResult.error, /timed out/i);
});
