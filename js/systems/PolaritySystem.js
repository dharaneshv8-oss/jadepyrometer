import { CONFIG } from "../config.js";

/**
 * Advanced Multi-Node Opposite Polarity System:
 * Supports 1 or more energy bridge pairs. Each bridge has two polarity blocks
 * (+ Yang / − Yin). ALL active bridges must hold opposite charges to achieve
 * full stability across the Jade Pyrometer terrace.
 */
export class PolaritySystem {
  constructor({ onStabilityChange = null } = {}) {
    this.onStabilityChange = onStabilityChange;
    this.wasStable = true;
    this.time = 0;
    this.failureTimer = 0;
    this.shake = 0;
    this.bridges = [];

    this.setBridgeCount(1);
  }

  setBridgeCount(count = 1) {
    if (count >= 2) {
      this.bridges = [
        {
          id: "upper",
          label: "RELAY",
          leftPolarity: 1,
          rightPolarity: 1, // Starts mismatched on Level 2 to invite interaction
          formation: 0.15,
          stability: 0.4,
          leftBlock: { x: 460, y: 270, w: 58, h: 40, keyHint: "A" },
          rightBlock: { x: CONFIG.LOGICAL_WIDTH - 460, y: 270, w: 58, h: 40, keyHint: "D" },
        },
        {
          id: "main",
          label: "MAIN",
          leftPolarity: 1,
          rightPolarity: -1,
          formation: 1,
          stability: 1,
          leftBlock: { x: 400, y: CONFIG.LOGICAL_HEIGHT - 122, w: 68, h: 48, keyHint: "Q" },
          rightBlock: { x: CONFIG.LOGICAL_WIDTH - 400, y: CONFIG.LOGICAL_HEIGHT - 122, w: 68, h: 48, keyHint: "E" },
        },
      ];
    } else {
      this.bridges = [
        {
          id: "main",
          label: "MAIN",
          leftPolarity: 1,
          rightPolarity: -1,
          formation: 1,
          stability: 1,
          leftBlock: { x: 400, y: CONFIG.LOGICAL_HEIGHT - 122, w: 68, h: 48, keyHint: "Q" },
          rightBlock: { x: CONFIG.LOGICAL_WIDTH - 400, y: CONFIG.LOGICAL_HEIGHT - 122, w: 68, h: 48, keyHint: "E" },
        },
      ];
    }
    this.wasStable = this.isStable();
  }

  isBridgeStable(bridge) {
    return bridge.leftPolarity !== bridge.rightPolarity;
  }

  getStableCount() {
    return this.bridges.filter((b) => this.isBridgeStable(b)).length;
  }

  getTotalCount() {
    return this.bridges.length;
  }

  isStable() {
    return this.bridges.every((b) => this.isBridgeStable(b));
  }

  reset() {
    this.failureTimer = 0;
    this.shake = 0;
    for (const bridge of this.bridges) {
      bridge.leftPolarity = 1;
      bridge.rightPolarity = -1;
      bridge.formation = 1;
      bridge.stability = 1;
    }
    this.wasStable = true;
  }

