import { BirdSoundMode } from './settings';
import { BirdSkinId } from './types';

const MUTE_STORAGE_KEY = 'flappyMuted';
const BIRD_VOLUME_STORAGE_KEY = 'flappyBirdVolume';
const FX_VOLUME_STORAGE_KEY = 'flappyFxVolume';

type SoundChannel = 'bird' | 'fx';

function loadStoredVolume(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.max(0, Math.min(100, Math.round(parsed)));
  } catch {
    return fallback;
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private birdGain: GainNode | null = null;
  private fxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = false;
  private birdVolume: number = 85;
  private fxVolume: number = 80;
  private soundMode: BirdSoundMode = 'natural';
  private activeSkinId: BirdSkinId = 'sunny';
  private lastChirpAt = 0;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
    this.birdVolume = loadStoredVolume(BIRD_VOLUME_STORAGE_KEY, 85);
    this.fxVolume = loadStoredVolume(FX_VOLUME_STORAGE_KEY, 80);
  }

  private volumeToGain(percent: number): number {
    if (percent <= 0) return 0;
    return Math.pow(percent / 100, 1.35) * 1.15;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (!this.birdGain) {
      this.birdGain = this.ctx.createGain();
      this.birdGain.gain.setValueAtTime(this.volumeToGain(this.birdVolume), this.ctx.currentTime);
      this.birdGain.connect(this.ctx.destination);
    }
    if (!this.fxGain) {
      this.fxGain = this.ctx.createGain();
      this.fxGain.gain.setValueAtTime(this.volumeToGain(this.fxVolume), this.ctx.currentTime);
      this.fxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getChannelNode(ctx: AudioContext, channel: SoundChannel): AudioNode {
    if (channel === 'bird') {
      return this.birdGain ?? ctx.destination;
    }
    return this.fxGain ?? ctx.destination;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(mute));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  public getBirdVolume(): number {
    return this.birdVolume;
  }

  public setBirdVolume(percent: number): number {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    this.birdVolume = clamped;
    try {
      localStorage.setItem(BIRD_VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage errors in restricted environments
    }
    if (this.ctx && this.birdGain) {
      this.birdGain.gain.setTargetAtTime(this.volumeToGain(clamped), this.ctx.currentTime, 0.015);
    }
    return clamped;
  }

  public getFxVolume(): number {
    return this.fxVolume;
  }

  public setFxVolume(percent: number): number {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    this.fxVolume = clamped;
    try {
      localStorage.setItem(FX_VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage errors in restricted environments
    }
    if (this.ctx && this.fxGain) {
      this.fxGain.gain.setTargetAtTime(this.volumeToGain(clamped), this.ctx.currentTime, 0.015);
    }
    return clamped;
  }

  public setSoundMode(mode: BirdSoundMode): void {
    this.soundMode = mode;
  }

  public getSoundMode(): BirdSoundMode {
    return this.soundMode;
  }

  public setBirdSkin(skinId: BirdSkinId): void {
    this.activeSkinId = skinId;
  }

  public resetChirpThrottle(): void {
    this.lastChirpAt = 0;
  }

  private scheduleTone(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    peakGain: number,
    channel: SoundChannel = 'fx'
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.getChannelNode(ctx, channel));
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  private scheduleWingNoise(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    filterFreqStart: number,
    filterFreqEnd: number,
    q: number,
    peakGain: number,
    channel: SoundChannel = 'bird'
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(filterFreqStart, startTime);
    filter.frequency.exponentialRampToValueAtTime(filterFreqEnd, startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getChannelNode(ctx, channel));
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  public playBirdCall(skinId: BirdSkinId = this.activeSkinId, intensity: 'soft' | 'full' = 'full'): void {
    if (this.birdVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = intensity === 'soft' ? 0.85 : 1.15;
    const jitter = 0.95 + Math.random() * 0.1;

    switch (skinId) {
      case 'sparrow': {
        this.scheduleTone(ctx, now, 0.055, 'sine', 2750 * jitter, 3750 * jitter, 0.085 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.075, 0.06, 'sine', 2950 * jitter, 3950 * jitter, 0.085 * vol, 'bird');
        }
        break;
      }
      case 'kingfisher': {
        this.scheduleTone(ctx, now, 0.075, 'triangle', 3350 * jitter, 2550 * jitter, 0.09 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.095, 0.07, 'triangle', 3500 * jitter, 2700 * jitter, 0.08 * vol, 'bird');
        }
        break;
      }
      case 'robin': {
        this.scheduleTone(ctx, now, 0.07, 'sine', 2050 * jitter, 2650 * jitter, 0.09 * vol, 'bird');
        this.scheduleTone(ctx, now + 0.075, 0.08, 'sine', 2450 * jitter, 1950 * jitter, 0.075 * vol, 'bird');
        break;
      }
      case 'toucan': {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(340 * jitter, now);
        osc.frequency.exponentialRampToValueAtTime(220 * jitter, now + 0.095);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.095 * vol, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.getChannelNode(ctx, 'bird'));
        osc.start(now);
        osc.stop(now + 0.11);
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.115, 0.075, 'triangle', 360 * jitter, 250 * jitter, 0.08 * vol, 'bird');
        }
        break;
      }
      case 'owl': {
        this.scheduleTone(ctx, now, 0.12, 'sine', 435 * jitter, 385 * jitter, 0.12 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.16, 0.17, 'sine', 415 * jitter, 330 * jitter, 0.12 * vol, 'bird');
        }
        break;
      }
      case 'eagle': {
        this.scheduleTone(ctx, now, 0.13, 'triangle', 2500 * jitter, 1520 * jitter, 0.1 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.02, 0.12, 'sine', 2540 * jitter, 1550 * jitter, 0.06 * vol, 'bird');
        }
        break;
      }
      case 'raven': {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(275 * jitter, now);
        osc.frequency.exponentialRampToValueAtTime(195 * jitter, now + 0.13);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(780, now);
        filter.Q.setValueAtTime(2.4, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.12 * vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.getChannelNode(ctx, 'bird'));
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }
      case 'phoenix': {
        this.scheduleTone(ctx, now, 0.11, 'sine', 1420 * jitter, 2320 * jitter, 0.09 * vol, 'bird');
        this.scheduleTone(ctx, now + 0.03, 0.11, 'triangle', 2130 * jitter, 3180 * jitter, 0.06 * vol, 'bird');
        break;
      }
      case 'ruby': {
        this.scheduleTone(ctx, now, 0.065, 'sine', 2350 * jitter, 3100 * jitter, 0.085 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.08, 0.075, 'sine', 3000 * jitter, 2200 * jitter, 0.08 * vol, 'bird');
        }
        break;
      }
      case 'azure': {
        this.scheduleTone(ctx, now, 0.075, 'triangle', 1750 * jitter, 2280 * jitter, 0.085 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.09, 0.075, 'triangle', 1900 * jitter, 2400 * jitter, 0.08 * vol, 'bird');
        }
        break;
      }
      case 'emerald': {
        this.scheduleTone(ctx, now, 0.06, 'sine', 2480 * jitter, 3250 * jitter, 0.085 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.07, 0.08, 'sine', 2750 * jitter, 3450 * jitter, 0.08 * vol, 'bird');
        }
        break;
      }
      case 'sunny':
      default: {
        this.scheduleTone(ctx, now, 0.06, 'sine', 1950 * jitter, 2750 * jitter, 0.09 * vol, 'bird');
        if (intensity === 'full') {
          this.scheduleTone(ctx, now + 0.075, 0.07, 'sine', 2250 * jitter, 3050 * jitter, 0.085 * vol, 'bird');
        }
        break;
      }
    }
  }

  public playClick(): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.getChannelNode(ctx, 'fx'));
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playFlap(): void {
    if (this.birdVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundMode === 'classic') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.095);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.getChannelNode(ctx, 'bird'));
      osc.start(now);
      osc.stop(now + 0.105);
      return;
    }

    // Natural feathered wingbeat + subtle air thump + responsive species bird chirp
    const pitchJitter = 0.94 + Math.random() * 0.12;
    this.scheduleWingNoise(ctx, now, 0.095, 680 * pitchJitter, 280 * pitchJitter, 1.35, 0.16, 'bird');
    this.scheduleTone(ctx, now, 0.07, 'sine', 148 * pitchJitter, 72 * pitchJitter, 0.09, 'bird');

    const msNow = performance.now();
    if (this.lastChirpAt === 0 || msNow - this.lastChirpAt >= 360) {
      this.lastChirpAt = msNow;
      this.playBirdCall(this.activeSkinId, 'full');
    } else {
      this.playBirdCall(this.activeSkinId, 'soft');
    }
  }

  public playAmbientBirdsong(): void {
    if (this.muted || this.soundMode !== 'natural' || this.birdVolume <= 0) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const base = 1850 + Math.random() * 750;
    this.scheduleTone(ctx, now, 0.06, 'sine', base, base * 1.28, 0.038, 'bird');
    this.scheduleTone(ctx, now + 0.09, 0.075, 'sine', base * 1.15, base * 0.92, 0.036, 'bird');
    if (Math.random() < 0.65) {
      this.scheduleTone(ctx, now + 0.21, 0.08, 'sine', base * 1.25, base * 1.48, 0.032, 'bird');
    }
  }

  public playScore(score: number): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isMilestone = score > 0 && score % 10 === 0;

    if (this.soundMode === 'natural') {
      if (isMilestone) {
        this.scheduleTone(ctx, now, 0.06, 'sine', 1567.98, 1975.53, 0.11, 'fx');
        this.scheduleTone(ctx, now + 0.065, 0.065, 'sine', 1975.53, 2349.32, 0.11, 'fx');
        this.scheduleTone(ctx, now + 0.135, 0.11, 'sine', 2349.32, 2793.83, 0.12, 'fx');
      } else {
        this.scheduleTone(ctx, now, 0.055, 'sine', 1480, 1860, 0.095, 'fx');
        this.scheduleTone(ctx, now + 0.06, 0.085, 'sine', 1760, 2240, 0.095, 'fx');
      }
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';

    if (isMilestone) {
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.setValueAtTime(880, now + 0.065);
      osc.frequency.setValueAtTime(1046.5, now + 0.13);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.getChannelNode(ctx, 'fx'));
      osc.start(now);
      osc.stop(now + 0.29);
    } else {
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.setValueAtTime(880, now + 0.065);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(this.getChannelNode(ctx, 'fx'));
      osc.start(now);
      osc.stop(now + 0.2);
    }
  }

  public playHit(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundMode === 'natural') {
      // Startled bird squawk + feather scatter rustle (bird bus) + dull thump (fx bus)
      if (this.birdVolume > 0) {
        this.scheduleTone(ctx, now, 0.12, 'sawtooth', 980, 420, 0.11, 'bird');
        this.scheduleWingNoise(ctx, now, 0.16, 1400, 420, 1.0, 0.16, 'bird');
      }
      if (this.fxVolume > 0) {
        this.scheduleTone(ctx, now, 0.18, 'sine', 165, 48, 0.2, 'fx');
      }
      return;
    }

    if (this.fxVolume <= 0) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.getChannelNode(ctx, 'fx'));
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playGroundThud(): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.getChannelNode(ctx, 'fx'));
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playNewBest(): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundMode === 'natural') {
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((freq, i) => {
        const start = now + i * 0.065;
        this.scheduleTone(ctx, start, 0.13, 'sine', freq * 0.94, freq * 1.04, 0.1, 'fx');
      });
      return;
    }

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.065;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(this.getChannelNode(ctx, 'fx'));
      osc.start(start);
      osc.stop(start + 0.19);
    });
  }

  public playCoin(): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.055); // E6
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.getChannelNode(ctx, 'fx'));
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playPurchase(): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.05;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(this.getChannelNode(ctx, 'fx'));
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  public playShieldBreak(): void {
    if (this.fxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.18);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.getChannelNode(ctx, 'fx'));
    osc.start(now);
    osc.stop(now + 0.21);
  }
}

export const soundEngine = new SoundEngine();
