const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { toBinaryIpv4, getWildcardMask, classifyIpv4Scope } = require('../src/format');

describe('IPv4 formatting and classification', () => {
  it('formats dotted binary representation and wildcard mask', () => {
    assert.equal(toBinaryIpv4('192.168.1.1'), '11000000.10101000.00000001.00000001');
    assert.equal(getWildcardMask('192.168.1.0/24'), '0.0.0.255');
    assert.equal(getWildcardMask('10.0.0.0/8'), '0.255.255.255');
  });

  it('classifies standard IPv4 scopes accurately', () => {
    assert.equal(classifyIpv4Scope('127.0.0.1'), 'loopback');
    assert.equal(classifyIpv4Scope('10.20.30.40'), 'private-rfc1918');
    assert.equal(classifyIpv4Scope('100.64.0.5'), 'cgnat-rfc6598');
    assert.equal(classifyIpv4Scope('169.254.1.1'), 'link-local');
    assert.equal(classifyIpv4Scope('224.0.0.1'), 'multicast');
    assert.equal(classifyIpv4Scope('8.8.8.8'), 'public');
  });
});
