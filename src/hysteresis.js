/**
 * Stateful alert hysteresis evaluator to prevent flapping on transient spikes.
 */
class HysteresisEvaluator {
  constructor({ threshold = 100, breachCount = 3, recoveryCount = 2 } = {}) {
    this.threshold = threshold;
    this.breachCount = Math.max(1, breachCount);
    this.recoveryCount = Math.max(1, recoveryCount);
    this.state = 'OK';
    this.consecutiveBreaches = 0;
    this.consecutiveOk = 0;
  }

  evaluate(value) {
    const breached = Number(value) >= this.threshold;
    if (breached) {
      this.consecutiveBreaches += 1;
      this.consecutiveOk = 0;
      if (this.state === 'OK' && this.consecutiveBreaches >= this.breachCount) {
        this.state = 'FIRING';
      }
    } else {
      this.consecutiveOk += 1;
      this.consecutiveBreaches = 0;
      if (this.state === 'FIRING' && this.consecutiveOk >= this.recoveryCount) {
        this.state = 'OK';
      }
    }
    return {
      state: this.state,
      value,
      consecutiveBreaches: this.consecutiveBreaches,
      consecutiveOk: this.consecutiveOk
    };
  }
}

module.exports = { HysteresisEvaluator };
