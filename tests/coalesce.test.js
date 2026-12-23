const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { coalesceCidrs } = require('../src/coalesce');

describe('CIDR route coalescer', () => {
  it('merges adjacent sibling CIDRs and drops shadowed prefixes', () => {
    const merged = coalesceCidrs([
      '10.0.1.0/24',
      '10.0.0.0/24',
      '10.0.0.128/25',
      '10.0.2.0/24',
      '10.0.3.0/24'
    ]);
    assert.deepEqual(merged, ['10.0.0.0/22']);
  });

  it('handles empty arrays and non-contiguous prefixes', () => {
    assert.deepEqual(coalesceCidrs([]), []);
    assert.deepEqual(coalesceCidrs(['192.0.2.0/25', '192.0.2.192/26']), ['192.0.2.0/25', '192.0.2.192/26']);
    assert.throws(() => coalesceCidrs('10.0.0.0/24'), /array/);
  });
});
