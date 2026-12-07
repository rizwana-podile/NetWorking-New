const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { calculateSlaBudget } = require('../src/slaCalculator');

describe('NetPulse SLA error-budget calculator', () => {
  it('computes 99.9% monthly error budget and detects SLA breach', () => {
    const passing = calculateSlaBudget({ targetAvailabilityPct: 99.9, totalChecks: 10000, failedChecks: 5 });
    assert.equal(passing.actualAvailabilityPct, 99.95);
    assert.equal(passing.compliant, true);
    assert.equal(passing.allowedDowntimeMinutes, 43.2);
    assert.ok(passing.remainingBudgetMinutes > 0);

    const breach = calculateSlaBudget({ targetAvailabilityPct: 99.9, totalChecks: 1000, failedChecks: 10 });
    assert.equal(breach.compliant, false);
    assert.ok(breach.remainingBudgetMinutes < 0);
  });
});
