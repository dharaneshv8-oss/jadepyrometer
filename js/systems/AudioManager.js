/**
 * Procedural Web Audio API manager (zero external asset dependencies).
 * Provides button chimes, filament match/mismatch SFX, polarity clicks,
 * victory arpeggio, overheat gong, and mute control.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playButton() {
    this._tone(587.33, 0.12, "triangle", 0.06);
  }

  playToggle() {
    this._tone(392, 0.08, "triangle", 0.055);
  }

  playMatch() {
    this._tone(523.25, 0.16, "sine", 0.07, 0);
    this._tone(659.25, 0.18, "sine", 0.07, 0.06);
    this._tone(783.99, 0.24, "sine", 0.07, 0.12);
  }

  playMismatch() {
    this._tone(185, 0.22, "sawtooth", 0.05, 0);
    this._tone(146.83, 0.26, "sawtooth", 0.045, 0.07);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.28, "triangle", 0.075, i * 0.09));
  }

  playGameOver() {
    this._tone(261.63, 0.35, "sawtooth", 0.05, 0);
    this._tone(196, 0.45, "sawtooth", 0.05, 0.14);
  }
}
