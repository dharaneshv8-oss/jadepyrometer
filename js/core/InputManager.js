export class InputManager {
  constructor(target = window, { pointerElement = null, mapPointer = null } = {}) {
    this.target = target;
    this.pointerElement = pointerElement || target;
    this.mapPointer = mapPointer;

    this.keys = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();

    this.pointer = {
      x: 0,
      y: 0,
      down: false,
      justPressed: false,
      justReleased: false,
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    this.target.addEventListener("keydown", this._onKeyDown);
    this.target.addEventListener("keyup", this._onKeyUp);
    this.target.addEventListener("blur", this._onBlur);

    this.pointerElement.addEventListener("pointermove", this._onPointerMove);
    this.pointerElement.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointerup", this._onPointerUp);
    window.addEventListener("pointercancel", this._onPointerUp);
  }

  _updatePointerCoords(event) {
    if (typeof this.mapPointer === "function") {
      const pos = this.mapPointer(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
    } else {
      this.pointer.x = event.clientX;
      this.pointer.y = event.clientY;
    }
  }

  _handleKeyDown(event) {
    if (!this.keys.has(event.code)) {
      this.justPressed.add(event.code);
    }
    this.keys.add(event.code);
  }

  _handleKeyUp(event) {
    if (this.keys.has(event.code)) {
      this.justReleased.add(event.code);
    }
    this.keys.delete(event.code);
  }

  _handlePointerMove(event) {
    this._updatePointerCoords(event);
  }

  _handlePointerDown(event) {
    this._updatePointerCoords(event);
    if (!this.pointer.down) {
      this.pointer.justPressed = true;
    }
    this.pointer.down = true;
  }

  _handlePointerUp(event) {
    this._updatePointerCoords(event);
    if (this.pointer.down) {
      this.pointer.justReleased = true;
    }
    this.pointer.down = false;
  }

  _handleBlur() {
    this.keys.clear();
    this.justPressed.clear();
    this.justReleased.clear();
    this.pointer.down = false;
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }

  isDown(code) {
    return this.keys.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  wasReleased(code) {
    return this.justReleased.has(code);
  }

  getAxis(negativeCodes, positiveCodes) {
    const neg = negativeCodes.some((c) => this.isDown(c)) ? 1 : 0;
    const pos = positiveCodes.some((c) => this.isDown(c)) ? 1 : 0;
    return pos - neg;
  }

  getMoveVector() {
    const x = this.getAxis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
    const y = this.getAxis(["ArrowUp", "KeyW"], ["ArrowDown", "KeyS"]);
    const len = Math.hypot(x, y);
    if (len === 0) return { x: 0, y: 0 };
    return { x: x / len, y: y / len };
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }

  destroy() {
    this.target.removeEventListener("keydown", this._onKeyDown);
    this.target.removeEventListener("keyup", this._onKeyUp);
    this.target.removeEventListener("blur", this._onBlur);

    this.pointerElement.removeEventListener("pointermove", this._onPointerMove);
    this.pointerElement.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointerup", this._onPointerUp);
    window.removeEventListener("pointercancel", this._onPointerUp);
  }
}
