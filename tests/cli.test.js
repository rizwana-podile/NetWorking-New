const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { runCli } = require('../src/cli');

describe('CLI CIDR inspector', () => {
  it('prints human-readable summary and checks IP membership', () => {
    const res = runCli(['192.168.10.0/24', '192.168.10.42']);
    assert.equal(res.exitCode, 0);
    assert.match(res.output, /192\.168\.10\.0\/24/);
    assert.match(res.output, /Contains 192\.168\.10\.42: true/);
  });

  it('supports --json output and exits 1 on invalid CIDR', () => {
    const ok = runCli(['10.0.0.0/30', '--json']);
    assert.equal(ok.exitCode, 0);
    assert.equal(JSON.parse(ok.output).usableHosts, 2);

    const bad = runCli(['invalid']);
    assert.equal(bad.exitCode, 1);
  });
});
