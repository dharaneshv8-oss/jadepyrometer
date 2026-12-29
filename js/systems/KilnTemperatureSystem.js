import { CONFIG } from "../config.js";

/**
 * Kiln Temperature System:
 * Tracks two kiln thermal zones with vertical temperature indicators.
 * Stable polarity bridges slow heating; correct filament matches cool kilns.
 * Overheating kilns drain the fragile core integrity.
 */
export class KilnTemperatureSystem {
  constructor() {
    this.time = 0;
    this.kilns = [
      { id: "left", label: "WEST KILN", x: 108, y: 405, temp: 0.35, rate: 1.0 },
      { id: "right", label: "EAST KILN", x: CONFIG.LOGICAL_WIDTH - 108, y: 405, temp: 0.42, rate: 1.1 },
    ];
  }

  reset() {
    this.kilns[0].temp = 0.35;
    this.kilns[1].temp = 0.42;
  }

  cool(amount = 0.22) {
    for (const kiln of this.kilns) {
      kiln.temp = Math.max(0.1, kiln.temp - amount);
    }
  }

  isOverheating() {
    return this.kilns.some((k) => k.temp >= 0.85);
  }

  update(dt, { bridgeStable = true, pyrometer = null } = {}) {
    this.time += dt;
    const baseRise = bridgeStable ? 0.025 : 0.095;
    let overheatCount = 0;

    for (const kiln of this.kilns) {
      kiln.temp = Math.min(1, kiln.temp + baseRise * kiln.rate * dt);
      if (kiln.temp >= 0.85) {
        overheatCount += 1;
      }
    }

    if (pyrometer) {
      const avg = (this.kilns[0].temp + this.kilns[1].temp) / 2;
      pyrometer.temperature = avg;

      if (overheatCount > 0) {
        pyrometer.integrity = Math.max(0, pyrometer.integrity - 0.06 * overheatCount * dt);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const kiln of this.kilns) {
      this._drawGauge(ctx, kiln);
    }
    ctx.restore();
  }

  _drawGauge(ctx, kiln) {
    const w = 22;
    const h = 150;
    const x = kiln.x - w / 2;
    const y = kiln.y - h / 2;
    const overheating = kiln.temp >= 0.85;
    const warm = kiln.temp >= 0.7;

    const fillColor = overheating
      ? "#ff4d4d"
      : warm
        ? CONFIG.COLORS.EMBER
        : CONFIG.COLORS.JADE;

    // Housing
    ctx.fillStyle = "rgba(6, 18, 16, 0.82)";
    ctx.strokeStyle = overheating
      ? `rgba(255, 77, 77, ${0.6 + Math.sin(this.time * 12) * 0.4})`
      : CONFIG.COLORS.GOLD_DARK;
    ctx.lineWidth = overheating ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 8);
    ctx.fill();
    ctx.stroke();

    // Optimal zone marker
    ctx.strokeStyle = "rgba(90, 232, 186, 0.35)";
    ctx.lineWidth = 1;
    const safeY = y + h * (1 - 0.7);
    ctx.beginPath();
    ctx.moveTo(x - 4, safeY);
    ctx.lineTo(x + w + 4, safeY);
    ctx.stroke();

    // Mercury / thermal fill
    const fillH = Math.max(4, h * kiln.temp);
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.roundRect(x, y + h - fillH, w, fillH, 5);
    ctx.fill();

    // Labels
    ctx.textAlign = "center";
    ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = CONFIG.COLORS.TEXT;
    ctx.fillText(kiln.label, kiln.x, y - 14);

    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = fillColor;
    ctx.fillText(`${Math.round(kiln.temp * 100)}%`, kiln.x, y + h + 20);

    if (overheating) {
      ctx.font = '800 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = "#ff6b6b";
      ctx.fillText("OVERHEAT!", kiln.x, y + h + 34);
    }
  }
}
