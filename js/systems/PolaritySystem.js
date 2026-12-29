import { CONFIG } from "../config.js";

/**
 * Opposite Polarity System:
 * Players flip two flanking polarity blocks (+ Yang / − Yin) so they hold
 * opposite charges, forming a stable energy bridge across the terrace.
 */
export class PolaritySystem {
  constructor({ onStabilityChange = null } = {}) {
    this.onStabilityChange = onStabilityChange;
    this.leftPolarity = 1; // +1 = Yang (+), -1 = Yin (−)
    this.rightPolarity = -1;
    this.wasStable = true;
    this.time = 0;

    // Bridge formation & stability animation state
    this.formation = 1; // 0 = disconnected, 1 = fully formed
    this.stability = 1; // 0..1 stability meter
    this.failureTimer = 0;
    this.shake = 0;

    const cy = CONFIG.LOGICAL_HEIGHT - 122;
    this.leftBlock = { x: 400, y: cy, w: 68, h: 48, keyHint: "Q" };
    this.rightBlock = { x: CONFIG.LOGICAL_WIDTH - 400, y: cy, w: 68, h: 48, keyHint: "E" };
  }

  isStable() {
    return this.leftPolarity !== this.rightPolarity;
  }

  reset() {
    this.leftPolarity = 1;
    this.rightPolarity = -1;
    this.wasStable = true;
    this.formation = 1;
    this.stability = 1;
    this.failureTimer = 0;
    this.shake = 0;
  }

  toggleLeft() {
    this.leftPolarity *= -1;
    this._notifyIfChanged();
  }

  toggleRight() {
    this.rightPolarity *= -1;
    this._notifyIfChanged();
  }

  _notifyIfChanged() {
    const stable = this.isStable();
    if (stable !== this.wasStable) {
      this.wasStable = stable;
      if (stable) {
        this.formation = 0; // animate bridge formation from both ends
      } else {
        this.failureTimer = 0.85;
        this.shake = 6;
      }
      if (typeof this.onStabilityChange === "function") {
        this.onStabilityChange(stable);
      }
    }
  }

  _hitBlock(block, px, py) {
    return (
      px >= block.x - block.w / 2 &&
      px <= block.x + block.w / 2 &&
      py >= block.y - block.h / 2 &&
      py <= block.y + block.h / 2
    );
  }

  update(dt, input) {
    this.time += dt;

    if (input.wasPressed("KeyQ")) this.toggleLeft();
    if (input.wasPressed("KeyE")) this.toggleRight();

    if (input.pointer.justPressed) {
      if (this._hitBlock(this.leftBlock, input.pointer.x, input.pointer.y)) {
        this.toggleLeft();
      } else if (this._hitBlock(this.rightBlock, input.pointer.x, input.pointer.y)) {
        this.toggleRight();
      }
    }

    // Animate bridge formation and stability meter
    if (this.isStable()) {
      this.formation = Math.min(1, this.formation + dt * 2.4);
      this.stability = Math.min(1, this.stability + dt * 0.45);
    } else {
      this.formation = Math.max(0.15, this.formation - dt * 1.8);
      this.stability = Math.max(0, this.stability - dt * 0.35);
    }

    if (this.failureTimer > 0) {
      this.failureTimer = Math.max(0, this.failureTimer - dt);
    }
    this.shake = Math.max(0, this.shake - dt * 18);
  }

  render(ctx) {
    const stable = this.isStable();
    const shakeX = this.shake > 0 ? Math.sin(this.time * 55) * this.shake : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    // Draw energy bridge between the two blocks
    this._drawBridge(ctx, stable);

    // Draw both clickable polarity blocks
    this._drawBlock(ctx, this.leftBlock, this.leftPolarity);
    this._drawBlock(ctx, this.rightBlock, this.rightPolarity);

    // Draw stability indicator bar & status label beneath bridge
    const midX = (this.leftBlock.x + this.rightBlock.x) / 2;
    this._drawStabilityBar(ctx, midX, this.leftBlock.y + 30, stable);

    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    if (this.failureTimer > 0 && !stable) {
      ctx.fillStyle = "#ff4d4d";
      ctx.fillText("POLARITY CLASH — BRIDGE COLLAPSED!", midX, this.leftBlock.y + 54);
    } else {
      ctx.fillStyle = stable ? CONFIG.COLORS.JADE_LIGHT : "#ff6b6b";
      ctx.fillText(
        stable
          ? `BRIDGE STABLE (${Math.round(this.stability * 100)}%)`
          : "BRIDGE UNSTABLE · PRESS Q / E OR CLICK",
        midX,
        this.leftBlock.y + 54
      );
    }

    ctx.restore();
  }

  _drawStabilityBar(ctx, cx, y, stable) {
    const w = 180;
    const h = 7;
    ctx.save();
    ctx.fillStyle = "rgba(6, 18, 16, 0.85)";
    ctx.strokeStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, y, w, h, 4);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(2, (w - 2) * this.stability);
    ctx.fillStyle = stable
      ? CONFIG.COLORS.JADE_LIGHT
      : this.stability > 0.35
        ? CONFIG.COLORS.EMBER
        : "#ff4d4d";
    ctx.beginPath();
    ctx.roundRect(cx - w / 2 + 1, y + 1, fillW, h - 2, 3);
    ctx.fill();
    ctx.restore();
  }

  _drawBridge(ctx, stable) {
    const x1 = this.leftBlock.x + this.leftBlock.w / 2;
    const y1 = this.leftBlock.y;
    const x2 = this.rightBlock.x - this.rightBlock.w / 2;
    const span = x2 - x1;
    const segments = 18;

    ctx.save();
    ctx.strokeStyle = stable ? CONFIG.COLORS.JADE_LIGHT : "#ff5a5a";
    ctx.shadowColor = stable ? "rgba(47, 209, 159, 0.7)" : "rgba(255, 90, 90, 0.75)";
    ctx.shadowBlur = stable ? 14 : 18;
    ctx.lineWidth = stable ? 4 : 3;

    if (stable && this.formation < 1) {
      // Animate twin beams reaching toward the center lock point
      const reach = (span / 2) * this.formation;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + reach, y1);
      ctx.moveTo(x2, y1);
      ctx.lineTo(x2 - reach, y1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const x = x1 + span * t;
        const offset = stable
          ? Math.sin(t * Math.PI * 2 + this.time * 4.5) * 4
          : Math.sin(t * Math.PI * 8 + this.time * 22) * 11;
        ctx.lineTo(x, y1 + offset);
      }
      ctx.lineTo(x2, y1);
      ctx.stroke();

      // Traveling lock pulse when fully formed and stable
      if (stable) {
        const u = (this.time * 0.85) % 1;
        ctx.fillStyle = "#fff4cf";
        ctx.beginPath();
        ctx.arc(x1 + span * u, y1, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  _drawBlock(ctx, block, polarity) {
    const isYang = polarity > 0;
    const fill = isYang ? "#4a2912" : "#0c3c36";
    const stroke = isYang ? "#ffb55c" : "#5ae8ba";
    const symbol = isYang ? "+" : "−";

    ctx.save();
    ctx.translate(block.x, block.y);

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-block.w / 2, -block.h / 2, block.w, block.h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = stroke;
    ctx.font = '800 26px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, 0, -2);

    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`[${block.keyHint}]`, 0, 16);

    ctx.restore();
  }
}
