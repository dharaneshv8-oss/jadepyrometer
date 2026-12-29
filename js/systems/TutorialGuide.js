import { CONFIG } from "../config.js";

/**
 * Interactive step-by-step Level 1 Tutorial Guide:
 * 1. Select a filament node
 * 2. Match a filament color
 * 3. Pair opposite polarities
 * 4. Stabilize the kiln
 */
export class TutorialGuide {
  constructor() {
    this.stepIndex = 0;
    this.completed = false;
    this.skipped = false;
    this.sawPolarityFlip = false;
    this.fadeTimer = 0;
    this.time = 0;

    this.steps = [
      {
        title: "Step 1 · Select a Filament Node",
        body: "Click or press and hold any colored node on the LEFT side.",
      },
      {
        title: "Step 2 · Match Filament Colors",
        body: "Drag or click the matching color node on the RIGHT side.",
      },
      {
        title: "Step 3 · Pair Opposite Polarities",
        body: "Press Q / E (or click a +/− block) so both ends hold opposite polarity.",
      },
      {
        title: "Step 4 · Stabilize the Kiln",
        body: "Keep the bridge stable and match filaments to cool both kilns.",
      },
    ];

    this.skipBounds = { x: 24, y: CONFIG.LOGICAL_HEIGHT - 46, w: 72, h: 24 };
  }

  reset() {
    this.stepIndex = 0;
    this.completed = false;
    this.skipped = false;
    this.sawPolarityFlip = false;
    this.fadeTimer = 0;
  }

  notifyPolarityFlip() {
    this.sawPolarityFlip = true;
  }

  update(dt, { input, matcher, polarity }) {
    if (this.skipped) return;
    this.time += dt;

    if (this.completed) {
      this.fadeTimer = Math.max(0, this.fadeTimer - dt);
      return;
    }

    // Allow clicking Skip button
    if (input?.pointer?.justPressed) {
      const { x, y } = input.pointer;
      const b = this.skipBounds;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.skipped = true;
        return;
      }
    }

    // Advance steps based on actual player actions
    if (this.stepIndex === 0 && matcher?.selectedLeft) {
      this.stepIndex = 1;
    } else if (this.stepIndex === 1 && matcher?.connections?.length > 0) {
      this.stepIndex = 2;
    } else if (this.stepIndex === 2 && this.sawPolarityFlip && polarity?.isStable()) {
      this.stepIndex = 3;
    } else if (
      this.stepIndex === 3 &&
      matcher?.connections?.length >= 2 &&
      polarity?.isStable()
    ) {
      this.completed = true;
      this.fadeTimer = 2.6;
    }
  }

  render(ctx) {
    if (this.skipped) return;
    if (this.completed && this.fadeTimer <= 0) return;

    const alpha = this.completed ? Math.min(1, this.fadeTimer / 0.8) : 1;
    const x = 24;
    const y = CONFIG.LOGICAL_HEIGHT - 120;
    const w = 310;
    const h = 68;

    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.fillStyle = "rgba(6, 20, 18, 0.88)";
    ctx.strokeStyle = this.completed ? CONFIG.COLORS.JADE_LIGHT : CONFIG.COLORS.GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    if (this.completed) {
      ctx.fillStyle = CONFIG.COLORS.JADE_LIGHT;
      ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
      ctx.fillText("TUTORIAL COMPLETE!", x + 14, y + 26);
      ctx.fillStyle = CONFIG.COLORS.MUTED;
      ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillText("You're ready to master the Imperial Terrace.", x + 14, y + 46);
    } else {
      const step = this.steps[this.stepIndex];
      ctx.fillStyle = CONFIG.COLORS.GOLD_BRIGHT;
      ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`${step.title}  (${this.stepIndex + 1}/${this.steps.length})`, x + 14, y + 24);

      ctx.fillStyle = CONFIG.COLORS.TEXT;
      ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(step.body, x + 14, y + 45);

      // Skip pill button
      const b = this.skipBounds;
      ctx.fillStyle = "rgba(13, 38, 33, 0.85)";
      ctx.strokeStyle = "rgba(138, 184, 168, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = CONFIG.COLORS.MUTED;
      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText("SKIP", b.x + b.w / 2, b.y + 15);
    }

    ctx.restore();
  }
}
