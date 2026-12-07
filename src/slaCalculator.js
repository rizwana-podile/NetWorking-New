/**
 * Calculate availability SLA compliance and remaining monthly error budget.
 */
function calculateSlaBudget({ targetAvailabilityPct = 99.9, totalChecks = 0, failedChecks = 0, windowMinutes = 43200 } = {}) {
  const safeTarget = Math.max(0, Math.min(100, Number(targetAvailabilityPct) || 99.9));
  const safeTotal = Math.max(0, Number(totalChecks) || 0);
  const safeFailed = Math.max(0, Math.min(safeTotal, Number(failedChecks) || 0));

  const actualAvailabilityPct = safeTotal === 0
    ? 100
    : Math.round(((safeTotal - safeFailed) / safeTotal) * 100000) / 1000;

  const allowedDowntimeMinutes = Math.round(windowMinutes * ((100 - safeTarget) / 100) * 100) / 100;
  const observedDowntimeMinutes = safeTotal === 0
    ? 0
    : Math.round((safeFailed / safeTotal) * windowMinutes * 100) / 100;

  const remainingBudgetMinutes = Math.round((allowedDowntimeMinutes - observedDowntimeMinutes) * 100) / 100;

  return {
    targetAvailabilityPct: safeTarget,
    actualAvailabilityPct,
    compliant: actualAvailabilityPct >= safeTarget,
    allowedDowntimeMinutes,
    observedDowntimeMinutes,
    remainingBudgetMinutes
  };
}

module.exports = { calculateSlaBudget };