  _toggleSide(bridge, side) {
    const prev = this.isBridgeStable(bridge);
    if (side === "left") {
      bridge.leftPolarity *= -1;
    } else {
      bridge.rightPolarity *= -1;
    }
    const next = this.isBridgeStable(bridge);
    if (next && !prev) {
      bridge.formation = 0;
    } else if (!next && prev) {
      this.failureTimer = 0.85;
      this.shake = 6;
    }

    const allStable = this.isStable();
    if (allStable !== this.wasStable) {
      this.wasStable = allStable;
      if (typeof this.onStabilityChange === "function") {
        this.onStabilityChange(allStable);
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

    // Keyboard shortcuts per bridge
    for (const bridge of this.bridges) {
      if (bridge.id === "main") {
        if (input.wasPressed("KeyQ")) this._toggleSide(bridge, "left");
        if (input.wasPressed("KeyE")) this._toggleSide(bridge, "right");
      } else if (bridge.id === "upper") {
        if (input.wasPressed("KeyA")) this._toggleSide(bridge, "left");
        if (input.wasPressed("KeyD")) this._toggleSide(bridge, "right");
      }
    }

    // Space: rapid-balance the first unstable bridge
    if (input.wasPressed("Space")) {
      const unstable = this.bridges.find((b) => !this.isBridgeStable(b));
      if (unstable) {
        this._toggleSide(unstable, "right");
      }
    }

    // Drag-to-reposition or click-to-toggle blocks
    if (input.pointer.justPressed) {
      this._dragging = null;
      for (const bridge of this.bridges) {
        if (this._hitBlock(bridge.leftBlock, input.pointer.x, input.pointer.y)) {
          if (input.isDown("ShiftLeft") || input.isDown("ShiftRight")) {
            this._dragging = bridge.leftBlock;
          } else {
            this._toggleSide(bridge, "left");
          }
          break;
        }
        if (this._hitBlock(bridge.rightBlock, input.pointer.x, input.pointer.y)) {
          if (input.isDown("ShiftLeft") || input.isDown("ShiftRight")) {
            this._dragging = bridge.rightBlock;
          } else {
            this._toggleSide(bridge, "right");
          }
          break;
        }
      }
    }

    if (this._dragging && input.pointer.down) {
      this._dragging.x = Math.max(220, Math.min(CONFIG.LOGICAL_WIDTH - 220, input.pointer.x));
      this._dragging.y = Math.max(180, Math.min(CONFIG.LOGICAL_HEIGHT - 90, input.pointer.y));
    } else if (input.pointer.justReleased) {
      this._dragging = null;
    }

    for (const bridge of this.bridges) {
      if (this.isBridgeStable(bridge)) {
        bridge.formation = Math.min(1, bridge.formation + dt * 2.4);
        bridge.stability = Math.min(1, bridge.stability + dt * 0.45);
      } else {
        bridge.formation = Math.max(0.15, bridge.formation - dt * 1.8);
        bridge.stability = Math.max(0, bridge.stability - dt * 0.35);
      }
    }

    if (this.failureTimer > 0) {
      this.failureTimer = Math.max(0, this.failureTimer - dt);
    }
    this.shake = Math.max(0, this.shake - dt * 18);
  }

  render(ctx) {
    const shakeX = this.shake > 0 ? Math.sin(this.time * 55) * this.shake : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    for (const bridge of this.bridges) {
      const stable = this.isBridgeStable(bridge);
      this._drawBridge(ctx, bridge, stable);
      this._drawBlock(ctx, bridge.leftBlock, bridge.leftPolarity);
      this._drawBlock(ctx, bridge.rightBlock, bridge.rightPolarity);

      const midX = (bridge.leftBlock.x + bridge.rightBlock.x) / 2;
      this._drawStabilityBar(ctx, midX, bridge.leftBlock.y + 26, bridge.stability, stable);

      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      if (this.failureTimer > 0 && !stable) {
        ctx.fillStyle = "#ff4d4d";
        ctx.fillText(`${bridge.label} CLASH — COLLAPSED!`, midX, bridge.leftBlock.y + 48);
      } else {
        ctx.fillStyle = stable ? CONFIG.COLORS.JADE_LIGHT : "#ff6b6b";
        ctx.fillText(
          stable
            ? `${bridge.label} STABLE (${Math.round(bridge.stability * 100)}%)`
            : `${bridge.label} UNSTABLE · PRESS ${bridge.leftBlock.keyHint}/${bridge.rightBlock.keyHint}`,
          midX,
          bridge.leftBlock.y + 48
        );
      }
    }

    ctx.restore();
  }

  _drawStabilityBar(ctx, cx, y, stability, stable) {
    const w = 160;
    const h = 6;
    ctx.save();
    ctx.fillStyle = "rgba(6, 18, 16, 0.85)";
    ctx.strokeStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, y, w, h, 3);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(2, (w - 2) * stability);
    ctx.fillStyle = stable
      ? CONFIG.COLORS.JADE_LIGHT
      : stability > 0.35
        ? CONFIG.COLORS.EMBER
        : "#ff4d4d";
    ctx.beginPath();
    ctx.roundRect(cx - w / 2 + 1, y + 1, fillW, h - 2, 2);
    ctx.fill();
    ctx.restore();
  }

  _drawBridge(ctx, bridge, stable) {
    const x1 = bridge.leftBlock.x + bridge.leftBlock.w / 2;
    const y1 = bridge.leftBlock.y;
    const x2 = bridge.rightBlock.x - bridge.rightBlock.w / 2;
    const span = x2 - x1;
    const segments = 18;

    ctx.save();
    ctx.strokeStyle = stable ? CONFIG.COLORS.JADE_LIGHT : "#ff5a5a";
    ctx.shadowColor = stable ? "rgba(47, 209, 159, 0.7)" : "rgba(255, 90, 90, 0.75)";
    ctx.shadowBlur = stable ? 14 : 18;
    ctx.lineWidth = stable ? 3.5 : 2.8;

    if (stable && bridge.formation < 1) {
      const reach = (span / 2) * bridge.formation;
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
          ? Math.sin(t * Math.PI * 2 + this.time * 4.5) * 3.5
          : Math.sin(t * Math.PI * 8 + this.time * 22) * 10;
        ctx.lineTo(x, y1 + offset);
      }
      ctx.lineTo(x2, y1);
      ctx.stroke();

      if (stable) {
        const u = (this.time * 0.85) % 1;
        ctx.fillStyle = "#fff4cf";
        ctx.beginPath();
        ctx.arc(x1 + span * u, y1, 4, 0, Math.PI * 2);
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
    ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, 0, -2);

    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.font = '600 9px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`[${block.keyHint}]`, 0, block.h / 2 - 7);

    ctx.restore();
  }
}
