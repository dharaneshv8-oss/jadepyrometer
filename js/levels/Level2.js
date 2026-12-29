import { CONFIG } from "../config.js";

/**
 * Level 2: Jade Foundry
 * Advanced Imperial Terrace Garden with additional kiln zone,
 * complex stepped stone platforms, and auxiliary pyrometer relay nodes.
 */
export const Level2 = {
  id: 2,
  name: "Jade Foundry",
  subtitle: "Three active kilns & stepped jade platforms — stay vigilant",
  initialTemps: [0.38, 0.44, 0.34],
  kilnRates: [0.95, 1.05, 0.9],
  coolAmount: 0.2,
  matchIntegrityGain: 0.05,
  mismatchIntegrityLoss: 0.12,
  targetMatches: 4,
  counterweightsEnabled: true,

  apply(kilns) {
    if (!kilns) return;
    kilns.kilns = [
      { id: "left", label: "WEST KILN", x: 108, y: 405, temp: this.initialTemps[0], rate: this.kilnRates[0] },
      { id: "center", label: "CORE KILN", x: CONFIG.LOGICAL_WIDTH / 2, y: 205, temp: this.initialTemps[2], rate: this.kilnRates[2] },
      { id: "right", label: "EAST KILN", x: CONFIG.LOGICAL_WIDTH - 108, y: 405, temp: this.initialTemps[1], rate: this.kilnRates[1] },
    ];
  },

  renderOverlay(ctx) {
    const cx = CONFIG.LOGICAL_WIDTH / 2;
    ctx.save();

    // Complex stepped stone accent ledges flanking the foundry
    const ledges = [
      { x: 195, y: 315, w: 120, h: 16 },
      { x: CONFIG.LOGICAL_WIDTH - 315, y: 315, w: 120, h: 16 },
      { x: cx - 190, y: 486, w: 380, h: 14 },
    ];
    for (const l of ledges) {
      ctx.fillStyle = "rgba(56, 71, 68, 0.85)";
      ctx.fillRect(l.x, l.y, l.w, l.h);
      ctx.fillStyle = CONFIG.COLORS.GOLD;
      ctx.fillRect(l.x, l.y, l.w, 3);
      ctx.fillStyle = CONFIG.COLORS.JADE;
      ctx.fillRect(l.x + 12, l.y + l.h - 3, l.w - 24, 3);
    }

    // Auxiliary pyrometer relay nodes
    const relays = [
      { x: 255, y: 315 },
      { x: CONFIG.LOGICAL_WIDTH - 255, y: 315 },
    ];
    for (const r of relays) {
      ctx.fillStyle = "#0b2e28";
      ctx.strokeStyle = CONFIG.COLORS.GOLD_BRIGHT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y - 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = CONFIG.COLORS.EMBER;
      ctx.beginPath();
      ctx.arc(r.x, r.y - 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compact level header pill
    ctx.fillStyle = "rgba(6, 18, 16, 0.78)";
    ctx.strokeStyle = "rgba(255, 154, 60, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 205, 56, 410, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.COLORS.GOLD_BRIGHT;
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`LEVEL 0${this.id} · ${this.name.toUpperCase()}`, cx, 74);

    ctx.fillStyle = CONFIG.COLORS.EMBER;
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(this.subtitle, cx, 91);

    ctx.restore();
  },
};
