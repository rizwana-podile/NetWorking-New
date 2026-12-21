const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { rangeToCidrs } = require('../src/range');

describe('rangeToCidrs', () => {
  it('collapses a /24 aligned range into a single CIDR block', () => {
    assert.deepEqual(rangeToCidrs('192.168.1.0', '192.168.1.255'), ['192.168.1.0/24']);
  });

  it('splits an unaligned range into minimal blocks', () => {
    assert.deepEqual(rangeToCidrs('10.0.0.1', '10.0.0.4'), ['10.0.0.1/32', '10.0.0.2/31', '10.0.0.4/32']);
  });

  it('throws when startIp > endIp', () => {
    assert.throws(() => rangeToCidrs('10.0.0.10', '10.0.0.1'), /startIp/);
  });
});
