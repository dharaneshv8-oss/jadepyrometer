import { CONFIG } from "../config.js";

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.logicalWidth = CONFIG.LOGICAL_WIDTH;
    this.logicalHeight = CONFIG.LOGICAL_HEIGHT;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.logicalWidth * dpr;
    this.canvas.height = this.logicalHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  clear() {
    this.ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  drawGrid(spacing = 64) {
    const { ctx, logicalWidth: w, logicalHeight: h } = this;
    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.GRID;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= w; x += spacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += spacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }

    ctx.stroke();
    ctx.restore();
  }

  drawCenterReticle(time, stateLabel) {
    const { ctx, logicalWidth: w, logicalHeight: h } = this;
    const cx = w / 2;
    const cy = h / 2;
    const pulse = 1 + Math.sin(time * 2.5) * 0.06;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer jade ring
    ctx.strokeStyle = CONFIG.COLORS.JADE;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, 88 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Inner ember core
    ctx.fillStyle = CONFIG.COLORS.EMBER;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 10 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.fill();

    // Title text
    ctx.globalAlpha = 1;
    ctx.fillStyle = CONFIG.COLORS.TEXT;
    ctx.textAlign = "center";
    ctx.font = '700 40px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(CONFIG.TITLE.toUpperCase(), 0, -125);

    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.font = '500 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(stateLabel, 0, 138);

    ctx.restore();
  }
}
