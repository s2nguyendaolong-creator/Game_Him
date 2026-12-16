/**
 * Hệ thống âm thanh hiệu ứng nhẹ (Web Audio API) — không phụ thuộc file MP3 ngoài,
 * chạy mượt trên cả iOS Safari & Android Chrome sau tương tác chạm đầu tiên.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem('himxi_muted_v1') === '1';
    } catch {
      this.muted = false;
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem('himxi_muted_v1', this.muted ? '1' : '0');
    } catch {
      // ignore
    }
    if (!this.muted) this.playPop();
    return this.muted;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop() {
    this.playTone(540, 0.08, 'sine', 0.07);
    this.playTone(720, 0.07, 'sine', 0.05, 0.04);
  }

  playCoin() {
    this.playTone(987.77, 0.09, 'triangle', 0.08, 0);
    this.playTone(1318.51, 0.22, 'triangle', 0.09, 0.08);
  }

  playPerfect() {
    this.playTone(523.25, 0.1, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.12, 'triangle', 0.09, 0.16);
    this.playTone(1046.5, 0.28, 'triangle', 0.1, 0.24);
  }

  playWater() {
    this.playTone(420, 0.08, 'sine', 0.06, 0);
    this.playTone(620, 0.1, 'sine', 0.07, 0.07);
    this.playTone(840, 0.12, 'sine', 0.05, 0.15);
  }

  playHeart() {
    this.playTone(660, 0.1, 'sine', 0.07, 0);
    this.playTone(880, 0.18, 'sine', 0.08, 0.09);
  }

  playAlert() {
    this.playTone(300, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(230, 0.2, 'sawtooth', 0.05, 0.12);
  }
}

export const sound = new SoundEngine();
