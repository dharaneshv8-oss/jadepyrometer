import { CONFIG } from "../config.js";

/**
 * Cracking Stone Counterweights System:
 * Suspended imperial stone weights that gradually build stress,
 * display warning vibrations & glowing fracture cracks, and trigger
 * pressure impacts on the core and kilns unless relieved by filament matches.
 */
export class CounterweightSystem {
  constructor({ onImpact = null } = {}) {
    this.onImpact = onImpact;
    this.enabled = false;
    this.time = 0;
    this.flashTimer = 0;

    this.weights = [
      { id: "west", x: 185, y: 155, w: 62, h: 48, stress: 0.25, rate: 0.14 },
      { id: "east", x: CONFIG.LOGICAL_WIDTH - 185, y: 155, w: 62, h: 48, stress: 0.4, rate: 0.16 },
    ];
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  reset() {
    this.flashTimer = 0;
    this.weights[0].stress = 0.25;
    this.weights[1].stress = 0.4;
  }

  relieve(amount = 0.3) {
    if (!this.enabled) return;
    for (const w of this.weights) {
      w.stress = Math.max(0, w.stress - amount);
    }
  }

  update(dt, { bridgeStable = true } = {}) {
    if (!this.enabled) return;
    this.time += dt;
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }

    const mult = bridgeStable ? 1.0 : 1.55;
    for (const w of this.weights) {
      w.stress += w.rate * mult * dt;
      if (w.stress >= 1) {
        w.stress = 0.15;
        this.flashTimer = 0.65;
        if (typeof this.onImpact === "function") {
          this.onImpact(w);
        }
      }
    }
  }

  render(ctx) {
    if (!this.enabled) return;
    ctx.save();

    for (const w of this.weights) {
      this._drawCounterweight(ctx, w);
    }

    if (this.flashTimer > 0) {
      ctx.globalAlpha = Math.min(1, this.flashTimer / 0.3);
      ctx.fillStyle = "#ff6b6b";
      ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("COUNTERWEIGHT IMPACT!", CONFIG.LOGICAL_WIDTH / 2, 136);
    }

    ctx.restore();
  }

  _drawCounterweight(ctx, weight) {
    const warning = weight.stress >= 0.7;
    const critical = weight.stress >= 0.88;
    const shakeX = warning ? Math.sin(this.time * (critical ? 55 : 32)) * (critical ? 4 : 2) : 0;
    const dropY = weight.stress * 36;

    ctx.save();
    ctx.translate(weight.x + shakeX, 0);

    // Hanging chain from upper beam
    ctx.strokeStyle = warning ? CONFIG.COLORS.EMBER : CONFIG.COLORS.GOLD_DARK;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(0, 108);
    ctx.lineTo(0, weight.y + dropY - weight.h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Stone body
    ctx.translate(0, weight.y + dropY);
    ctx.fillStyle = critical ? "#4f2d2a" : "#3a4543";
    ctx.strokeStyle = warning ? "#ff6b6b" : CONFIG.COLORS.GOLD;
    ctx.lineWidth = warning ? 2.5 : 2;
    ctx.beginPath();
    ctx.roundRect(-weight.w / 2, -weight.h / 2, weight.w, weight.h, 8);
    ctx.fill();
    ctx.stroke();

    // Cracking fracture lines
    if (weight.stress >= 0.45) {
      ctx.strokeStyle = warning ? "#ff9a3c" : "rgba(255, 224, 138, 0.5)";
      ctx.lineWidth = warning ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, -weight.h / 2 + 4);
      ctx.lineTo(-2, -2);
      ctx.lineTo(10, 6);
      ctx.lineTo(4, weight.h / 2 - 4);
      ctx.stroke();
    }
    if (warning) {
      ctx.beginPath();
      ctx.moveTo(14, -weight.h / 2 + 6);
      ctx.lineTo(2, -4);
      ctx.lineTo(-16, 10);
      ctx.stroke();
    }

    // Stress bar beneath weight
    const bw = 54;
    ctx.fillStyle = "rgba(6, 18, 16, 0.85)";
    ctx.fillRect(-bw / 2, weight.h / 2 + 6, bw, 5);
    ctx.fillStyle = warning ? "#ff4d4d" : CONFIG.COLORS.GOLD;
    ctx.fillRect(-bw / 2, weight.h / 2 + 6, bw * Math.min(1, weight.stress), 5);

    if (warning) {
      ctx.fillStyle = "#ff6b6b";
      ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("CRACKING!", 0, weight.h / 2 + 22);
    }

    ctx.restore();
  }
}
