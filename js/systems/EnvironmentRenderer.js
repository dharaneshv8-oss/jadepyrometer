import { CONFIG } from "../config.js";

export class EnvironmentRenderer {
  constructor(width = CONFIG.LOGICAL_WIDTH, height = CONFIG.LOGICAL_HEIGHT) {
    this.w = width;
    this.h = height;

    // Deterministic floating ember / lantern-dust motes
    this.motes = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      size: 1.5 + (i % 3) * 0.9,
      speed: 0.008 + (i % 5) * 0.003,
      phase: i * 1.17,
      isGold: i % 2 === 0,
    }));

    // Terrace stone platforms (logical coords)
    this.platforms = [
      { x: 0, y: 604, w: 1280, h: 116, main: true },
      { x: 110, y: 500, w: 230, h: 26 },
      { x: 940, y: 500, w: 230, h: 26 },
      { x: 470, y: 446, w: 340, h: 24 },
    ];
  }

  render(ctx, time) {
    this._drawSky(ctx, time);
    this._drawMoon(ctx);
    this._drawMountains(ctx);
    this._drawDistantPagoda(ctx);
    this._drawMist(ctx, time, 430, 0.14, 1);
    this._drawJadePillars(ctx);
    this._drawBalustrade(ctx, 562);
    this._drawMist(ctx, time, 540, 0.1, -0.7);
    this._drawStonePlatforms(ctx);
    this._drawKiln(ctx, 185, 604, time, 0);
    this._drawKiln(ctx, 1095, 604, time, 1.8);
    this._drawHangingLantern(ctx, 290, 128, time, 0.2);
    this._drawHangingLantern(ctx, 990, 128, time, 1.4);
    this._drawHangingLantern(ctx, 640, 88, time, 2.5);
    this._drawMotes(ctx, time);
  }

  _drawSky(ctx, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.h);
    grad.addColorStop(0, "#051116");
    grad.addColorStop(0.38, "#0c2b2c");
    grad.addColorStop(0.72, "#1c4a42");
    grad.addColorStop(0.92, "#4c5a3e");
    grad.addColorStop(1, "#2a2b22");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.w, this.h);

    // Subtle horizon golden glow
    const glow = ctx.createRadialGradient(
      this.w * 0.5,
      this.h * 0.72,
      40,
      this.w * 0.5,
      this.h * 0.72,
      560
    );
    const pulse = 0.16 + Math.sin(time * 0.7) * 0.02;
    glow.addColorStop(0, `rgba(231, 184, 90, ${pulse})`);
    glow.addColorStop(1, "rgba(231, 184, 90, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  _drawMoon(ctx) {
    const mx = 1020;
    const my = 148;

    const halo = ctx.createRadialGradient(mx, my, 20, mx, my, 150);
    halo.addColorStop(0, "rgba(255, 234, 178, 0.35)");
    halo.addColorStop(0.45, "rgba(90, 232, 186, 0.1)");
    halo.addColorStop(1, "rgba(90, 232, 186, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff1c6";
    ctx.beginPath();
    ctx.arc(mx, my, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawMountains(ctx) {
    // Far ridge
    ctx.fillStyle = "#0b2425";
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(140, 340);
    ctx.lineTo(290, 410);
    ctx.lineTo(480, 290);
    ctx.lineTo(660, 390);
    ctx.lineTo(860, 275);
    ctx.lineTo(1080, 385);
    ctx.lineTo(1280, 310);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Near ridge
    ctx.fillStyle = "#0f322f";
    ctx.beginPath();
    ctx.moveTo(0, 540);
    ctx.lineTo(190, 415);
    ctx.lineTo(390, 470);
    ctx.lineTo(590, 380);
    ctx.lineTo(790, 465);
    ctx.lineTo(980, 370);
    ctx.lineTo(1180, 445);
    ctx.lineTo(1280, 410);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
  }

  _drawDistantPagoda(ctx) {
    const cx = this.w / 2;
    ctx.save();
    ctx.fillStyle = "#0a2220";
    ctx.strokeStyle = "rgba(231, 184, 90, 0.25)";
    ctx.lineWidth = 1.5;

    const tiers = [
      { y: 310, w: 120, h: 42 },
      { y: 268, w: 94, h: 36 },
      { y: 230, w: 70, h: 32 },
    ];

    for (const t of tiers) {
      // Body
      ctx.fillRect(cx - t.w * 0.36, t.y, t.w * 0.72, t.h);
      // Curved eaves roof
      ctx.beginPath();
      ctx.moveTo(cx - t.w * 0.65, t.y + 4);
      ctx.quadraticCurveTo(cx, t.y - 20, cx + t.w * 0.65, t.y + 4);
      ctx.lineTo(cx + t.w * 0.48, t.y + 10);
      ctx.quadraticCurveTo(cx, t.y - 6, cx - t.w * 0.48, t.y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Golden spire
    ctx.fillStyle = CONFIG.COLORS.GOLD;
    ctx.fillRect(cx - 2, 198, 4, 30);
    ctx.beginPath();
    ctx.arc(cx, 196, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawMist(ctx, time, yBase, alpha, dir) {
    const shift = Math.sin(time * 0.22 * dir) * 40;
    const grad = ctx.createLinearGradient(0, yBase - 50, 0, yBase + 70);
    grad.addColorStop(0, "rgba(155, 224, 200, 0)");
    grad.addColorStop(0.5, `rgba(155, 224, 200, ${alpha})`);
    grad.addColorStop(1, "rgba(155, 224, 200, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(shift - 60, yBase - 50, this.w + 120, 120);
  }

  _drawJadePillars(ctx) {
    const xs = [68, 356, 924, 1212];
    for (const x of xs) {
      const w = 34;
      const top = 110;
      const h = 494;

      const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      grad.addColorStop(0, CONFIG.COLORS.JADE_DARK);
      grad.addColorStop(0.35, CONFIG.COLORS.JADE_MID);
      grad.addColorStop(0.7, "#11473b");
      grad.addColorStop(1, "#07211c");
      ctx.fillStyle = grad;
      ctx.fillRect(x - w / 2, top, w, h);

      // Gold decorative bands
      ctx.fillStyle = CONFIG.COLORS.GOLD;
      ctx.fillRect(x - w / 2 - 4, top, w + 8, 12);
      ctx.fillRect(x - w / 2 - 2, top + 28, w + 4, 4);
      ctx.fillRect(x - w / 2 - 6, top + h - 18, w + 12, 18);
    }

    // Top imperial beam
    ctx.fillStyle = CONFIG.COLORS.JADE_DARK;
    ctx.fillRect(0, 74, this.w, 36);
    ctx.fillStyle = CONFIG.COLORS.GOLD;
    ctx.fillRect(0, 108, this.w, 4);
    ctx.fillStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.fillRect(0, 74, this.w, 4);
  }

  _drawBalustrade(ctx, y) {
    ctx.save();
    ctx.fillStyle = CONFIG.COLORS.JADE_DARK;
    ctx.fillRect(0, y, this.w, 10);
    ctx.fillStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.fillRect(0, y, this.w, 2);

    for (let x = 24; x < this.w; x += 64) {
      ctx.fillStyle = CONFIG.COLORS.JADE_MID;
      ctx.fillRect(x, y + 10, 10, 32);
      ctx.strokeStyle = "rgba(47, 209, 159, 0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 22, y + 16, 26, 20);
    }
    ctx.restore();
  }

  _drawStonePlatforms(ctx) {
    for (const p of this.platforms) {
      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(p.x + 4, p.y + 6, p.w, p.h);

      // Stone body
      ctx.fillStyle = CONFIG.COLORS.STONE_FACE;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top slab highlight
      ctx.fillStyle = CONFIG.COLORS.STONE_TOP;
      ctx.fillRect(p.x, p.y, p.w, 8);

      // Jade inlay trim
      ctx.fillStyle = CONFIG.COLORS.JADE;
      ctx.fillRect(p.x + 6, p.y + 8, p.w - 12, 3);

      // Gold corner caps on elevated platforms
      if (!p.main) {
        ctx.fillStyle = CONFIG.COLORS.GOLD;
        ctx.fillRect(p.x, p.y, 12, 8);
        ctx.fillRect(p.x + p.w - 12, p.y, 12, 8);
      }

      // Mortar lines
      ctx.strokeStyle = CONFIG.COLORS.STONE_DARK;
      ctx.lineWidth = 1.5;
      const step = p.main ? 80 : 58;
      for (let bx = p.x + step; bx < p.x + p.w; bx += step) {
        ctx.beginPath();
        ctx.moveTo(bx, p.y + 11);
        ctx.lineTo(bx, p.y + p.h);
        ctx.stroke();
      }
    }
  }

  _drawKiln(ctx, cx, groundY, time, phase) {
    const pulse = 0.85 + Math.sin(time * 3.2 + phase) * 0.15;

    ctx.save();
    ctx.translate(cx, groundY);

    // Warm ember glow behind kiln
    const glow = ctx.createRadialGradient(0, -48, 8, 0, -48, 110);
    glow.addColorStop(0, `rgba(255, 154, 60, ${0.38 * pulse})`);
    glow.addColorStop(1, "rgba(255, 154, 60, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -48, 110, 0, Math.PI * 2);
    ctx.fill();

    // Base plinth
    ctx.fillStyle = CONFIG.COLORS.STONE_DARK;
    ctx.fillRect(-52, -16, 104, 16);
    ctx.fillStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.fillRect(-48, -18, 96, 4);

    // Jade dome body
    const bodyGrad = ctx.createLinearGradient(-44, -82, 44, -18);
    bodyGrad.addColorStop(0, CONFIG.COLORS.JADE_MID);
    bodyGrad.addColorStop(0.5, CONFIG.COLORS.JADE_DARK);
    bodyGrad.addColorStop(1, "#07201b");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-44, -18);
    ctx.lineTo(-36, -74);
    ctx.quadraticCurveTo(0, -106, 36, -74);
    ctx.lineTo(44, -18);
    ctx.closePath();
    ctx.fill();

    // Chimney
    ctx.fillStyle = CONFIG.COLORS.JADE_DARK;
    ctx.fillRect(-14, -116, 28, 30);
    ctx.fillStyle = CONFIG.COLORS.GOLD;
    ctx.fillRect(-18, -118, 36, 5);
    ctx.fillRect(-40, -76, 80, 4);

    // Arched firebox
    ctx.fillStyle = CONFIG.COLORS.EMBER;
    ctx.beginPath();
    ctx.arc(0, -34, 18 * pulse, Math.PI, 0);
    ctx.lineTo(18 * pulse, -18);
    ctx.lineTo(-18 * pulse, -18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = CONFIG.COLORS.EMBER_CORE;
    ctx.beginPath();
    ctx.arc(0, -28, 9 * pulse, Math.PI, 0);
    ctx.lineTo(9 * pulse, -18);
    ctx.lineTo(-9 * pulse, -18);
    ctx.closePath();
    ctx.fill();

    // Mystical floating jade pressure ring
    const ringY = -132 - Math.sin(time * 2 + phase) * 5;
    ctx.strokeStyle = CONFIG.COLORS.JADE_LIGHT;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, ringY, 22, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  _drawHangingLantern(ctx, x, y, time, phase) {
    const sway = Math.sin(time * 1.4 + phase) * 0.08;
    ctx.save();
    ctx.translate(x, y - 20);
    ctx.rotate(sway);

    // Cord
    ctx.strokeStyle = CONFIG.COLORS.GOLD_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.stroke();

    // Glow
    const glow = ctx.createRadialGradient(0, 44, 4, 0, 44, 58);
    glow.addColorStop(0, "rgba(255, 190, 92, 0.35)");
    glow.addColorStop(1, "rgba(255, 190, 92, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 44, 58, 0, Math.PI * 2);
    ctx.fill();

    // Lantern body
    ctx.fillStyle = CONFIG.COLORS.LANTERN;
    ctx.beginPath();
    ctx.ellipse(0, 44, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gold caps & tassel
    ctx.fillStyle = CONFIG.COLORS.GOLD;
    ctx.fillRect(-10, 21, 20, 5);
    ctx.fillRect(-9, 63, 18, 5);
    ctx.fillRect(-1.5, 68, 3, 18);

    ctx.restore();
  }

  _drawMotes(ctx, time) {
    ctx.save();
    for (const m of this.motes) {
      const y = ((m.y - time * m.speed) % 1 + 1) % 1;
      const x = m.x + Math.sin(time * 0.9 + m.phase) * 0.012;
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2.2 + m.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = m.isGold ? CONFIG.COLORS.GOLD_BRIGHT : CONFIG.COLORS.JADE_LIGHT;
      ctx.beginPath();
      ctx.arc(x * this.w, y * this.h, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
