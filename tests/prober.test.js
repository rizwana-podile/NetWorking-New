const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { probeTcp } = require('../src/prober');

describe('NetPulse TCP prober validation', () => {
  it('returns structured failure for invalid port without throwing', async () => {
    const res = await probeTcp('example.com', 99999, 200);
    assert.equal(res.ok, false);
    assert.equal(res.error, 'Invalid host or port');
  });
});
