export class StateManager {
  constructor(initialState) {
    this.current = initialState;
    this.listeners = new Set();
  }

  get() {
    return this.current;
  }

  is(state) {
    return this.current === state;
  }

  set(nextState) {
    if (this.current === nextState) return;
    const previous = this.current;
    this.current = nextState;
    for (const listener of this.listeners) {
      listener(nextState, previous);
    }
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
