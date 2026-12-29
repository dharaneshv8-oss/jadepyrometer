import { CONFIG } from "../config.js";

/**
 * Level 1: Outer Terrace
 * Single-screen Imperial Terrace Garden intro level with two pyrometer nodes,
 * simple kiln thermal zones, and clear on-screen visual instructions.
 */
export const Level1 = {
  id: 1,
  name: "Outer Terrace",
  subtitle: "Match filament colors & keep the polarity bridge opposite",
  initialTemps: [0.3, 0.36],
  kilnRates: [0.65, 0.72],
  coolAmount: 0.25,
  matchIntegrityGain: 0.08,
  mismatchIntegrityLoss: 0.08,
  targetMatches: 4,
  counterweightsEnabled: false,

  apply(kilns) {
    if (!kilns || !kilns.kilns) return;
    kilns.kilns.forEach((kiln, i) => {
      kiln.temp = this.initialTemps[i] ?? 0.32;
      kiln.rate = this.kilnRates[i] ?? 1.0;
    });
  },

  renderOverlay(ctx) {
    const cx = CONFIG.LOGICAL_WIDTH / 2;
    ctx.save();

    // Compact level header pill
    ctx.fillStyle = "rgba(6, 18, 16, 0.72)";
    ctx.strokeStyle = "rgba(231, 184, 90, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 190, 56, 380, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.COLORS.GOLD_BRIGHT;
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`LEVEL 0${this.id} · ${this.name.toUpperCase()}`, cx, 74);

    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(this.subtitle, cx, 91);

    // Three clear bottom-corner visual instruction tags
    const tips = [
      { x: 280, y: 185, text: "1. MATCH FILAMENTS (DRAG / CLICK)" },
      { x: CONFIG.LOGICAL_WIDTH - 280, y: 185, text: "2. COOL KILNS WITH MATCHES" },
      { x: cx, y: CONFIG.LOGICAL_HEIGHT - 48, text: "3. PRESS Q / E FOR OPPOSITE POLARITY BRIDGE" },
    ];

    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    for (const tip of tips) {
      ctx.fillStyle = "rgba(90, 232, 186, 0.85)";
      ctx.fillText(tip.text, tip.x, tip.y);
    }

    ctx.restore();
  },
};
