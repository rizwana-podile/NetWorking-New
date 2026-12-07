const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ipv4ToInt, intToIpv4, parseCidr, ipInCidr } = require('../src/cidr');

describe('NetPulse CIDR calculator', () => {
  it('computes subnet boundaries for /24 and /30 networks', () => {
    const net24 = parseCidr('10.20.30.45/24');
    assert.equal(net24.networkAddress, '10.20.30.0');
    assert.equal(net24.broadcastAddress, '10.20.30.255');
    assert.equal(net24.usableHosts, 254);

    assert.equal(ipInCidr('10.20.30.200', '10.20.30.0/24'), true);
    assert.equal(ipInCidr('10.20.31.1', '10.20.30.0/24'), false);
  });

  it('handles /0, /31, and /32 edge-case prefixes', () => {
    const net0 = parseCidr('0.0.0.0/0');
    assert.equal(net0.netmask, '0.0.0.0');
    assert.equal(net0.networkAddress, '0.0.0.0');
    assert.equal(net0.broadcastAddress, '255.255.255.255');
    assert.equal(net0.totalHosts, 4294967296);

    const net31 = parseCidr('192.168.1.2/31');
    assert.equal(net31.usableHosts, 2);
    assert.equal(net31.firstUsable, '192.168.1.2');
    assert.equal(net31.lastUsable, '192.168.1.3');

    const net32 = parseCidr('192.168.1.10/32');
    assert.equal(net32.usableHosts, 1);
    assert.equal(net32.firstUsable, '192.168.1.10');
    assert.equal(net32.lastUsable, '192.168.1.10');
    assert.equal(ipInCidr('192.168.1.10', '192.168.1.10/32'), true);
    assert.equal(ipInCidr('192.168.1.11', '192.168.1.10/32'), false);
  });

  it('rejects malformed CIDR inputs, extra slashes, and leading zeros', () => {
    assert.throws(() => parseCidr('999.0.0.1/24'));
    assert.throws(() => parseCidr('10.0.0.1/33'));
    assert.throws(() => parseCidr('10.0.0.1/24/32'), /CIDR notation/);
    assert.throws(() => parseCidr('010.0.0.1/24'), /leading zeros/);
    assert.throws(() => parseCidr('10.0.0.1/08'), /leading zeros/);
    assert.throws(() => parseCidr(null));
    assert.throws(() => ipv4ToInt(''));
  });

  it('validates integer bounds in intToIpv4', () => {
    assert.equal(intToIpv4(0), '0.0.0.0');
    assert.equal(intToIpv4(0xffffffff), '255.255.255.255');
    assert.throws(() => intToIpv4(-1));
    assert.throws(() => intToIpv4(0x100000000));
    assert.throws(() => intToIpv4(1.5));
    assert.throws(() => intToIpv4('0'));
  });
});
