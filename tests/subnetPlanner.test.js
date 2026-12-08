const test = require('node:test');
const assert = require('node:assert/strict');
const { splitSubnet, findOverlappingCidrs } = require('../src/subnetPlanner');

test('splitSubnet divides /24 into four /26 subnets with accurate boundaries', () => {
  const subnets = splitSubnet('192.168.10.0/24', 26);
  assert.equal(subnets.length, 4);
  assert.equal(subnets[0].cidr, '192.168.10.0/26');
  assert.equal(subnets[1].cidr, '192.168.10.64/26');
  assert.equal(subnets[2].cidr, '192.168.10.128/26');
  assert.equal(subnets[3].cidr, '192.168.10.192/26');
  assert.equal(subnets[0].usableHosts, 62);
});

test('splitSubnet rejects invalid prefix widening or excessive split counts', () => {
  assert.throws(() => splitSubnet('10.0.0.0/24', 20), /between 24 and 32/);
  assert.throws(() => splitSubnet('10.0.0.0/8', 24), /maximum allowed subnets/i);
});

test('findOverlappingCidrs detects containment and identical ranges cleanly', () => {
  const overlaps = findOverlappingCidrs(['10.0.0.0/24', '10.0.0.128/25', '10.0.1.0/24']);
  assert.deepEqual(overlaps, [['10.0.0.0/24', '10.0.0.128/25']]);
  assert.deepEqual(findOverlappingCidrs(['192.168.1.0/24', '192.168.2.0/24']), []);
});
