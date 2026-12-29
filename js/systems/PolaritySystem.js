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

    const cy = CONFIG.LOGICAL_HEIGHT - 122;
    this.leftBlock = { x: 400, y: cy, w: 68, h: 48, keyHint: "Q" };
    this.rightBlock = { x: CONFIG.LOGICAL_WIDTH - 400, y: cy, w: 68, h: 48, keyHint: "E" };
  }

  isStable() {
    return this.leftPolarity !== this.rightPolarity;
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
  }

  render(ctx) {
    const stable = this.isStable();
    ctx.save();

    // Draw energy bridge between the two blocks
    this._drawBridge(ctx, stable);

    // Draw both clickable polarity blocks
    this._drawBlock(ctx, this.leftBlock, this.leftPolarity);
    this._drawBlock(ctx, this.rightBlock, this.rightPolarity);

    // Status label beneath bridge
    const midX = (this.leftBlock.x + this.rightBlock.x) / 2;
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = stable ? CONFIG.COLORS.JADE_LIGHT : "#ff6b6b";
    ctx.fillText(
      stable ? "BRIDGE STABLE · OPPOSITE POLARITY" : "BRIDGE UNSTABLE · PRESS Q / E OR CLICK",
      midX,
      this.leftBlock.y + 42
    );

    ctx.restore();
  }

  _drawBridge(ctx, stable) {
    const x1 = this.leftBlock.x + this.leftBlock.w / 2;
    const y1 = this.leftBlock.y;
    const x2 = this.rightBlock.x - this.rightBlock.w / 2;
    const y2 = this.rightBlock.y;
    const segments = 18;

    ctx.save();
    ctx.strokeStyle = stable ? CONFIG.COLORS.JADE_LIGHT : "#ff5a5a";
    ctx.shadowColor = stable ? "rgba(47, 209, 159, 0.7)" : "rgba(255, 90, 90, 0.75)";
    ctx.shadowBlur = stable ? 14 : 18;
    ctx.lineWidth = stable ? 4 : 3;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const x = x1 + (x2 - x1) * t;
      const offset = stable
        ? Math.sin(t * Math.PI * 2 + this.time * 4.5) * 4
        : Math.sin(t * Math.PI * 8 + this.time * 22) * 11;
      ctx.lineTo(x, y1 + offset);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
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
