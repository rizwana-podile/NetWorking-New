const test = require('node:test');
const assert = require('node:assert/strict');
const { validateHostname, resolveWithTimeout } = require('../src/dnsResolver');

test('validateHostname accepts valid domains and rejects malformed hostnames', () => {
  assert.equal(validateHostname('  Example.COM '), 'example.com');
  assert.equal(validateHostname('api-1.internal'), 'api-1.internal');
  assert.equal(validateHostname('-invalid.com'), null);
  assert.equal(validateHostname('bad host!'), null);
  assert.equal(validateHostname(''), null);
});

test('resolveWithTimeout returns normalized records from lookupFn', async () => {
  const res = await resolveWithTimeout('example.com', {
    timeoutMs: 500,
    lookupFn: async () => [{ address: '93.184.216.34', family: 4 }]
  });
  assert.equal(res.hostname, 'example.com');
  assert.deepEqual(res.addresses, [{ address: '93.184.216.34', family: 4 }]);
});

test('resolveWithTimeout rejects when lookup exceeds timeoutMs', async () => {
  await assert.rejects(
    () =>
      resolveWithTimeout('slow.example.com', {
        timeoutMs: 30,
        lookupFn: () => new Promise(() => {})
      }),
    /timed out/i
  );
});
