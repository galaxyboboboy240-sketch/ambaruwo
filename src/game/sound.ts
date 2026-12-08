import { music } from './music';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private _muted = false;

  public get muted(): boolean {
    return this._muted;
  }

  public set muted(val: boolean) {
    this._muted = val;
    music.setMuted(val);
  }

  private ensureCtx(allowWhenMuted = false): AudioContext | null {
    if (this._muted && !allowWhenMuted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        music.bindContext(this.ctx);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): boolean {
    const ctx = this.ensureCtx(true);
    return ctx?.state === 'running';
  }

  public isRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqEnd),
      now + duration,
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(260, 520, 0.14, 'triangle', 0.1);
  }

  playSwap() {
    this.playTone(440, 660, 0.09, 'sine', 0.08);
  }

  playSwitchOn() {
    this.playTone(523.25, 783.99, 0.14, 'triangle', 0.11);
  }

  playSwitchOff() {
    this.playTone(440, 310, 0.12, 'triangle', 0.07);
  }

  playFall() {
    this.playTone(360, 110, 0.28, 'sine', 0.1);
  }

  playPortalEnter() {
    this.playTone(587.33, 880, 0.18, 'sine', 0.1);
  }

  playTeleport() {
    this.playTone(392, 1046.5, 0.16, 'sine', 0.11);
    this.playTone(784, 523.25, 0.14, 'triangle', 0.08, 0.06);
  }

  playCrumble() {
    this.playTone(220, 75, 0.2, 'sawtooth', 0.07);
    this.playTone(150, 55, 0.16, 'triangle', 0.06, 0.05);
  }

  playTick() {
    this.playTone(920, 840, 0.045, 'sine', 0.045);
  }

  playCheckpoint() {
    this.playTone(587.33, 587.33, 0.14, 'triangle', 0.1);
    this.playTone(880, 900, 0.22, 'sine', 0.11, 0.07);
  }

  playLevelClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.02, 0.24, 'triangle', 0.11, idx * 0.08);
    });
  }
}

export const sound = new SoundEngine();
