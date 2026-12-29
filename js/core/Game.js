import { CONFIG } from "../config.js";
import { InputManager } from "./InputManager.js";
import { StateManager } from "./StateManager.js";
import { Renderer } from "../systems/Renderer.js";

export class Game {
  constructor(canvas, statusEl) {
    this.canvas = canvas;
    this.statusEl = statusEl;
    this.renderer = new Renderer(canvas);
    this.input = new InputManager(window);
    this.state = new StateManager(CONFIG.GAME_STATES.MENU);

    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.running = false;

    this._onResize = () => this.renderer.resize();
    this._loop = this._tick.bind(this);

    this.state.onChange((next) => this._updateStatusText(next));
    this._updateStatusText(this.state.get());
  }

  _updateStatusText(state) {
    if (!this.statusEl) return;
    const messages = {
      [CONFIG.GAME_STATES.MENU]: "Press Enter or Space to Start",
      [CONFIG.GAME_STATES.PLAYING]: "Active — Press Esc or P to Pause",
      [CONFIG.GAME_STATES.PAUSED]: "Paused — Press Esc, P, or Enter to Resume",
    };
    this.statusEl.textContent = messages[state] || "";
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    window.addEventListener("resize", this._onResize);
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener("resize", this._onResize);
    this.input.destroy();
  }

  _tick(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, CONFIG.MAX_DT);

    this.update(dt);
    this.render();

    this.input.endFrame();
    this.rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    const startPressed =
      this.input.wasPressed("Enter") || this.input.wasPressed("Space");
    const pausePressed =
      this.input.wasPressed("Escape") || this.input.wasPressed("KeyP");

    if (this.state.is(CONFIG.GAME_STATES.MENU) && startPressed) {
      this.state.set(CONFIG.GAME_STATES.PLAYING);
    } else if (this.state.is(CONFIG.GAME_STATES.PLAYING) && pausePressed) {
      this.state.set(CONFIG.GAME_STATES.PAUSED);
    } else if (
      this.state.is(CONFIG.GAME_STATES.PAUSED) &&
      (pausePressed || startPressed)
    ) {
      this.state.set(CONFIG.GAME_STATES.PLAYING);
    }

    if (this.state.is(CONFIG.GAME_STATES.PLAYING) || this.state.is(CONFIG.GAME_STATES.MENU)) {
      this.elapsed += dt;
    }
  }

  render() {
    this.renderer.clear();
    this.renderer.drawGrid(64);

    const labelMap = {
      [CONFIG.GAME_STATES.MENU]: "Phase 01 Initialized — Ready",
      [CONFIG.GAME_STATES.PLAYING]: "Simulation Loop Running",
      [CONFIG.GAME_STATES.PAUSED]: "Simulation Paused",
    };

    this.renderer.drawCenterReticle(this.elapsed, labelMap[this.state.get()]);
  }
}
