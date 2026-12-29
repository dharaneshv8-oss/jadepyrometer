import { CONFIG } from "../config.js";

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.logicalWidth = CONFIG.LOGICAL_WIDTH;
    this.logicalHeight = CONFIG.LOGICAL_HEIGHT;
    this.aspectRatio = this.logicalWidth / this.logicalHeight;
    this.scale = 1;
    this.dpr = 1;
    this.displayWidth = this.logicalWidth;
    this.displayHeight = this.logicalHeight;
    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const parentStyle = parent ? getComputedStyle(parent) : null;
    const padX = parentStyle
      ? parseFloat(parentStyle.paddingLeft) + parseFloat(parentStyle.paddingRight)
      : 0;
    const padY = parentStyle
      ? parseFloat(parentStyle.paddingTop) + parseFloat(parentStyle.paddingBottom)
      : 0;

    const availableWidth = Math.max(1, (parent ? parent.clientWidth : window.innerWidth) - padX);
    const availableHeight = Math.max(1, (parent ? parent.clientHeight : window.innerHeight) - padY);

    // Uniform scale to fit container without distortion (letterboxing handled by shell)
    this.scale = Math.min(
      availableWidth / this.logicalWidth,
      availableHeight / this.logicalHeight
    );

    this.displayWidth = Math.round(this.logicalWidth * this.scale);
    this.displayHeight = Math.round(this.logicalHeight * this.scale);

    // Set CSS display size explicitly to lock aspect ratio
    this.canvas.style.width = `${this.displayWidth}px`;
    this.canvas.style.height = `${this.displayHeight}px`;

    // Fixed internal resolution scaled by clamped DPR for crisp, smooth rendering
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetWidth = Math.round(this.logicalWidth * this.dpr);
    const targetHeight = Math.round(this.logicalHeight * this.dpr);

    if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
      this.canvas.width = targetWidth;
      this.canvas.height = targetHeight;
    }

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
  }

  screenToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * this.logicalWidth;
    const y = ((clientY - rect.top) / rect.height) * this.logicalHeight;
    return { x, y };
  }

  getScaleInfo() {
    return {
      logicalWidth: this.logicalWidth,
      logicalHeight: this.logicalHeight,
      displayWidth: this.displayWidth,
      displayHeight: this.displayHeight,
      scale: this.scale,
      dpr: this.dpr,
    };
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
