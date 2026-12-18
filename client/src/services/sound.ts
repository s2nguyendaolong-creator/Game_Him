/**
 * Hệ thống âm thanh tổng hợp toàn diện (Web Audio API - 0KB tải ngoài):
 * - 4 bản nhạc nền (BGM) êm dịu theo từng khu vực: Home (Lo-fi Piano), Shop (Vui tươi), Farm (Đồng quê), Mini-game (Sôi động)
 * - 20+ hiệu ứng SFX riêng cho Hĩm & Xí, Tiệm chính, Nông trại Hay Day, 10 Mini-Game
 * - Tự động mở khóa âm thanh trên iOS Safari / Android Chrome sau cú chạm đầu tiên
 * - Tự động tạm dừng nhạc nền khi ẩn tab / khóa màn hình điện thoại
 */

export type BgmTheme = 'home' | 'shop' | 'farm' | 'minigame';

interface BgmTrack {
  stepMs: number;
  melody: number[]; // Hz (0 = nghỉ)
  bass: number[]; // Hz (0 = nghỉ)
  wave: OscillatorType;
  bassWave: OscillatorType;
  volume: number;
}

// Tần số nốt nhạc chuẩn
const N = {
  _: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
};

const BGM_TRACKS: Record<BgmTheme, BgmTrack> = {
  // Ở nhà: Lo-fi Music Box ấm áp kiểu Adorable Home (Cmaj7 -> Am7 -> Fmaj7 -> G6)
  home: {
    stepMs: 360,
    wave: 'sine',
    bassWave: 'triangle',
    volume: 0.042,
    melody: [
      N.E5, N._, N.G5, N.B5, N.G5, N._, N.E5, N._,
      N.C5, N._, N.E5, N.A5, N.G5, N._, N.E5, N._,
      N.A4, N._, N.C5, N.E5, N.F5, N._, N.E5, N.D5,
      N.D5, N._, N.G5, N.E5, N.D5, N._, N.B4, N._,
    ],
    bass: [
      N.C3, N._, N._, N._, N.G3, N._, N._, N._,
      N.A3, N._, N._, N._, N.E3, N._, N._, N._,
      N.F3, N._, N._, N._, N.C3, N._, N._, N._,
      N.G3, N._, N._, N._, N.D3, N._, N._, N._,
    ],
  },
  // Cửa hàng chính: Vui tươi, rộn ràng kiểu tiệm hoa / tạp hóa
  shop: {
    stepMs: 265,
    wave: 'triangle',
    bassWave: 'sine',
    volume: 0.04,
    melody: [
      N.C5, N.E5, N.G5, N._, N.A5, N.G5, N.E5, N._,
      N.F5, N.A5, N.G5, N.E5, N.D5, N._, N.G4, N._,
      N.C5, N.E5, N.G5, N.C6, N.B5, N.A5, N.G5, N._,
      N.A5, N.G5, N.F5, N.E5, N.D5, N.E5, N.C5, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
      N.F3, N._, N.C3, N._, N.G3, N._, N.D3, N._,
      N.C3, N._, N.G3, N._, N.E3, N._, N.B3, N._,
      N.F3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
    ],
  },
  // Nông trại Hay Day: Đồng quê nhẹ nhàng, thư giãn (hợp âm rải đàn hạc/guitar)
  farm: {
    stepMs: 310,
    wave: 'sine',
    bassWave: 'triangle',
    volume: 0.042,
    melody: [
      N.G4, N.B4, N.D5, N.G5, N.E5, N.D5, N.B4, N._,
      N.C5, N.E5, N.G5, N.E5, N.D5, N._, N.B4, N._,
      N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.D5, N._,
      N.D5, N.E5, N.G5, N.E5, N.D5, N.B4, N.G4, N._,
    ],
    bass: [
      N.G3, N._, N._, N.D3, N.G3, N._, N._, N._,
      N.C3, N._, N._, N.G3, N.G3, N._, N._, N._,
      N.A3, N._, N._, N.E3, N.D3, N._, N._, N._,
      N.G3, N._, N.D3, N._, N.G3, N._, N._, N._,
    ],
  },
  // Mini-game: Nhịp nhanh, sôi động, vui nhộn
  minigame: {
    stepMs: 205,
    wave: 'triangle',
    bassWave: 'triangle',
    volume: 0.038,
    melody: [
      N.E5, N._, N.G5, N.E5, N.A5, N._, N.G5, N._,
      N.F5, N.E5, N.D5, N.E5, N.G5, N._, N._, N._,
      N.C5, N.D5, N.E5, N.G5, N.A5, N.G5, N.E5, N.D5,
      N.E5, N._, N.G5, N.B5, N.C6, N._, N._, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.A3, N._, N.E3, N._,
      N.F3, N._, N.C3, N._, N.G3, N._, N.D3, N._,
      N.C3, N._, N.E3, N._, N.F3, N._, N.G3, N._,
      N.G3, N._, N.D3, N._, N.C3, N._, N.G3, N._,
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmMuted: boolean = false;
  private sfxMuted: boolean = false;
  private currentTheme: BgmTheme = 'home';
  private bgmTimer: number | null = null;
  private bgmStep: number = 0;
  private unlocked: boolean = false;
  private pageHidden: boolean = false;

  constructor() {
    if (typeof window === 'undefined') return;
    try {
      const legacyMuted = localStorage.getItem('himxi_muted_v1') === '1';
      const savedBgm = localStorage.getItem('himxi_bgm_muted_v1');
      const savedSfx = localStorage.getItem('himxi_sfx_muted_v1');
      this.bgmMuted = savedBgm !== null ? savedBgm === '1' : legacyMuted;
      this.sfxMuted = savedSfx !== null ? savedSfx === '1' : legacyMuted;
    } catch {
      this.bgmMuted = false;
      this.sfxMuted = false;
    }

    // Tự động mở khóa AudioContext ngay cú chạm đầu tiên (bắt buộc trên iOS Safari / Chrome Mobile)
    const unlock = () => {
      this.unlocked = true;
      const ctx = this.ensureCtx();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (!this.bgmMuted && !this.bgmTimer && !this.pageHidden) {
        this.startBgmLoop();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    // Tự động tạm dừng nhạc nền khi người dùng ẩn trình duyệt / tắt màn hình điện thoại
    document.addEventListener('visibilitychange', () => {
      this.pageHidden = document.hidden;
      if (document.hidden) {
        this.stopBgmLoop();
      } else if (this.unlocked && !this.bgmMuted) {
        this.startBgmLoop();
      }
    });
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      // Bộ lọc làm ấm tiếng BGM giống đàn piano điện / hộp nhạc
      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 1450;
      this.bgmFilter.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getSfxCtx(): AudioContext | null {
    if (this.sfxMuted) return null;
    return this.ensureCtx();
  }

  // ===== ĐIỀU KHIỂN BẬT/TẮT RIÊNG BGM & SFX =====

  isBgmMuted(): boolean {
    return this.bgmMuted;
  }

  isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  isMuted(): boolean {
    return this.bgmMuted && this.sfxMuted;
  }

  toggleBgmMute(): boolean {
    this.bgmMuted = !this.bgmMuted;
    try {
      localStorage.setItem('himxi_bgm_muted_v1', this.bgmMuted ? '1' : '0');
    } catch {
      // ignore
    }
    if (this.bgmMuted) {
      this.stopBgmLoop();
    } else {
      this.unlocked = true;
      this.ensureCtx();
      this.startBgmLoop();
    }
    return this.bgmMuted;
  }

  toggleSfxMute(): boolean {
    this.sfxMuted = !this.sfxMuted;
    try {
      localStorage.setItem('himxi_sfx_muted_v1', this.sfxMuted ? '1' : '0');
    } catch {
      // ignore
    }
    if (!this.sfxMuted) this.playPop();
    return this.sfxMuted;
  }

  toggleMute(): boolean {
    const nextMuted = !(this.bgmMuted && this.sfxMuted);
    this.bgmMuted = nextMuted;
    this.sfxMuted = nextMuted;
    try {
      localStorage.setItem('himxi_bgm_muted_v1', nextMuted ? '1' : '0');
      localStorage.setItem('himxi_sfx_muted_v1', nextMuted ? '1' : '0');
    } catch {
      // ignore
    }
    if (nextMuted) {
      this.stopBgmLoop();
    } else {
      this.unlocked = true;
      this.startBgmLoop();
      this.playPop();
    }
    return nextMuted;
  }

  // ===== NHẠC NỀN (BGM) TỰ ĐỘNG THEO CẢNH =====

  setBgmTheme(theme: BgmTheme) {
    if (this.currentTheme === theme) {
      if (this.unlocked && !this.bgmMuted && !this.bgmTimer && !this.pageHidden) {
        this.startBgmLoop();
      }
      return;
    }
    this.currentTheme = theme;
    this.bgmStep = 0;
    if (this.bgmTimer) {
      this.stopBgmLoop();
      if (!this.bgmMuted && !this.pageHidden) {
        this.startBgmLoop();
      }
    }
  }

  private stopBgmLoop() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmLoop() {
    this.stopBgmLoop();
    if (this.bgmMuted || this.pageHidden) return;
    const track = BGM_TRACKS[this.currentTheme];
    this.playBgmNote(track);
    this.bgmTimer = window.setInterval(() => {
      if (this.bgmMuted || this.pageHidden) {
        this.stopBgmLoop();
        return;
      }
      const activeTrack = BGM_TRACKS[this.currentTheme];
      this.playBgmNote(activeTrack);
    }, track.stepMs);
  }

  private playBgmNote(track: BgmTrack) {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.bgmFilter) return;

    const idx = this.bgmStep % track.melody.length;
    this.bgmStep = (this.bgmStep + 1) % track.melody.length;

    const melFreq = track.melody[idx];
    const bassFreq = track.bass[idx];
    const now = ctx.currentTime;
    const durSec = (track.stepMs / 1000) * 1.45;

    if (melFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = track.wave;
      osc.frequency.setValueAtTime(melFreq, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(track.volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + durSec);
      osc.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(now);
      osc.stop(now + durSec + 0.03);
    }

    if (bassFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = track.bassWave;
      osc.frequency.setValueAtTime(bassFreq, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(track.volume * 0.65, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + durSec * 1.6);
      osc.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(now);
      osc.stop(now + durSec * 1.65);
    }
  }

  // ===== HÀM TẠO SÓNG SFX CƠ BẢN =====

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(duration: number, filterFreq: number, gainVal = 0.06, delay = 0) {
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // ===== 20+ HIỆU ỨNG ÂM THANH (SFX) =====

  playPop() {
    this.playTone(540, 0.075, 'sine', 0.07, 0, 740);
  }

  playTab() {
    this.playTone(460, 0.055, 'sine', 0.05, 0, 620);
  }

  playCoin() {
    this.playTone(987.77, 0.085, 'triangle', 0.08, 0);
    this.playTone(1318.51, 0.22, 'triangle', 0.09, 0.075);
  }

  playCashRegister() {
    this.playTone(880, 0.06, 'triangle', 0.07, 0);
    this.playTone(1174.66, 0.07, 'triangle', 0.08, 0.06);
    this.playTone(1760, 0.28, 'sine', 0.09, 0.12);
  }

  playDoorbell() {
    this.playTone(659.25, 0.22, 'sine', 0.075, 0);
    this.playTone(523.25, 0.34, 'sine', 0.075, 0.18);
  }

  playPerfect(streak = 1) {
    const boost = Math.min(1.35, 1 + (Math.max(1, streak) - 1) * 0.06);
    this.playTone(523.25 * boost, 0.09, 'triangle', 0.08, 0);
    this.playTone(659.25 * boost, 0.09, 'triangle', 0.08, 0.07);
    this.playTone(783.99 * boost, 0.11, 'triangle', 0.09, 0.14);
    this.playTone(1046.5 * boost, 0.26, 'triangle', 0.1, 0.21);
  }

  playCombo(combo = 1) {
    const semitone = Math.min(12, Math.max(0, combo - 1));
    const freq = 523.25 * Math.pow(2, semitone / 12);
    this.playTone(freq, 0.09, 'triangle', 0.075, 0, freq * 1.12);
  }

  playBark(pet: 'him' | 'xi' | 'sau' | 'tet' = 'him') {
    if (pet === 'him') {
      // Hĩm (Corgi): Gâu gâu ấm áp vui vẻ
      this.playTone(340, 0.09, 'triangle', 0.09, 0, 520);
      this.playTone(480, 0.08, 'triangle', 0.07, 0.06, 290);
      this.playTone(360, 0.09, 'triangle', 0.08, 0.19, 540);
    } else if (pet === 'xi') {
      // Xí (Teacup Poodle): Ẳng ẳng cao, lanh lảnh dễ thương
      this.playTone(580, 0.07, 'sine', 0.08, 0, 860);
      this.playTone(780, 0.06, 'sine', 0.06, 0.05, 520);
      this.playTone(620, 0.07, 'sine', 0.08, 0.16, 920);
    } else if (pet === 'sau') {
      // Mèo Sâu (Anh Lông Dài Himalaya): Tiếng Meow~ thanh ngọt, luyến lên xuống
      this.playTone(540, 0.13, 'sine', 0.08, 0, 820);
      this.playTone(820, 0.18, 'sine', 0.07, 0.11, 560);
    } else {
      // Mèo Tẹt (Ba Tư Xám Đen): Tiếng Meow~ trầm ấm, nũng nịu sang chảnh
      this.playTone(430, 0.14, 'triangle', 0.08, 0, 660);
      this.playTone(660, 0.2, 'sine', 0.07, 0.12, 420);
    }
  }

  playEat() {
    // Tiếng nhai rộp rộp 3 nhịp
    this.playNoiseBurst(0.065, 1100, 0.08, 0);
    this.playNoiseBurst(0.065, 1300, 0.075, 0.12);
    this.playNoiseBurst(0.075, 1000, 0.08, 0.24);
  }

  playWater() {
    this.playTone(380, 0.08, 'sine', 0.06, 0, 560);
    this.playTone(520, 0.09, 'sine', 0.07, 0.08, 760);
    this.playTone(680, 0.12, 'sine', 0.06, 0.17, 940);
  }

  playSpa() {
    const notes = [659.25, 783.99, 987.77, 1174.66, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, 0.16, 'sine', 0.06, i * 0.06);
    });
  }

  playHeart() {
    this.playTone(660, 0.1, 'sine', 0.07, 0);
    this.playTone(880, 0.18, 'sine', 0.08, 0.09);
  }

  playPlant() {
    this.playTone(190, 0.07, 'sine', 0.08, 0, 120);
    this.playTone(420, 0.08, 'triangle', 0.06, 0.06, 560);
  }

  playHarvest() {
    this.playTone(520, 0.07, 'sine', 0.07, 0, 780);
    this.playTone(780, 0.12, 'triangle', 0.08, 0.06, 1046.5);
  }

  playAnimal(type: 'chicken' | 'cow' | 'sheep') {
    if (type === 'chicken') {
      // Cục tác dễ thương
      this.playTone(740, 0.06, 'triangle', 0.07, 0, 980);
      this.playTone(780, 0.06, 'triangle', 0.07, 0.09, 1040);
      this.playTone(860, 0.11, 'triangle', 0.08, 0.18, 620);
    } else if (type === 'cow') {
      // Bò kêu ùm bò nhẹ nhàng
      this.playTone(165, 0.28, 'sawtooth', 0.04, 0, 135);
      this.playTone(155, 0.25, 'triangle', 0.06, 0.02, 128);
    } else {
      // Cừu kêu be be
      this.playTone(430, 0.1, 'triangle', 0.06, 0, 390);
      this.playTone(410, 0.14, 'triangle', 0.06, 0.11, 360);
    }
  }

  playTick(urgent = false) {
    this.playTone(urgent ? 960 : 720, 0.04, 'triangle', urgent ? 0.075 : 0.05);
  }

  playHit() {
    this.playTone(170, 0.14, 'sawtooth', 0.08, 0, 70);
    this.playNoiseBurst(0.11, 600, 0.08, 0);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone(f, i === 3 ? 0.35 : 0.11, 'triangle', 0.09, i * 0.09);
    });
  }

  playFail() {
    this.playTone(392, 0.14, 'triangle', 0.07, 0, 350);
    this.playTone(349.23, 0.15, 'triangle', 0.07, 0.14, 310);
    this.playTone(293.66, 0.28, 'triangle', 0.07, 0.29, 240);
  }

  playLucky() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((f, i) => {
      this.playTone(f, 0.18, 'sine', 0.075, i * 0.065);
    });
  }

  playAlert() {
    this.playTone(300, 0.12, 'sawtooth', 0.045, 0);
    this.playTone(230, 0.18, 'sawtooth', 0.045, 0.11);
  }
}

export const sound = new SoundEngine();
