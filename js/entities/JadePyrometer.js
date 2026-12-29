import { Entity } from "./Entity.js";
import { CONFIG } from "../config.js";

/**
 * Visually rich Jade-Tablet Pyrometer assembly featuring:
 * - Carved jade tablet chassis with gold corner brackets
 * - Two glowing terminal nodes connected by live harmonic filaments
 * - Opposite polarity blocks (Yang + / Yin -)
 * - Central fragile crystalline core with integrity arc indicator
 */
export class JadePyrometer extends Entity {
  constructor({
    x = CONFIG.LOGICAL_WIDTH / 2,
    y = CONFIG.LOGICAL_HEIGHT / 2 - 10,
    width = 360,
    height = 170,
  } = {}) {
    super({ x, y, width, height });
    this.time = 0;
    this.integrity = 1; // 1 = stable, 0 = shattered
    this.temperature = 0.45; // 0..1 normalized heat level
    this.polarityBalance = 0; // -1 (Yin) to +1 (Yang)

    // Relative node offsets from center
    this.leftNode = { x: -120, y: 0, polarity: "+" };
    this.rightNode = { x: 120, y: 0, polarity: "−" };
  }

  update(dt) {
    super.update(dt);
    this.time += dt;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    this._drawAmbientHalo(ctx);
    this._drawTabletBody(ctx);
    this._drawPolarityBlocks(ctx);
    this._drawFilaments(ctx);
    this._drawNode(ctx, this.leftNode, "#ff9a3c", "#ffe08a", 0);
    this._drawNode(ctx, this.rightNode, "#2fd19f", "#8cf5d5", Math.PI);
    this._drawFragileCore(ctx);

    ctx.restore();
  }

  _drawAmbientHalo(ctx) {
    const pulse = 0.18 + Math.sin(this.time * 2.2) * 0.04;
    const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, 240);
    grad.addColorStop(0, `rgba(47, 209, 159, ${pulse})`);
    grad.addColorStop(0.55, `rgba(255, 154, 60, ${pulse * 0.45})`);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 240, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawTabletBody(ctx) {
    const hw = this.width / 2;
    const hh = this.height / 2;
    const r = 18;

    // Drop shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    this._roundRect(ctx, -hw + 6, -hh + 10, this.width, this.height, r);
    ctx.fill();

    // Outer carved jade slab
    const slabGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
    slabGrad.addColorStop(0, "#14594a");
    slabGrad.addColorStop(0.45, "#0d3930");
    slabGrad.addColorStop(1, "#07201b");
    ctx.fillStyle = slabGrad;
    this._roundRect(ctx, -hw, -hh, this.width, this.height, r);
    ctx.fill();

    // Gold border trim
    ctx.strokeStyle = CONFIG.COLORS.GOLD;
    ctx.lineWidth = 2.5;
    this._roundRect(ctx, -hw, -hh, this.width, this.height, r);
    ctx.stroke();

    // Recessed inner channel
    ctx.fillStyle = "rgba(4, 15, 13, 0.72)";
    this._roundRect(ctx, -hw + 16, -hh + 16, this.width - 32, this.height - 32, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(90, 232, 186, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gold corner brackets
    const brackets = [
      [-hw + 8, -hh + 8, 1, 1],
      [hw - 8, -hh + 8, -1, 1],
      [-hw + 8, hh - 8, 1, -1],
      [hw - 8, hh - 8, -1, -1],
    ];
    ctx.strokeStyle = CONFIG.COLORS.GOLD_BRIGHT;
    ctx.lineWidth = 2.5;
    for (const [bx, by, sx, sy] of brackets) {
      ctx.beginPath();
      ctx.moveTo(bx, by + 16 * sy);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + 16 * sx, by);
      ctx.stroke();
    }
  }

  _drawPolarityBlocks(ctx) {
    const bob = Math.sin(this.time * 2.4) * 4;

    // Left: Yang (+) block (warm amber-gold)
    this._drawPolarityBlock(ctx, -this.width / 2 - 42, -bob, {
      fill: "#4a2912",
      glow: "rgba(255, 154, 60, 0.45)",
      stroke: "#ffb55c",
      symbol: "+",
    });

    // Right: Yin (−) block (cool jade-cyan)
    this._drawPolarityBlock(ctx, this.width / 2 + 42, bob, {
      fill: "#0c3c36",
      glow: "rgba(47, 209, 159, 0.45)",
      stroke: "#5ae8ba",
      symbol: "−",
    });
  }

  _drawPolarityBlock(ctx, x, y, style) {
    ctx.save();
    ctx.translate(x, y);

    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
    halo.addColorStop(0, style.glow);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = style.fill;
    this._roundRect(ctx, -20, -28, 40, 56, 8);
    ctx.fill();
    ctx.strokeStyle = style.stroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = style.stroke;
    ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(style.symbol, 0, 1);

    ctx.restore();
  }

  _drawFilaments(ctx) {
    const t = this.time;
    const filaments = [
      { amp: -26, color: "#ff9a3c", width: 2.5, speed: 3.4 },
      { amp: 0, color: "#ffe08a", width: 3.2, speed: 5.0 },
      { amp: 26, color: "#5ae8ba", width: 2.5, speed: 3.8 },
    ];

    ctx.save();
    for (const f of filaments) {
      ctx.strokeStyle = f.color;
      ctx.lineWidth = f.width;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(this.leftNode.x, this.leftNode.y);

      const wave = Math.sin(t * f.speed) * 6;
      ctx.bezierCurveTo(
        -52,
        f.amp + wave,
        52,
        f.amp - wave,
        this.rightNode.x,
        this.rightNode.y
      );
      ctx.stroke();
    }

    // Traveling energy spark along central filament
    const u = (t * 0.55) % 1;
    const sx = this.leftNode.x + (this.rightNode.x - this.leftNode.x) * u;
    const sy = Math.sin(u * Math.PI * 2 + t * 5) * 4;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff4cf";
    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawNode(ctx, node, color, coreColor, phase) {
    const pulse = 1 + Math.sin(this.time * 3.1 + phase) * 0.08;
    ctx.save();
    ctx.translate(node.x, node.y);

    // Outer pulsing ring
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Terminal body
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#0a2420";
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CONFIG.COLORS.GOLD;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Glowing core dot
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    // Polarity glyph
    ctx.fillStyle = "#06100e";
    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node.polarity, 0, 0.5);

    ctx.restore();
  }

  _drawFragileCore(ctx) {
    const pulse = 1 + Math.sin(this.time * 4.2) * 0.07;
    const riskColor =
      this.integrity > 0.6
        ? CONFIG.COLORS.JADE_LIGHT
        : this.integrity > 0.3
          ? CONFIG.COLORS.EMBER
          : "#ff4d4d";

    ctx.save();

    // Containment integrity ring
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = riskColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      36,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * this.integrity
    );
    ctx.stroke();

    // Crystalline diamond core
    ctx.scale(pulse, pulse);
    ctx.fillStyle = riskColor;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 20);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();

    // Inner bright facet
    ctx.fillStyle = "#fff8dc";
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Label below core
    ctx.fillStyle = CONFIG.COLORS.MUTED;
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("FRAGILE CORE", 0, 56);
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
