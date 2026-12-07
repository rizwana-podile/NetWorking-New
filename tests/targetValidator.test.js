const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validateProbeTarget } = require('../src/targetValidator');

describe('NetPulse SSRF target validator', () => {
  it('blocks loopback, metadata, and RFC1918 private targets', () => {
    assert.equal(validateProbeTarget('127.0.0.1').allowed, false);
    assert.equal(validateProbeTarget('169.254.169.254').allowed, false);
    assert.equal(validateProbeTarget('10.0.12.5').allowed, false);
    assert.equal(validateProbeTarget('192.168.1.1').allowed, false);
    assert.equal(validateProbeTarget('localhost').allowed, false);
    assert.equal(validateProbeTarget('::1').allowed, false);
  });

  it('allows public IPv4 addresses and valid public FQDNs', () => {
    assert.equal(validateProbeTarget('8.8.8.8').allowed, true);
    assert.equal(validateProbeTarget('status.github.com').allowed, true);
  });
});
