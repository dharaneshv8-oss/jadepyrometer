import { CONFIG } from "../config.js";
import { InputManager } from "./InputManager.js";
import { StateManager } from "./StateManager.js";
import { Renderer } from "../systems/Renderer.js";
import { CollisionManager } from "../systems/CollisionManager.js";
import { EnvironmentRenderer } from "../systems/EnvironmentRenderer.js";
import { JadePyrometer } from "../entities/JadePyrometer.js";
import { FilamentMatcher } from "../systems/FilamentMatcher.js";
import { PolaritySystem } from "../systems/PolaritySystem.js";
import { KilnTemperatureSystem } from "../systems/KilnTemperatureSystem.js";
import { TutorialGuide } from "../systems/TutorialGuide.js";
import { CounterweightSystem } from "../systems/CounterweightSystem.js";
import { HudRenderer } from "../systems/HudRenderer.js";
import { AudioManager } from "../systems/AudioManager.js";
import { ParticleSystem } from "../systems/ParticleSystem.js";
import { Level1 } from "../levels/Level1.js";
import { Level2 } from "../levels/Level2.js";

const LEVELS = {
  1: Level1,
  2: Level2,
};

export class Game {
  constructor(canvas, statusEl) {
    this.canvas = canvas;
    this.statusEl = statusEl;

    this.renderer = new Renderer(canvas);
    this.environment = new EnvironmentRenderer(
      CONFIG.LOGICAL_WIDTH,
      CONFIG.LOGICAL_HEIGHT
    );
    this.pyrometer = new JadePyrometer();
    this.tutorial = new TutorialGuide();
    this.polarity = new PolaritySystem({
      onStabilityChange: () => this.tutorial.notifyPolarityFlip(),
    });
    this.kilns = new KilnTemperatureSystem();
    this.hud = new HudRenderer();
    this.audio = new AudioManager();
    this.particles = new ParticleSystem();
    this.counterweights = new CounterweightSystem({
      onImpact: () => {
        this.pyrometer.integrity = Math.max(0, this.pyrometer.integrity - 0.12);
        this.kilns.cool(-0.08); // slight heat spike on impact
      },
    });
    this.activeLevel = Level1;
    this.activeLevel.apply(this.kilns);
    this.counterweights.setEnabled(this.activeLevel.counterweightsEnabled);
    this.matcher = new FilamentMatcher({
      onMatch: (node, score) => {
        const cool = this.activeLevel.coolAmount ?? 0.22;
        const gain = this.activeLevel.matchIntegrityGain ?? 0.05;
        this.kilns.cool(cool);
        this.counterweights.relieve(0.32);
        this.pyrometer.integrity = Math.min(1, this.pyrometer.integrity + gain);
        this.audio.playMatch();
        this.particles.burst(node.x, node.y, node.color, 18, 150);
        this._setHudMessage(`Score: ${score} · Round ${this.matcher.round} · Kilns cooled!`);
      },
      onMismatch: () => {
        const loss = this.activeLevel.mismatchIntegrityLoss ?? 0.15;
        this.pyrometer.integrity = Math.max(0, this.pyrometer.integrity - loss);
        this.audio.playMismatch();
        this.particles.burst(CONFIG.LOGICAL_WIDTH / 2, CONFIG.LOGICAL_HEIGHT / 2, "#ff6b6b", 16, 160);
        if (this.pyrometer.integrity <= 0) {
          this.state.set(CONFIG.GAME_STATES.GAME_OVER);
        }
      },
      onRoundComplete: (round) => {
        const kilnsSafe = !this.kilns.isOverheating();
        const bridgesStable = this.activeLevel.id >= 2 ? this.polarity.isStable() : true;
        const coreIntact = this.pyrometer.integrity > 0;

        if (kilnsSafe && bridgesStable && coreIntact) {
          this.state.set(CONFIG.GAME_STATES.LEVEL_COMPLETE);
        } else if (!bridgesStable) {
          this._setHudMessage("Stabilize ALL polarity bridges (A/D & Q/E or Space) to win!");
        } else if (!kilnsSafe) {
          this._setHudMessage("Cool overheating kilns below 85% to complete the level!");
        } else {
          this._setHudMessage(`Round ${round} Cleared! Score: ${this.matcher.score}`);
        }
      },
    });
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
    this.selectedLevel = 1;
    this.selectedLevelName = "Outer Terrace";
    this.soundEnabled = true;

    this.menuEl = document.getElementById("main-menu");
    this.pauseEl = document.getElementById("pause-overlay");
    this.levelLabelEl = document.getElementById("selected-level-label");

    this._onResize = () => this.renderer.resize();
    this._loop = this._tick.bind(this);

    this._bindMenu();
    this._bindPauseMenu();
    this._registerStates();
    this.state.onChange((next) => this._updateStatusText(next));
    this._updateStatusText(this.state.get());
  }

