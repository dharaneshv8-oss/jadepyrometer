/**
 * Lightweight 2D particle & transition effect system.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.transitionAlpha = 0;
  }

  triggerTransition() {
    this.transitionAlpha = 0.85;
  }

  burst(x, y, color = "#5ae8ba", count = 16, speed = 130) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: 2.5 + Math.random() * 3,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  update(dt) {
    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 1.8);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 40 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx, width = 1280, height = 720) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.transitionAlpha > 0) {
      ctx.globalAlpha = this.transitionAlpha;
      ctx.fillStyle = "#061411";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}
