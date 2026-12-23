const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { allocateVlsm } = require('../src/vlsm');

describe('VLSM subnet planner', () => {
  it('allocates largest-first contiguous non-overlapping subnets', () => {
    const plan = allocateVlsm('192.168.10.0/24', [
      { name: 'lan-b', hosts: 20 },
      { name: 'lan-a', hosts: 100 },
      { name: 'wan', hosts: 2, pointToPoint: true }
    ]);
    assert.equal(plan.allocations[0].name, 'lan-a');
    assert.equal(plan.allocations[0].cidr, '192.168.10.0/25');
    assert.equal(plan.allocations[1].name, 'lan-b');
    assert.equal(plan.allocations[1].cidr, '192.168.10.128/27');
    assert.equal(plan.allocations[2].cidr, '192.168.10.160/31');
    assert.equal(plan.allocatedAddresses, 162);
  });

  it('throws when parent CIDR cannot fit requested subnets', () => {
    assert.throws(() => allocateVlsm('10.0.0.0/28', [{ name: 'big', hosts: 30 }]), /Insufficient/);
    assert.throws(() => allocateVlsm('10.0.0.0/24', []), /non-empty/);
  });
});