  _bindMenu() {
    const playBtn = document.getElementById("btn-play");
    const levelsBtn = document.getElementById("btn-levels");
    const instructionsBtn = document.getElementById("btn-instructions");
    const soundBtn = document.getElementById("btn-sound");
    const exitBtn = document.getElementById("btn-exit");

    const openPanel = (panelId) => {
      document.querySelectorAll(".menu-panel").forEach((panel) => {
        panel.hidden = panel.id !== panelId;
      });
    };

    const closePanels = () => {
      document.querySelectorAll(".menu-panel").forEach((panel) => {
        panel.hidden = true;
      });
    };

    playBtn?.addEventListener("click", () => {
      closePanels();
      this.state.set(CONFIG.GAME_STATES.PLAYING);
    });

    levelsBtn?.addEventListener("click", () => openPanel("panel-levels"));
    instructionsBtn?.addEventListener("click", () => openPanel("panel-instructions"));
    exitBtn?.addEventListener("click", () => openPanel("panel-exit"));

    soundBtn?.addEventListener("click", () => {
      this.soundEnabled = !this.soundEnabled;
      this.audio.setMuted(!this.soundEnabled);
      soundBtn.textContent = `Sound: ${this.soundEnabled ? "On" : "Off"}`;
      soundBtn.setAttribute("aria-pressed", String(this.soundEnabled));
    });

    document.querySelectorAll(".panel-close").forEach((btn) => {
      btn.addEventListener("click", closePanels);
    });

    document.querySelectorAll(".level-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".level-btn").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        this.selectedLevel = Number(btn.dataset.level) || 1;
        this.selectedLevelName = btn.dataset.name || "Outer Terrace";
        this.activeLevel = LEVELS[this.selectedLevel] || Level1;
        this.resetLevel();
        if (this.levelLabelEl) {
          this.levelLabelEl.textContent = `Selected: ${this.selectedLevel}. ${this.selectedLevelName}`;
        }
      });
    });
  }

  _bindPauseMenu() {
    const resumeBtn = document.getElementById("btn-resume");
    const restartBtn = document.getElementById("btn-restart");
    const menuBtn = document.getElementById("btn-return-menu");

    resumeBtn?.addEventListener("click", () => {
      this.audio.playButton();
      this.state.set(CONFIG.GAME_STATES.PLAYING);
    });

    restartBtn?.addEventListener("click", () => {
      this.audio.playButton();
      this.resetLevel();
      this.particles.triggerTransition();
      this.state.set(CONFIG.GAME_STATES.PLAYING);
    });

    menuBtn?.addEventListener("click", () => {
      this.audio.playButton();
      this.resetLevel();
      this.particles.triggerTransition();
      this.state.set(CONFIG.GAME_STATES.MENU);
    });
  }

  _registerStates() {
    const { MENU, PLAYING, PAUSED, LEVEL_COMPLETE, GAME_OVER } = CONFIG.GAME_STATES;

    this.state
      .register(MENU, {
        onEnter: () => this.menuEl?.classList.remove("is-hidden"),
        onExit: () => this.menuEl?.classList.add("is-hidden"),
        onUpdate: (dt) => {
          this.elapsed += dt;
          if (this.input.wasPressed("Enter") || this.input.wasPressed("Space")) {
            this.state.set(PLAYING);
          }
        },
        onRender: () => {},
      })
      .register(PLAYING, {
        onUpdate: (dt) => {
          this.elapsed += dt;
          this.pyrometer.update(dt);
          this.polarity.update(dt, this.input);
          this.kilns.update(dt, {
            bridgeStable: this.polarity.isStable(),
            pyrometer: this.pyrometer,
          });
          this.counterweights.update(dt, {
            bridgeStable: this.polarity.isStable(),
          });
          this.matcher.update(dt, this.input);
          this.tutorial.update(dt, {
            input: this.input,
            matcher: this.matcher,
            polarity: this.polarity,
          });
          if (this.pyrometer.integrity <= 0) {
            this.state.set(GAME_OVER);
            return;
          }
          if (this.input.wasPressed("Escape") || this.input.wasPressed("KeyP")) {
            this.state.set(PAUSED);
          }
        },
        onRender: (renderer) => {
          this.pyrometer.render(renderer.ctx);
          this.kilns.render(renderer.ctx);
          this.counterweights.render(renderer.ctx);
          this.polarity.render(renderer.ctx);
          this.matcher.render(renderer.ctx, this.input.pointer);
          this.activeLevel.renderOverlay(renderer.ctx);
          this.tutorial.render(renderer.ctx);
          this.hud.render(renderer.ctx, {
            level: this.activeLevel,
            pyrometer: this.pyrometer,
            kilns: this.kilns,
            matcher: this.matcher,
            polarity: this.polarity,
          });
        },
      })
      .register(PAUSED, {
        onEnter: () => this.pauseEl?.classList.remove("is-hidden"),
        onExit: () => this.pauseEl?.classList.add("is-hidden"),
        onUpdate: () => {
          if (
            this.input.wasPressed("Escape") ||
            this.input.wasPressed("KeyP") ||
            this.input.wasPressed("Enter")
          ) {
            this.state.set(PLAYING);
          } else if (this.input.wasPressed("KeyR")) {
            this.resetLevel();
            this.particles.triggerTransition();
            this.state.set(PLAYING);
          }
        },
        onRender: (renderer) => {
          this.pyrometer.render(renderer.ctx);
        },
      })
      .register(LEVEL_COMPLETE, {
        onUpdate: () => {
          if (this.input.wasPressed("Enter") || this.input.wasPressed("Space")) {
            this.resetLevel();
            this.state.set(MENU);
          }
        },
        onRender: (renderer) => {
          this.pyrometer.render(renderer.ctx);
          this.kilns.render(renderer.ctx);
          renderer.drawCenterReticle(
            this.elapsed,
            `LEVEL COMPLETE! Score: ${this.matcher.score} — Press Enter`
          );
        },
      })
      .register(GAME_OVER, {
        onUpdate: () => {
          if (this.input.wasPressed("Enter") || this.input.wasPressed("Space")) {
            this.resetLevel();
            this.state.set(MENU);
          }
        },
        onRender: (renderer) => {
          renderer.drawCenterReticle(this.elapsed, "Core Shattered — Press Enter");
        },
      });
  }

  resetLevel() {
    this.pyrometer.integrity = 1;
    this.polarity.setBridgeCount(this.activeLevel.id >= 2 ? 2 : 1);
    this.activeLevel.apply(this.kilns);
    this.counterweights.setEnabled(this.activeLevel.counterweightsEnabled);
    this.counterweights.reset();
    this.matcher.score = 0;
    this.matcher.round = 1;
    this.matcher.setupRound();
    this.tutorial.reset();
  }

  _setHudMessage(text) {
    if (this.statusEl) {
      this.statusEl.textContent = text;
    }
  }

  _updateStatusText(state) {
    if (!this.statusEl) return;
    const messages = {
      [CONFIG.GAME_STATES.MENU]: "Press Enter or Space to Start",
      [CONFIG.GAME_STATES.PLAYING]: "Click or drag matching filament colors · Esc/P to Pause",
      [CONFIG.GAME_STATES.PAUSED]: "Paused — Press Esc, P, or Enter to Resume",
      [CONFIG.GAME_STATES.LEVEL_COMPLETE]: "Level Complete! Press Enter or Space to Continue",
      [CONFIG.GAME_STATES.GAME_OVER]: "Core Overheated — Press Enter or Space to Restart",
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
    if (this.input.wasPressed("KeyM")) {
      this.soundEnabled = !this.soundEnabled;
      this.audio.setMuted(!this.soundEnabled);
    }
    this.particles.update(dt);
    this.state.update(dt);
  }

  render() {
    this.renderer.clear();
    this.environment.render(this.renderer.ctx, this.elapsed);
    this.state.render(this.renderer);
    this.particles.render(
      this.renderer.ctx,
      CONFIG.LOGICAL_WIDTH,
      CONFIG.LOGICAL_HEIGHT
    );
  }
}
