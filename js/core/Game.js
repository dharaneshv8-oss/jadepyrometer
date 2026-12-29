import { CONFIG } from "../config.js";
import { InputManager } from "./InputManager.js";
import { StateManager } from "./StateManager.js";
import { Renderer } from "../systems/Renderer.js";
import { CollisionManager } from "../systems/CollisionManager.js";
import { EnvironmentRenderer } from "../systems/EnvironmentRenderer.js";

export class Game {
  constructor(canvas, statusEl) {
    this.canvas = canvas;
    this.statusEl = statusEl;

    this.renderer = new Renderer(canvas);
    this.environment = new EnvironmentRenderer(
      CONFIG.LOGICAL_WIDTH,
      CONFIG.LOGICAL_HEIGHT
    );
    this.collisions = new CollisionManager();
    this.input = new InputManager(window, {
      pointerElement: canvas,
      mapPointer: (x, y) => this.renderer.screenToLogical(x, y),
    });
    this.state = new StateManager(CONFIG.GAME_STATES.MENU);

    this.rafId = null;
    this.lastTime = 0;
    this.deltaTime = 0;
    this.elapsed = 0;
    this.fps = 0;
    this.running = false;

    this._onResize = () => this.renderer.resize();
    this._loop = this._tick.bind(this);

    this._registerStates();
    this.state.onChange((next) => this._updateStatusText(next));
    this._updateStatusText(this.state.get());
  }

  _registerStates() {
    const { MENU, PLAYING, PAUSED, GAME_OVER } = CONFIG.GAME_STATES;

    this.state
      .register(MENU, {
        onUpdate: (dt) => {
          this.elapsed += dt;
          if (this.input.wasPressed("Enter") || this.input.wasPressed("Space")) {
            this.state.set(PLAYING);
          }
        },
        onRender: (renderer) => {
          renderer.drawCenterReticle(this.elapsed, "Phase 03 Architecture Ready");
        },
      })
      .register(PLAYING, {
        onUpdate: (dt) => {
          this.elapsed += dt;
          if (this.input.wasPressed("Escape") || this.input.wasPressed("KeyP")) {
            this.state.set(PAUSED);
          }
        },
        onRender: (renderer) => {
          renderer.drawCenterReticle(this.elapsed, "Simulation Loop Running");
        },
      })
      .register(PAUSED, {
        onUpdate: () => {
          if (
            this.input.wasPressed("Escape") ||
            this.input.wasPressed("KeyP") ||
            this.input.wasPressed("Enter")
          ) {
            this.state.set(PLAYING);
          }
        },
        onRender: (renderer) => {
          renderer.drawCenterReticle(this.elapsed, "Simulation Paused");
        },
      })
      .register(GAME_OVER, {
        onUpdate: () => {
          if (this.input.wasPressed("Enter") || this.input.wasPressed("Space")) {
            this.state.set(MENU);
          }
        },
        onRender: (renderer) => {
          renderer.drawCenterReticle(this.elapsed, "Game Over — Press Enter");
        },
      });
  }

  _updateStatusText(state) {
    if (!this.statusEl) return;
    const messages = {
      [CONFIG.GAME_STATES.MENU]: "Press Enter or Space to Start",
      [CONFIG.GAME_STATES.PLAYING]: "Active — Press Esc or P to Pause",
      [CONFIG.GAME_STATES.PAUSED]: "Paused — Press Esc, P, or Enter to Resume",
      [CONFIG.GAME_STATES.GAME_OVER]: "Game Over — Press Enter or Space to Restart",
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
    this.deltaTime = Math.min(rawDt, CONFIG.MAX_DT);

    if (rawDt > 0) {
      const currentFps = 1 / rawDt;
      this.fps = this.fps ? this.fps * 0.9 + currentFps * 0.1 : currentFps;
    }

    this.update(this.deltaTime);
    this.render();

    this.input.endFrame();
    this.rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    this.state.update(dt);
  }

  render() {
    this.renderer.clear();
    this.environment.render(this.renderer.ctx, this.elapsed);
    this.state.render(this.renderer);
  }
}
