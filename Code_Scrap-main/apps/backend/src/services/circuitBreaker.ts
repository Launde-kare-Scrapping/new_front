export class CircuitBreaker {
  private states = new Map<string, { consecutiveFailures: number; openedAt?: Date; reason?: string; status: 'CLOSED' | 'OPEN' }>();

  recordFailure(key: string, reason: string) {
    const state = this.states.get(key) ?? { consecutiveFailures: 0, status: 'CLOSED' };
    state.consecutiveFailures += 1;
    state.reason = reason;
    if (state.consecutiveFailures >= 3) {
      state.status = 'OPEN';
      state.openedAt = new Date();
    }
    this.states.set(key, state);
    return state;
  }

  recordSuccess(key: string) {
    const state = this.states.get(key) ?? { consecutiveFailures: 0, status: 'CLOSED' };
    state.consecutiveFailures = 0;
    state.status = 'CLOSED';
    state.reason = undefined;
    state.openedAt = undefined;
    this.states.set(key, state);
    return state;
  }

  getState(key: string) {
    return this.states.get(key) ?? { consecutiveFailures: 0, status: 'CLOSED' };
  }
}
