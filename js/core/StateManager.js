export class StateManager {
  constructor(initialState) {
    this.current = initialState;
    this.previous = null;
    this.states = new Map();
    this.listeners = new Set();
  }

  register(name, handlers = {}) {
    this.states.set(name, handlers);
    return this;
  }

  get() {
    return this.current;
  }

  is(state) {
    return this.current === state;
  }

  set(nextState, payload = null) {
    if (this.current === nextState) return;

    const prevHandler = this.states.get(this.current);
    if (prevHandler && typeof prevHandler.onExit === "function") {
      prevHandler.onExit(nextState, payload);
    }

    this.previous = this.current;
    this.current = nextState;

    const nextHandler = this.states.get(nextState);
    if (nextHandler && typeof nextHandler.onEnter === "function") {
      nextHandler.onEnter(this.previous, payload);
    }

    for (const listener of this.listeners) {
      listener(nextState, this.previous, payload);
    }
  }

  toggle(stateA, stateB) {
    this.set(this.current === stateA ? stateB : stateA);
  }

  update(dt) {
    const handler = this.states.get(this.current);
    if (handler && typeof handler.onUpdate === "function") {
      handler.onUpdate(dt);
    }
  }

  render(renderer) {
    const handler = this.states.get(this.current);
    if (handler && typeof handler.onRender === "function") {
      handler.onRender(renderer);
    }
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  clearListeners() {
    this.listeners.clear();
  }
}
