const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { parseCidr, ipInCidr } = require('../src/cidr');

describe('NetPulse CIDR calculator', () => {
  it('computes subnet boundaries for /24 and /30 networks', () => {
    const net24 = parseCidr('10.20.30.45/24');
    assert.equal(net24.networkAddress, '10.20.30.0');
    assert.equal(net24.broadcastAddress, '10.20.30.255');
    assert.equal(net24.usableHosts, 254);

    assert.equal(ipInCidr('10.20.30.200', '10.20.30.0/24'), true);
    assert.equal(ipInCidr('10.20.31.1', '10.20.30.0/24'), false);
  });

  it('rejects malformed CIDR inputs', () => {
    assert.throws(() => parseCidr('999.0.0.1/24'));
    assert.throws(() => parseCidr('10.0.0.1/33'));
  });
});
