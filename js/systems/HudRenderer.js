import { CONFIG } from "../config.js";

/**
 * Professional Imperial Terrace Game HUD rendered across the top bar:
 * - Current Level
 * - Fragile Core Health Status
 * - Average Kiln Temperature Level
 * - Node / Filament Connections Progress
 * - Bridge Stability Count
 * - Objective / Score Progress
 */
export class HudRenderer {
  render(ctx, { level, pyrometer, kilns, matcher, polarity }) {
    const w = CONFIG.LOGICAL_WIDTH;
    const barH = 44;

    ctx.save();

    // Sleek dark jade top bar with gold lower border
    ctx.fillStyle = "rgba(5, 16, 14, 0.86)";
    ctx.fillRect(0, 0, w, barH);
    ctx.fillStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.fillRect(0, barH - 2, w, 2);

    const avgTemp =
      kilns.kilns.reduce((sum, k) => sum + k.temp, 0) / Math.max(1, kilns.kilns.length);
    const overheating = kilns.isOverheating();
    const corePct = Math.round(pyrometer.integrity * 100);
    const tempPct = Math.round(avgTemp * 100);
    const stableCount = polarity.getStableCount();
    const totalBridges = polarity.getTotalCount();
    const matched = matcher.connections.length;
    const totalMatches = level.targetMatches ?? 4;

    const coreColor =
      pyrometer.integrity > 0.6
        ? CONFIG.COLORS.JADE_LIGHT
        : pyrometer.integrity > 0.3
          ? CONFIG.COLORS.EMBER
          : "#ff4d4d";

    const tempColor = overheating
      ? "#ff4d4d"
      : avgTemp >= 0.7
        ? CONFIG.COLORS.EMBER
        : CONFIG.COLORS.JADE_LIGHT;

    const bridgeColor =
      stableCount === totalBridges ? CONFIG.COLORS.JADE_LIGHT : "#ff6b6b";

    // 1. Level badge
    this._drawStat(ctx, 24, "LEVEL", `0${level.id} · ${level.name.toUpperCase()}`, CONFIG.COLORS.GOLD_BRIGHT);

    // 2. Fragile Core Health bar
    this._drawBarStat(ctx, 290, "CORE HEALTH", pyrometer.integrity, `${corePct}%`, coreColor);

    // 3. Temperature Level bar
    this._drawBarStat(ctx, 515, "KILN TEMP", avgTemp, overheating ? `${tempPct}% !` : `${tempPct}%`, tempColor);

    // 4. Node Connections
    this._drawStat(ctx, 745, "CONNECTIONS", `${matched} / ${totalMatches}`, CONFIG.COLORS.TEXT);

    // 5. Bridge Stability
    this._drawStat(ctx, 910, "BRIDGES", `${stableCount} / ${totalBridges} STABLE`, bridgeColor);

    // 6. Objective / Score
    this._drawStat(ctx, 1110, "SCORE", `${matcher.score}`, CONFIG.COLORS.GOLD_BRIGHT);

    ctx.restore();
  }

  _drawStat(ctx, x, label, value, valueColor) {
    ctx.textAlign = "left";
    ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.fillText(label, x, 16);

    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = valueColor;
    ctx.fillText(value, x, 33);
  }

  _drawBarStat(ctx, x, label, ratio, text, color) {
    const bw = 110;
    const bh = 8;
    const clamped = Math.max(0, Math.min(1, ratio));

    ctx.textAlign = "left";
    ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.fillText(label, x, 16);

    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.beginPath();
    ctx.roundRect(x, 22, bw, bh, 4);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, 22, Math.max(3, bw * clamped), bh, 4);
    ctx.fill();

    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(text, x + bw + 8, 30);
  }
}
