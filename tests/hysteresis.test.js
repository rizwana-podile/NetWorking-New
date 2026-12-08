const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { HysteresisEvaluator } = require('../src/hysteresis');

describe('NetPulse HysteresisEvaluator', () => {
  it('suppresses transient spikes and requires consecutive ok samples to recover', () => {
    const evalr = new HysteresisEvaluator({ threshold: 150, breachCount: 3, recoveryCount: 2 });
    assert.equal(evalr.evaluate(200).state, 'OK');
    assert.equal(evalr.evaluate(210).state, 'OK');
    assert.equal(evalr.evaluate(50).state, 'OK'); // spike reset

    assert.equal(evalr.evaluate(160).state, 'OK');
    assert.equal(evalr.evaluate(170).state, 'OK');
    assert.equal(evalr.evaluate(180).state, 'FIRING');

    assert.equal(evalr.evaluate(40).state, 'FIRING'); // single recovery not enough
    assert.equal(evalr.evaluate(40).state, 'OK');
  });
});
