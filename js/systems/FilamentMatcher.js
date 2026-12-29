import { CONFIG } from "../config.js";

const FILAMENT_PALETTE = [
  { id: "jade", label: "Jade", color: "#2fd19f", glow: "rgba(47, 209, 159, 0.55)" },
  { id: "amber", label: "Amber", color: "#ff9a3c", glow: "rgba(255, 154, 60, 0.55)" },
  { id: "gold", label: "Gold", color: "#ffe08a", glow: "rgba(255, 224, 138, 0.55)" },
  { id: "cinnabar", label: "Cinnabar", color: "#f05c5c", glow: "rgba(240, 92, 92, 0.55)" },
];

export class FilamentMatcher {
  constructor({ onMatch = null, onMismatch = null, onRoundComplete = null } = {}) {
    this.onMatch = onMatch;
    this.onMismatch = onMismatch;
    this.onRoundComplete = onRoundComplete;

    this.leftNodes = [];
    this.rightNodes = [];
    this.connections = []; // { leftId, rightId, color, glow }

    this.selectedLeft = null;
    this.feedback = null; // { text, color, timer, duration }
    this.roundTimer = 0;
    this.waitingNextRound = false;
    this.time = 0;

    this.score = 0;
    this.round = 1;
    this.nodeRadius = 20;

    this.setupRound();
  }

  setupRound() {
    const leftX = 280;
    const rightX = CONFIG.LOGICAL_WIDTH - 280;
    const startY = 230;
    const spacing = 82;

    this.leftNodes = FILAMENT_PALETTE.map((c, idx) => ({
      ...c,
      x: leftX,
      y: startY + idx * spacing,
      matched: false,
    }));

    const shuffled = [...FILAMENT_PALETTE];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    this.rightNodes = shuffled.map((c, idx) => ({
      ...c,
      x: rightX,
      y: startY + idx * spacing,
      matched: false,
    }));

    this.connections = [];
    this.selectedLeft = null;
    this.waitingNextRound = false;
    this.roundTimer = 0;
  }

  _hitNode(nodes, px, py) {
    const r = this.nodeRadius + 10;
    for (const node of nodes) {
      if (node.matched) continue;
      if (Math.hypot(px - node.x, py - node.y) <= r) {
        return node;
      }
    }
    return null;
  }

  _showFeedback(text, color, duration = 0.9) {
    this.feedback = { text, color, timer: duration, duration };
  }

  _attemptConnection(left, right) {
    if (left.id === right.id) {
      left.matched = true;
      right.matched = true;
      this.connections.push({
        x1: left.x,
        y1: left.y,
        x2: right.x,
        y2: right.y,
        color: left.color,
        glow: left.glow,
      });
      this.score += 100;
      this._showFeedback(`MATCH! +100 (${left.label})`, "#5ae8ba", 0.9);
      if (typeof this.onMatch === "function") this.onMatch(left, this.score);

      if (this.connections.length === FILAMENT_PALETTE.length) {
        this.waitingNextRound = true;
        this.roundTimer = 1.25;
        this._showFeedback("ALL FILAMENTS BALANCED!", "#ffe08a", 1.25);
        if (typeof this.onRoundComplete === "function") this.onRoundComplete(this.round);
      }
    } else {
      this._showFeedback("MISMATCH! Check Color", "#ff6b6b", 0.9);
      if (typeof this.onMismatch === "function") this.onMismatch(left, right);
    }
  }

  update(dt, input) {
    this.time += dt;

    if (this.feedback) {
      this.feedback.timer -= dt;
      if (this.feedback.timer <= 0) {
        this.feedback = null;
      }
    }

    if (this.waitingNextRound) {
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        this.round += 1;
        this.setupRound();
      }
      return;
    }

    const { x, y, justPressed, justReleased } = input.pointer;

    if (justPressed) {
      const hitLeft = this._hitNode(this.leftNodes, x, y);
      if (hitLeft) {
        this.selectedLeft = hitLeft;
        return;
      }

      if (this.selectedLeft) {
        const hitRight = this._hitNode(this.rightNodes, x, y);
        if (hitRight) {
          this._attemptConnection(this.selectedLeft, hitRight);
          this.selectedLeft = null;
        }
      }
    }

    if (justReleased && this.selectedLeft) {
      const hitRight = this._hitNode(this.rightNodes, x, y);
      if (hitRight) {
        this._attemptConnection(this.selectedLeft, hitRight);
        this.selectedLeft = null;
      }
    }
  }

  render(ctx, pointer) {
    ctx.save();

    // Locked matching filaments
    for (const conn of this.connections) {
      this._drawFilamentCurve(ctx, conn.x1, conn.y1, conn.x2, conn.y2, conn.color, conn.glow, 4.5);
    }

    // Active drag/selection preview filament
    if (this.selectedLeft) {
      this._drawFilamentCurve(
        ctx,
        this.selectedLeft.x,
        this.selectedLeft.y,
        pointer.x,
        pointer.y,
        this.selectedLeft.color,
        this.selectedLeft.glow,
        3.5,
        true
      );
    }

    // Draw left and right terminals
    for (const node of this.leftNodes) {
      this._drawTerminal(ctx, node, node === this.selectedLeft);
    }
    for (const node of this.rightNodes) {
      this._drawTerminal(ctx, node, false);
    }

    // Feedback banner
    if (this.feedback) {
      const alpha = Math.min(1, this.feedback.timer / 0.35);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.feedback.color;
      ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(this.feedback.text, CONFIG.LOGICAL_WIDTH / 2, 165);
    }

    ctx.restore();
  }

  _drawFilamentCurve(ctx, x1, y1, x2, y2, color, glow, width, dashed = false) {
    const midX = (x1 + x2) / 2;
    const wave = Math.sin(this.time * 4) * 6;

    ctx.save();
    if (dashed) {
      ctx.setLineDash([10, 6]);
    }
    ctx.shadowColor = glow;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(midX, y1 + wave, midX, y2 - wave, x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  _drawTerminal(ctx, node, isSelected) {
    const pulse = isSelected ? 1.15 + Math.sin(this.time * 8) * 0.06 : 1;
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.scale(pulse, pulse);

    // Glow halo
    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 32);
    halo.addColorStop(0, node.glow);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    // Terminal ring
    ctx.fillStyle = "#0a211e";
    ctx.beginPath();
    ctx.arc(0, 0, this.nodeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isSelected ? "#ffffff" : node.color;
    ctx.lineWidth = isSelected ? 3.5 : 2.5;
    ctx.stroke();

    // Inner color gem
    ctx.fillStyle = node.color;
    ctx.beginPath();
    ctx.arc(0, 0, node.matched ? 11 : 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
