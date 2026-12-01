import { drawBirdSprite } from './birdRenderer';
import {
  clearBestGhost,
  GhostFrame,
  GhostRunData,
  loadBestGhost,
  sampleGhostFrame,
  saveBestGhost,
} from './ghost';
import { drawMapBackdrop, drawMapGround, drawMapPipe } from './mapRenderer';
import { GameMapDef, getMapById, loadSelectedMap, MapId } from './maps';
import { GameSettings, loadSettings } from './settings';
import { getSkinById, loadCoins, loadEquippedSkin, saveCoins } from './shop';
import { soundEngine } from './sound';
import {
  BirdSkin,
  BirdSkinId,
  CloudEntity,
  CoinEntity,
  GameState,
  GameSummary,
  getMedalForScore,
  ParticleEntity,
  PipeEntity,
  ScorePopup,
} from './types';
import { loadPowerUpgrades, PowerUpgradeLevels } from './upgrades';

const BEST_SCORE_KEY = 'flappyBestScore';
const VIRTUAL_HEIGHT = 600;
const GROUND_HEIGHT = 92;
const PLAYABLE_HEIGHT = VIRTUAL_HEIGHT - GROUND_HEIGHT;
const PIPE_WIDTH = 60;
const GRAVITY = 0.36;
const FLAP_IMPULSE = -6.95;
const MAX_FALL_SPEED = 9.0;
const BIRD_RADIUS = 16;
const INPUT_BUFFER_MS = 95;
const PARTICLE_POOL_SIZE = 160;
const POPUP_POOL_SIZE = 10;

const CONFETTI_PALETTE = [
  '#facc15',
  '#fde047',
  '#e86101',
  '#38bdf8',
  '#73bf2e',
  '#f43f5e',
  '#ffffff',
];

const PIPE_SMOKE_PALETTE = [
  '#ffffff',
  '#e2e8f0',
  '#cbd5e1',
  '#94a3b8',
  '#64748b',
];

const GROUND_SMOKE_PALETTE = [
  '#f4efc2',
  '#ded895',
  '#cbd5e1',
  '#b5a358',
];

class ParticleEngine {
  private pool: ParticleEntity[];

  constructor(poolSize = PARTICLE_POOL_SIZE) {
    this.pool = Array.from({ length: poolSize }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      alpha: 0,
      life: 0,
      maxLife: 1,
      color: '#ffffff',
      strokeColor: null,
      kind: 'puff',
      rotation: 0,
      vRot: 0,
      spinPhase: 0,
      spinSpeed: 0,
      gravity: 0,
      drag: 1,
      growRate: 0,
    }));
  }

  public clear(): void {
    for (const p of this.pool) {
      p.active = false;
    }
  }

  public emitCoinConfettiBurst(x: number, y: number): void {
    this.spawn(x, y, 18, 'confetti', {
      palette: CONFETTI_PALETTE,
      strokeColor: '#543847',
      spreadX: 8,
      upwardBias: -2.5,
      speedMin: 2.3,
      speedMax: 6.1,
    });
    this.spawn(x, y, 8, 'spark', {
      palette: ['#fef08a', '#facc15', '#ffffff'],
      speedMin: 1.8,
      speedMax: 4.4,
    });
  }

  public emitSmokeExplosion(x: number, y: number, variant: 'pipe' | 'ground'): void {
    if (variant === 'pipe') {
      // Multi-layered billowing smoke cloud explosion
      this.spawn(x, y, 14, 'smoke', {
        palette: PIPE_SMOKE_PALETTE,
        spreadX: 14,
        upwardBias: -0.7,
        speedMin: 1.1,
        speedMax: 4.1,
      });
      // Outlined pipe & impact debris shards
      this.spawn(x, y, 12, 'debris', {
        palette: ['#73bf2e', '#9ce659', '#558c22', '#f8e71c'],
        strokeColor: '#543847',
        upwardBias: -2.2,
        speedMin: 1.8,
        speedMax: 4.8,
      });
    } else {
      // Wide spreading dust & smoke plumes along the turf
      this.spawn(x, y - 4, 14, 'smoke', {
        palette: GROUND_SMOKE_PALETTE,
        spreadX: 24,
        upwardBias: -1.1,
        speedMin: 1.0,
        speedMax: 3.6,
      });
      // Turf & soil clods kicking upward in an arc
      this.spawn(x, y - 3, 12, 'debris', {
        palette: ['#73bf2e', '#9ce659', '#ded895', '#cbb968'],
        strokeColor: '#543847',
        upwardBias: -3.4,
        speedMin: 1.4,
        speedMax: 4.2,
      });
    }
  }

  public emitFeathers(x: number, y: number, count: number, skin: BirdSkin): void {
    this.spawn(x, y, count, 'feather', {
      palette: [skin.bodyColor, skin.bodyColor, skin.wingColor],
    });
  }

  public emitFlapTrail(x: number, y: number, isSpark: boolean): void {
    this.spawn(x, y, isSpark ? 4 : 3, isSpark ? 'spark' : 'puff');
  }

  public emitScoreSpark(x: number, y: number): void {
    this.spawn(x, y, 5, 'spark');
  }

  public emitShieldBreak(x: number, y: number): void {
    this.spawn(x, y, 14, 'spark', {
      palette: ['#38bdf8', '#bae6fd', '#ffffff', '#fde047'],
      speedMin: 2.0,
      speedMax: 5.2,
    });
    this.spawn(x, y, 6, 'smoke', {
      palette: ['#e0f2fe', '#bae6fd', '#7dd3fc'],
      spreadX: 12,
      upwardBias: -0.4,
      speedMin: 1.0,
      speedMax: 2.6,
    });
  }

  public spawn(
    x: number,
    y: number,
    count: number,
    kind: ParticleEntity['kind'],
    opts?: {
      palette?: string[];
      strokeColor?: string | null;
      upwardBias?: number;
      speedMin?: number;
      speedMax?: number;
      spreadX?: number;
    }
  ): void {
    let spawned = 0;
    const spreadX = opts?.spreadX ?? 10;

    for (const p of this.pool) {
      if (p.active) continue;
      p.active = true;
      p.kind = kind;
      p.x = x + (Math.random() - 0.5) * spreadX;
      p.y = y + (Math.random() - 0.5) * 10;
      p.life = 0;
      p.rotation = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 0.24;
      p.spinPhase = Math.random() * Math.PI * 2;
      p.spinSpeed = 0;
      p.strokeColor = opts?.strokeColor ?? null;
      p.gravity = 0;
      p.drag = 1;
      p.growRate = 0;

      if (kind === 'confetti') {
        const angle = Math.random() * Math.PI * 2;
        const spdMin = opts?.speedMin ?? 2.2;
        const spdMax = opts?.speedMax ?? 5.8;
        const spd = spdMin + Math.random() * (spdMax - spdMin);
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd + (opts?.upwardBias ?? -2.4);
        p.size = 5 + Math.random() * 3.5;
        p.maxLife = 44 + Math.random() * 20;
        const palette = opts?.palette ?? CONFETTI_PALETTE;
        p.color = palette[Math.floor(Math.random() * palette.length)];
        p.vRot = (Math.random() - 0.5) * 0.28;
        p.spinSpeed = 0.24 + Math.random() * 0.2;
        p.gravity = 0.14;
        p.drag = 0.945;
      } else if (kind === 'feather') {
        const angle = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 3.4;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd - 1.5;
        p.size = 4 + Math.random() * 3.5;
        p.maxLife = 28 + Math.random() * 14;
        const palette = opts?.palette ?? ['#f8e71c', '#fff9d6'];
        p.color = palette[Math.floor(Math.random() * palette.length)];
        p.gravity = 0.12;
        p.drag = 0.99;
      } else if (kind === 'debris') {
        const angle = -Math.PI + Math.random() * Math.PI * 1.35;
        const spdMin = opts?.speedMin ?? 1.6;
        const spdMax = opts?.speedMax ?? 4.4;
        const spd = spdMin + Math.random() * (spdMax - spdMin);
        p.vx = Math.cos(angle) * spd * (Math.random() < 0.5 ? 1 : -1);
        p.vy = -Math.abs(Math.sin(angle) * spd) + (opts?.upwardBias ?? -1.8);
        p.size = 3.2 + Math.random() * 3.6;
        p.maxLife = 34 + Math.random() * 16;
        const palette = opts?.palette ?? ['#73bf2e', '#9ce659', '#ded895'];
        p.color = palette[Math.floor(Math.random() * palette.length)];
        p.vRot = (Math.random() - 0.5) * 0.36;
        p.gravity = 0.24;
        p.drag = 0.992;
      } else if (kind === 'smoke') {
        const angle = Math.random() * Math.PI * 2;
        const spdMin = opts?.speedMin ?? 0.9;
        const spdMax = opts?.speedMax ?? 3.6;
        const spd = spdMin + Math.random() * (spdMax - spdMin);
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd * 0.72 + (opts?.upwardBias ?? -0.65);
        p.size = 6.5 + Math.random() * 6.5;
        p.maxLife = 30 + Math.random() * 18;
        const palette = opts?.palette ?? PIPE_SMOKE_PALETTE;
        p.color = palette[Math.floor(Math.random() * palette.length)];
        p.gravity = -0.025;
        p.drag = 0.905;
        p.growRate = 0.42;
      } else if (kind === 'spark') {
        const angle = Math.random() * Math.PI * 2;
        const spdMin = opts?.speedMin ?? 1.2;
        const spdMax = opts?.speedMax ?? 3.3;
        const spd = spdMin + Math.random() * (spdMax - spdMin);
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd;
        p.size = 2.8 + Math.random() * 2;
        p.maxLife = 18 + Math.random() * 8;
        const palette = opts?.palette ?? ['#fff4a3'];
        p.color = palette[Math.floor(Math.random() * palette.length)];
        p.drag = 0.96;
      } else {
        p.vx = -1.2 - Math.random() * 1.4;
        p.vy = 0.4 + Math.random() * 1.2;
        p.size = 3.5 + Math.random() * 2.5;
        p.maxLife = 16 + Math.random() * 8;
        p.color = 'rgba(255, 255, 255, 0.9)';
      }

      p.alpha = 1;
      spawned++;
      if (spawned >= count) break;
    }
  }

  public update(dt60: number, groundY: number): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life += dt60;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }

      const dragFactor = Math.pow(p.drag, dt60);
      p.vx *= dragFactor;
      p.vy *= dragFactor;
      p.vy += p.gravity * dt60;

      // Subtle lateral air flutter for falling confetti ribbons
      if (p.kind === 'confetti') {
        p.vx += Math.sin(p.spinPhase * 0.7) * 0.05 * dt60;
      }

      p.x += p.vx * dt60;
      p.y += p.vy * dt60;

      // Bounce debris cleanly off the ground turf
      if (p.kind === 'debris' && p.y >= groundY - 2 && p.vy > 0) {
        p.y = groundY - 2;
        p.vy *= -0.38;
        p.vx *= 0.72;
        p.vRot *= 0.6;
      }

      if (p.growRate !== 0) {
        p.size += p.growRate * dt60;
      }
      p.rotation += p.vRot * dt60;
      if (p.spinSpeed !== 0) {
        p.spinPhase += p.spinSpeed * dt60;
      }

      const t = p.life / p.maxLife;
      if (p.kind === 'smoke') {
        p.alpha = Math.max(0, 0.72 * (1 - t * t));
      } else if (p.kind === 'confetti') {
        p.alpha = t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3);
      } else {
        p.alpha = Math.max(0, 1 - t);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.kind === 'feather') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        const tumble = Math.cos(p.spinPhase);
        ctx.scale(1, Math.max(0.25, Math.abs(tumble)));
        const w = p.size;
        const h = p.size * 0.55;
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        if (p.strokeColor) {
          ctx.lineWidth = 1;
          ctx.strokeStyle = p.strokeColor;
          ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
        }
      } else if (p.kind === 'debris') {
        const half = p.size * 0.5;
        ctx.beginPath();
        ctx.moveTo(-half, -half * 0.8);
        ctx.lineTo(half, -half * 0.4);
        ctx.lineTo(half * 0.7, half);
        ctx.lineTo(-half * 0.9, half * 0.7);
        ctx.closePath();
        ctx.fill();
        if (p.strokeColor) {
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = p.strokeColor;
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

interface EngineCallbacks {
  onScoreChange: (score: number) => void;
  onCoinChange: (runCoins: number, totalCoins: number) => void;
  onShieldChange: (shieldsRemaining: number) => void;
  onGameOver: (summary: GameSummary) => void;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, clamped));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, clamped));
  const bl = Math.round(lerp(a & 255, b & 255, clamped));
  return `rgb(${r}, ${g}, ${bl})`;
}

export class FlappyEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsedTime = 0;
  private reducedMotion = false;

  private viewportWidth = 800;
  private viewportHeight = 600;
  private virtualWidth = 800;
  private scale = 1;

  private state: GameState = 'TITLE_MENU';
  private dying = false;
  private dyingTimer = 0;

  private score = 0;
  private bestScore = 0;
  private runCoins = 0;
  private totalCoins = 0;
  private runDistance = 0;
  private activeSkin: BirdSkin;
  private activeMap: GameMapDef;
  private settings: GameSettings;
  private upgrades: PowerUpgradeLevels;

  // Bird state
  private birdX = 160;
  private birdY = 260;
  private birdVy = 0;
  private birdRotation = 0;
  private squashX = 1;
  private squashY = 1;
  private wingPhase = 0;
  private blinkTimer = 0;
  private shieldsRemaining = 0;
  private invulnTimer = 0;
  private ambientBirdTimer = 3.2;

  // Ghost bird state
  private bestGhost: GhostRunData | null = null;
  private recordingGhostFrames: GhostFrame[] = [];
  private runElapsed = 0;
  private lastGhostSampleTime = -1;
  private ghostCursor = { index: 0 };
  private ghostPassedAnnounced = false;

  // Input buffer
  private bufferedFlapUntil = 0;

  // World scroll & difficulty
  private groundOffset = 0;
  private cityOffset = 0;
  private bushOffset = 0;
  private spawnDistanceAccum = 0;
  private skyBlend = 0; // 0 = day, 1 = sunset, 2 = twilight

  // Juice
  private hitstopRemaining = 0;
  private flashAlpha = 0;
  private shakeIntensity = 0;

  // Entities
  private pipes: PipeEntity[] = [];
  private coins: CoinEntity[] = [];
  private clouds: CloudEntity[] = [];
  private particleEngine = new ParticleEngine(PARTICLE_POOL_SIZE);
  private popups: ScorePopup[] = [];
  private stars: Array<{ x: number; y: number; r: number; phase: number }> = [];
  private ambientMotes: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    phase: number;
  }> = [];

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.callbacks = callbacks;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.bestScore = this.loadBestScore();
    this.bestGhost = loadBestGhost();
    this.totalCoins = loadCoins();
    this.activeSkin = getSkinById(loadEquippedSkin());
    this.activeMap = getMapById(loadSelectedMap());
    this.settings = loadSettings();
    this.upgrades = loadPowerUpgrades();
    this.shieldsRemaining = this.getMaxShieldsForRun();
    this.skyBlend = this.getTargetSkyBlend();
    soundEngine.setSoundMode(this.settings.birdSound);
    soundEngine.setBirdSkin(this.activeSkin.id);

    this.initPools();
    this.resize();
    this.initScenery();
  }

  private loadBestScore(): number {
    try {
      const raw = localStorage.getItem(BEST_SCORE_KEY);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private saveBestScore(value: number): void {
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(value));
    } catch {
      // Ignore storage failures
    }
  }

  private initPools(): void {
    this.particleEngine.clear();

    this.popups = Array.from({ length: POPUP_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: -1.4,
      alpha: 0,
      text: '+1',
      color: '#ffffff',
    }));
  }

  private initScenery(): void {
    const count = Math.max(5, Math.ceil(this.virtualWidth / 190));
    this.clouds = Array.from({ length: count }, (_, i) => ({
      x: i * (this.virtualWidth / count) + Math.random() * 60,
      y: 55 + (i % 3) * 44 + Math.random() * 18,
      scale: 0.78 + (i % 3) * 0.18,
      speed: 0.25 + (i % 2) * 0.14,
    }));

    this.stars = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.52,
      r: 1 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
    }));

    this.ambientMotes = Array.from({ length: 28 }, () => ({
      x: Math.random() * Math.max(800, this.virtualWidth),
      y: Math.random() * PLAYABLE_HEIGHT,
      vx: (Math.random() - 0.5) * 0.7,
      vy: 0.4 + Math.random() * 0.9,
      size: 2 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  public getBestScore(): number {
    return this.bestScore;
  }

  public resetBestScore(): void {
    this.bestScore = 0;
    this.saveBestScore(0);
    this.bestGhost = null;
    clearBestGhost();
  }

  public setSettings(next: GameSettings): void {
    this.settings = next;
    soundEngine.setSoundMode(next.birdSound);
  }

  public setUpgrades(next: PowerUpgradeLevels): void {
    this.upgrades = next;
    if (this.state === 'TITLE_MENU') {
      this.shieldsRemaining = this.getMaxShieldsForRun();
      this.callbacks.onShieldChange(this.shieldsRemaining);
    }
  }

  private getMaxShieldsForRun(): number {
    return this.upgrades.shield >= 3 ? 2 : this.upgrades.shield >= 1 ? 1 : 0;
  }

  public setSkin(skinId: BirdSkinId): void {
    this.activeSkin = getSkinById(skinId);
    soundEngine.setBirdSkin(skinId);
  }

  public setMap(mapId: MapId): void {
    this.activeMap = getMapById(mapId);
  }

  public setTotalCoins(coins: number): void {
    this.totalCoins = Math.max(0, Math.floor(coins));
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewportWidth = Math.max(320, window.innerWidth);
    this.viewportHeight = Math.max(420, window.innerHeight);

    this.canvas.width = Math.floor(this.viewportWidth * dpr);
    this.canvas.height = Math.floor(this.viewportHeight * dpr);
    this.canvas.style.width = `${this.viewportWidth}px`;
    this.canvas.style.height = `${this.viewportHeight}px`;

    this.scale = this.viewportHeight / VIRTUAL_HEIGHT;
    this.virtualWidth = this.viewportWidth / this.scale;

    // Place bird comfortably on the left side with generous forward sightline
    this.birdX = Math.max(76, Math.min(230, this.virtualWidth * 0.24));

    if (this.clouds.length === 0) {
      this.initScenery();
    }
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const clampedDt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(clampedDt, now);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setState(nextState: GameState): void {
    this.state = nextState;
  }

  public startNewGame(): void {
    this.pipes = [];
    this.coins = [];
    this.score = 0;
    this.runCoins = 0;
    this.runDistance = 0;
    this.dying = false;
    this.dyingTimer = 0;
    this.hitstopRemaining = 0;
    this.flashAlpha = 0;
    this.shakeIntensity = 0;
    this.spawnDistanceAccum = 130; // first pipe arrives smoothly after ~0.8s
    this.skyBlend = this.getTargetSkyBlend();

    this.birdY = PLAYABLE_HEIGHT * 0.46;
    this.birdVy = 0;
    this.birdRotation = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.bufferedFlapUntil = 0;
    this.shieldsRemaining = this.getMaxShieldsForRun();
    this.invulnTimer = 0;
    this.runElapsed = 0;
    this.lastGhostSampleTime = 0;
    this.ghostCursor.index = 0;
    this.ghostPassedAnnounced = false;
    this.recordingGhostFrames = [{ t: 0, y: this.birdY, r: this.birdRotation }];

    this.particleEngine.clear();
    for (const pop of this.popups) pop.active = false;

    this.state = 'PLAYING';
    this.callbacks.onScoreChange(0);
    this.callbacks.onCoinChange(0, this.totalCoins);
    this.callbacks.onShieldChange(this.shieldsRemaining);
    soundEngine.resetChirpThrottle();
    this.executeFlap();
  }

  public returnToTitle(): void {
    this.pipes = [];
    this.coins = [];
    this.score = 0;
    this.runCoins = 0;
    this.runDistance = 0;
    this.dying = false;
    this.dyingTimer = 0;
    this.hitstopRemaining = 0;
    this.flashAlpha = 0;
    this.shakeIntensity = 0;
    this.skyBlend = this.getTargetSkyBlend();
    this.birdY = PLAYABLE_HEIGHT * 0.48;
    this.birdVy = 0;
    this.birdRotation = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.shieldsRemaining = this.getMaxShieldsForRun();
    this.invulnTimer = 0;
    this.recordingGhostFrames = [];
    this.runElapsed = 0;
    this.ghostCursor.index = 0;
    this.ghostPassedAnnounced = false;
    this.particleEngine.clear();
    for (const pop of this.popups) pop.active = false;
    this.state = 'TITLE_MENU';
    this.callbacks.onScoreChange(0);
    this.callbacks.onCoinChange(0, this.totalCoins);
    this.callbacks.onShieldChange(this.shieldsRemaining);
  }

  public queueFlap(): void {
    if (this.state !== 'PLAYING' || this.dying) return;
    this.bufferedFlapUntil = performance.now() + INPUT_BUFFER_MS;
  }

  public chirpOnTitle(): void {
    if (this.state !== 'TITLE_MENU') return;
    this.squashX = 0.84;
    this.squashY = 1.22;
    this.wingPhase = 0;
    this.particleEngine.emitFlapTrail(
      this.birdX - 10,
      this.birdY + 6,
      Boolean(this.activeSkin.sparkOnFlap)
    );
    soundEngine.playBirdCall(this.activeSkin.id, 'full');
  }

  private executeFlap(): void {
    this.birdVy = FLAP_IMPULSE;
    this.squashX = 0.84;
    this.squashY = 1.22;
    this.wingPhase = 0;
    soundEngine.playFlap();

    // Emit crisp air/feather puffs behind the bird (or phoenix embers)
    this.particleEngine.emitFlapTrail(
      this.birdX - 10,
      this.birdY + 6,
      Boolean(this.activeSkin.sparkOnFlap)
    );
  }

  private getCurrentDifficulty() {
    const progress = Math.min(1, this.score / 50);
    if (this.settings.difficulty === 'relaxed') {
      return {
        speed: lerp(2.35, 3.15, progress),
        gap: lerp(172, 144, progress),
        spacing: lerp(282, 254, progress),
      };
    }
    if (this.settings.difficulty === 'hardcore') {
      return {
        speed: lerp(3.0, 4.05, progress),
        gap: lerp(136, 112, progress),
        spacing: lerp(248, 222, progress),
      };
    }
    return {
      speed: lerp(2.65, 3.55, progress),
      gap: lerp(156, 126, progress),
      spacing: lerp(268, 240, progress),
    };
  }

  private getTargetSkyBlend(): number {
    if (this.settings.skyTheme === 'day') return 0;
    if (this.settings.skyTheme === 'sunset') return 1;
    if (this.settings.skyTheme === 'night') return 2;
    if (this.score >= 25) return 2; // Starry twilight
    if (this.score >= 10) return 1; // Golden sunset
    return 0; // Crisp sky blue
  }

  private update(dtSeconds: number, nowMs: number): void {
    const dt60 = dtSeconds * 60;
    this.elapsedTime += dtSeconds;

    // Decay screen flash & camera shake even during hitstop
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dtSeconds * 4.5);
    }
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dtSeconds * 28);
    }

    if (this.hitstopRemaining > 0) {
      this.hitstopRemaining = Math.max(0, this.hitstopRemaining - dtSeconds);
      return;
    }

    // Smooth sky atmosphere transitions
    const targetSky = this.getTargetSkyBlend();
    this.skyBlend = lerp(this.skyBlend, targetSky, Math.min(1, dtSeconds * 0.9));

    if (this.state === 'PAUSED') {
      return;
    }

    // Recover bird squash-and-stretch smoothly
    this.squashX = lerp(this.squashX, 1, Math.min(1, dtSeconds * 14));
    this.squashY = lerp(this.squashY, 1, Math.min(1, dtSeconds * 14));

    if (this.state === 'TITLE_MENU') {
      // Atmospheric live-world pan behind the title screen
      const idleSpeed = 1.6;
      this.groundOffset = (this.groundOffset - idleSpeed * dt60) % 24;
      this.cityOffset = (this.cityOffset - idleSpeed * 0.25 * dt60) % 1441440;
      this.bushOffset = (this.bushOffset - idleSpeed * 0.5 * dt60) % 120;
      this.updateClouds(dt60, 1);
      this.updateAmbientMotes(dt60);

      this.birdY = PLAYABLE_HEIGHT * 0.48 + Math.sin(this.elapsedTime * 3.4) * 9;
      this.birdRotation = Math.sin(this.elapsedTime * 3.4) * 0.06;
      this.wingPhase += dt60 * 0.22;
      this.blinkTimer += dtSeconds;
      this.particleEngine.update(dt60, PLAYABLE_HEIGHT);

      this.ambientBirdTimer -= dtSeconds;
      if (this.ambientBirdTimer <= 0) {
        this.ambientBirdTimer = 4.2 + Math.random() * 3.5;
        soundEngine.playAmbientBirdsong();
      }
      return;
    }

    if (this.state === 'GAME_OVER') {
      this.particleEngine.update(dt60, PLAYABLE_HEIGHT);
      this.updatePopups(dt60);
      return;
    }

    // State === 'PLAYING'
    if (this.dying) {
      this.dyingTimer += dtSeconds;
      this.birdVy = Math.min(MAX_FALL_SPEED + 2, this.birdVy + GRAVITY * 1.12 * dt60);
      this.birdY += this.birdVy * dt60;
      this.birdRotation = lerp(this.birdRotation, Math.PI / 2, Math.min(1, dtSeconds * 10));

      this.particleEngine.update(dt60, PLAYABLE_HEIGHT);
      this.updatePopups(dt60);

      if (this.birdY + BIRD_RADIUS >= PLAYABLE_HEIGHT) {
        this.birdY = PLAYABLE_HEIGHT - BIRD_RADIUS;
        soundEngine.playGroundThud();
        this.particleEngine.emitSmokeExplosion(this.birdX, PLAYABLE_HEIGHT, 'ground');
        const allowEffects = this.settings.screenEffects && !this.reducedMotion;
        this.shakeIntensity = allowEffects ? Math.max(this.shakeIntensity, 5.5) : 0;
        this.finalizeGameOver();
      }
      return;
    }

    // Buffered flap execution
    if (this.bufferedFlapUntil > 0 && nowMs <= this.bufferedFlapUntil) {
      this.bufferedFlapUntil = 0;
      this.executeFlap();
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dtSeconds);
    }

    this.runElapsed += dtSeconds;

    const { speed, gap, spacing } = this.getCurrentDifficulty();
    this.runDistance += speed * dt60 * 0.08;

    // Parallax scrolling
    this.groundOffset = (this.groundOffset - speed * dt60) % 24;
    this.cityOffset = (this.cityOffset - speed * 0.22 * dt60) % 1441440;
    this.bushOffset = (this.bushOffset - speed * 0.48 * dt60) % 120;
    this.updateClouds(dt60, speed / 2.8);
    this.updateAmbientMotes(dt60);

    // Bird kinematics (Wing Mastery softens gravity slightly)
    const gravityFactor = 1 - this.upgrades.glide * 0.04;
    this.birdVy = Math.min(MAX_FALL_SPEED, this.birdVy + GRAVITY * gravityFactor * dt60);
    this.birdY += this.birdVy * dt60;
    this.wingPhase += dt60 * (this.birdVy < 0 ? 0.42 : 0.2);

    const targetRot =
      this.birdVy < 1.2
        ? -Math.PI / 7
        : Math.min(Math.PI / 2, (this.birdVy - 1.2) * 0.17);
    this.birdRotation = lerp(
      this.birdRotation,
      targetRot,
      Math.min(1, dtSeconds * (this.birdVy < 0 ? 18 : 8.5))
    );

    // Ceiling clamp
    if (this.birdY - BIRD_RADIUS < 4) {
      this.birdY = BIRD_RADIUS + 4;
      if (this.birdVy < 0) this.birdVy = 0;
    }

    // Ground collision (Shield can bounce once off the turf)
    if (this.birdY + BIRD_RADIUS >= PLAYABLE_HEIGHT) {
      if (this.invulnTimer > 0) {
        this.birdY = PLAYABLE_HEIGHT - BIRD_RADIUS - 2;
        this.birdVy = Math.min(this.birdVy, -4.5);
      } else if (this.shieldsRemaining > 0) {
        this.consumeShield(PLAYABLE_HEIGHT - BIRD_RADIUS - 6, FLAP_IMPULSE * 0.95);
      } else {
        this.birdY = PLAYABLE_HEIGHT - BIRD_RADIUS;
        this.triggerCollision(true);
        return;
      }
    }

    // Pipe spawning based on travel distance (consistent across frame rates & screen widths)
    this.spawnDistanceAccum += speed * dt60;
    if (this.spawnDistanceAccum >= spacing) {
      this.spawnDistanceAccum -= spacing;
      const minTop = 58;
      const maxTop = PLAYABLE_HEIGHT - gap - 58;
      const prevPipe = this.pipes[this.pipes.length - 1];
      let baseTop: number;
      if (prevPipe) {
        const maxDelta = 155;
        const clampedMin = Math.max(minTop, prevPipe.baseTop - maxDelta);
        const clampedMax = Math.min(maxTop, prevPipe.baseTop + maxDelta);
        baseTop = clampedMin + Math.random() * Math.max(20, clampedMax - clampedMin);
      } else {
        baseTop = minTop + Math.random() * Math.max(20, maxTop - minTop);
      }

      // Gentle telegraphed moving pipes based on difficulty mode
      const oscThreshold =
        this.settings.difficulty === 'relaxed'
          ? Infinity
          : this.settings.difficulty === 'hardcore'
            ? 8
            : 15;
      const oscillates =
        this.score >= oscThreshold &&
        Math.random() < Math.min(0.42, 0.16 + (this.score - oscThreshold) * 0.01);
      const newPipeX = this.virtualWidth + 24;
      this.pipes.push({
        x: newPipeX,
        baseTop,
        top: baseTop,
        gap,
        passed: false,
        oscillates,
        oscPhase: Math.random() * Math.PI * 2,
        oscAmp: oscillates ? 18 : 0,
        oscSpeed: oscillates ? 1.5 : 0,
      });

      // Spawn a collectible gold coin (~70% of pipe cycles) either inside the gap or along the safe corridor
      if (Math.random() < 0.72) {
        const placeBetween = prevPipe && Math.random() < 0.45;
        let coinX = newPipeX + PIPE_WIDTH * 0.5;
        let coinY = baseTop + gap * (0.35 + Math.random() * 0.3);
        if (placeBetween && prevPipe) {
          coinX = newPipeX - spacing * 0.5 + PIPE_WIDTH * 0.5;
          const prevMid = prevPipe.baseTop + prevPipe.gap * 0.5;
          const nextMid = baseTop + gap * 0.5;
          coinY = lerp(prevMid, nextMid, 0.5) + (Math.random() - 0.5) * 34;
          coinY = Math.max(70, Math.min(PLAYABLE_HEIGHT - 70, coinY));
        }
        this.coins.push({
          x: coinX,
          y: coinY,
          baseY: coinY,
          phase: Math.random() * Math.PI * 2,
          collected: false,
          bobSpeed: 3.2,
        });
      }
    }

    // Update pipes & check collisions/scoring
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const p = this.pipes[i];
      p.x -= speed * dt60;

      if (p.oscillates) {
        p.oscPhase += p.oscSpeed * dtSeconds;
        const minT = 48;
        const maxT = PLAYABLE_HEIGHT - p.gap - 48;
        p.top = Math.max(minT, Math.min(maxT, p.baseTop + Math.sin(p.oscPhase) * p.oscAmp));
      }

      // Forgiving arcade circle-vs-AABB hitbox (tightened by Wing Mastery)
      const hitboxBonus =
        this.upgrades.glide >= 3 ? 1.4 : this.upgrades.glide >= 2 ? 0.8 : 0;
      const hitRadius = BIRD_RADIUS - 4.2 - hitboxBonus;
      const withinX = this.birdX + hitRadius > p.x && this.birdX - hitRadius < p.x + PIPE_WIDTH;
      const hitTop = this.birdY - hitRadius < p.top;
      const hitBottom = this.birdY + hitRadius > p.top + p.gap;

      if (withinX && (hitTop || hitBottom) && this.invulnTimer <= 0) {
        if (this.shieldsRemaining > 0) {
          const safeCenterY = p.top + p.gap * 0.5;
          const recoveryVy = this.birdY < safeCenterY ? 1.5 : -4.2;
          this.consumeShield(lerp(this.birdY, safeCenterY, 0.55), recoveryVy);
        } else {
          this.triggerCollision(false);
          return;
        }
      }

      if (!p.passed && p.x + PIPE_WIDTH * 0.5 < this.birdX) {
        p.passed = true;
        this.score += 1;
        this.callbacks.onScoreChange(this.score);
        soundEngine.playScore(this.score);
        this.spawnPopup(this.birdX + 8, this.birdY - 26, '+1', '#ffffff');
        this.particleEngine.emitScoreSpark(
          p.x + PIPE_WIDTH * 0.5,
          p.top + p.gap * 0.5
        );
      }

      if (p.x + PIPE_WIDTH < -40) {
        this.pipes.splice(i, 1);
      }
    }

    // Update & collect coins (with Golden Luck bonus)
    const doubleChance =
      this.upgrades.coinBoost >= 3
        ? 1
        : this.upgrades.coinBoost === 2
          ? 0.5
          : this.upgrades.coinBoost === 1
            ? 0.25
            : 0;

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.x -= speed * dt60;
      c.phase += c.bobSpeed * dtSeconds;
      c.y = c.baseY + Math.sin(c.phase) * 5;

      const dist = Math.hypot(this.birdX - c.x, this.birdY - c.y);
      if (!c.collected && dist < BIRD_RADIUS + 14) {
        c.collected = true;
        const baseValue = Math.random() < doubleChance ? 2 : 1;
        const coinValue = baseValue * this.activeMap.coinMultiplier;
        this.runCoins += coinValue;
        this.totalCoins += coinValue;
        saveCoins(this.totalCoins);
        this.callbacks.onCoinChange(this.runCoins, this.totalCoins);
        soundEngine.playCoin();
        this.particleEngine.emitCoinConfettiBurst(c.x, c.y);
        this.spawnPopup(
          c.x,
          c.y - 16,
          coinValue > 1 ? `+${coinValue} COINS` : '+1 COIN',
          coinValue > 1 ? '#facc15' : '#fde047'
        );
        this.coins.splice(i, 1);
        continue;
      }

      if (c.x < -30) {
        this.coins.splice(i, 1);
      }
    }

    if (this.runElapsed - this.lastGhostSampleTime >= 0.05) {
      this.lastGhostSampleTime = this.runElapsed;
      this.recordingGhostFrames.push({
        t: this.runElapsed,
        y: this.birdY,
        r: this.birdRotation,
      });
    }

    this.particleEngine.update(dt60, PLAYABLE_HEIGHT);
    this.updatePopups(dt60);
  }

  private consumeShield(nextY: number, nextVy: number): void {
    this.shieldsRemaining = Math.max(0, this.shieldsRemaining - 1);
    this.invulnTimer = this.upgrades.shield >= 2 ? 1.45 : 1.0;
    this.birdY = Math.max(BIRD_RADIUS + 8, Math.min(PLAYABLE_HEIGHT - BIRD_RADIUS - 4, nextY));
    this.birdVy = nextVy;
    this.squashX = 1.18;
    this.squashY = 0.84;
    soundEngine.playShieldBreak();
    const allowEffects = this.settings.screenEffects && !this.reducedMotion;
    this.shakeIntensity = allowEffects ? 5.5 : 0;
    this.particleEngine.emitShieldBreak(this.birdX, this.birdY);
    this.spawnPopup(this.birdX, this.birdY - 28, 'SHIELD!', '#38bdf8');
    this.callbacks.onShieldChange(this.shieldsRemaining);
  }

  private triggerCollision(hitGroundImmediately: boolean): void {
    soundEngine.playHit();
    const allowEffects = this.settings.screenEffects && !this.reducedMotion;
    this.hitstopRemaining = allowEffects ? 0.055 : 0;
    this.flashAlpha = allowEffects ? 0.72 : 0;
    this.shakeIntensity = allowEffects ? 9 : 0;
    this.particleEngine.emitFeathers(this.birdX, this.birdY, 10, this.activeSkin);

    if (hitGroundImmediately) {
      this.particleEngine.emitSmokeExplosion(this.birdX, PLAYABLE_HEIGHT, 'ground');
      this.finalizeGameOver();
    } else {
      this.particleEngine.emitSmokeExplosion(this.birdX + 8, this.birdY, 'pipe');
      this.dying = true;
      this.dyingTimer = 0;
      this.birdVy = -2.2; // slight recoil pop before dropping
    }
  }

  private finalizeGameOver(): void {
    this.dying = false;
    this.state = 'GAME_OVER';
    const isNewBest = this.score > this.bestScore;
    const shouldSaveGhost =
      this.recordingGhostFrames.length >= 2 &&
      (isNewBest || (!this.bestGhost && this.score > 0 && this.score >= this.bestScore));

    if (isNewBest) {
      this.bestScore = this.score;
      this.saveBestScore(this.bestScore);
      soundEngine.playNewBest();
    }

    if (shouldSaveGhost) {
      this.recordingGhostFrames.push({
        t: this.runElapsed,
        y: this.birdY,
        r: this.birdRotation,
      });
      const ghostData: GhostRunData = {
        score: this.bestScore,
        skin: this.activeSkin.id,
        frames: this.recordingGhostFrames,
      };
      this.bestGhost = ghostData;
      saveBestGhost(ghostData);
    }

    this.callbacks.onGameOver({
      score: this.score,
      bestScore: this.bestScore,
      isNewBest,
      medal: getMedalForScore(this.score),
      coinsEarned: this.runCoins,
      totalCoins: this.totalCoins,
      distanceMeters: Math.round(this.runDistance),
    });
  }

  private updateClouds(dt60: number, speedMultiplier: number): void {
    for (const c of this.clouds) {
      c.x -= c.speed * speedMultiplier * dt60;
      if (c.x < -110) {
        c.x = this.virtualWidth + 70 + Math.random() * 50;
        c.y = 48 + Math.random() * 115;
      }
    }
  }


  private spawnPopup(x: number, y: number, text: string, color = '#ffffff'): void {
    for (const pop of this.popups) {
      if (pop.active) continue;
      pop.active = true;
      pop.x = x;
      pop.y = y;
      pop.vy = -1.15;
      pop.alpha = 1;
      pop.text = text;
      pop.color = color;
      break;
    }
  }

  private updatePopups(dt60: number): void {
    for (const pop of this.popups) {
      if (!pop.active) continue;
      pop.y += pop.vy * dt60;
      pop.alpha -= 0.032 * dt60;
      if (pop.alpha <= 0) {
        pop.active = false;
      }
    }
  }

  private getSkyColors() {
    if (this.skyBlend <= 1) {
      return {
        top: lerpColor('#5eb9c4', '#e88b5a', this.skyBlend),
        bottom: lerpColor('#93dce3', '#f5cb86', this.skyBlend),
        city: lerpColor('#9ad9c5', '#b9888c', this.skyBlend),
        bush: lerpColor('#76c877', '#679c5b', this.skyBlend),
        bushHighlight: lerpColor('#95df88', '#83b56c', this.skyBlend),
        cloudAlpha: lerp(0.95, 0.78, this.skyBlend),
        starAlpha: 0,
        windowAlpha: lerp(0, 0.45, this.skyBlend),
      };
    }
    const t = this.skyBlend - 1;
    return {
      top: lerpColor('#e88b5a', '#1b2646', t),
      bottom: lerpColor('#f5cb86', '#3d4c7a', t),
      city: lerpColor('#b9888c', '#2a3457', t),
      bush: lerpColor('#679c5b', '#31634a', t),
      bushHighlight: lerpColor('#83b56c', '#457c5e', t),
      cloudAlpha: lerp(0.78, 0.28, t),
      starAlpha: lerp(0, 0.85, t),
      windowAlpha: lerp(0.45, 0.9, t),
    };
  }

  private updateAmbientMotes(dt60: number): void {
    const kind = this.activeMap.ambientKind;
    if (kind === 'none') return;
    const w = Math.max(800, this.virtualWidth);
    for (const m of this.ambientMotes) {
      m.phase += 0.04 * dt60;
      if (kind === 'petals') {
        m.x -= (0.95 + Math.sin(m.phase) * 0.35) * dt60;
        m.y += (0.55 + Math.cos(m.phase * 0.7) * 0.2) * dt60;
      } else if (kind === 'snow') {
        m.x -= (0.5 + Math.sin(m.phase) * 0.3) * dt60;
        m.y += 0.85 * dt60;
      } else if (kind === 'bubbles') {
        m.x += Math.sin(m.phase) * 0.35 * dt60 - 0.35 * dt60;
        m.y -= (0.75 + m.size * 0.08) * dt60;
      } else if (kind === 'embers') {
        m.x -= (0.55 + Math.sin(m.phase) * 0.4) * dt60;
        m.y -= (0.8 + m.size * 0.1) * dt60;
      } else {
        // fireflies
        m.x += (Math.sin(m.phase) * 0.45 - 0.35) * dt60;
        m.y += Math.cos(m.phase * 0.9) * 0.35 * dt60;
      }

      if (m.x < -20) m.x = w + 16;
      if (m.x > w + 24) m.x = -12;
      if (m.y > PLAYABLE_HEIGHT + 12) m.y = -10;
      if (m.y < -14) m.y = PLAYABLE_HEIGHT - 8;
    }
  }

  private renderAmbientMotes(): void {
    const kind = this.activeMap.ambientKind;
    if (kind === 'none') return;
    const ctx = this.ctx;
    ctx.save();
    for (const m of this.ambientMotes) {
      if (kind === 'petals') {
        ctx.fillStyle = 'rgba(251, 207, 232, 0.85)';
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.phase);
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size + 1, m.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'snow') {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'bubbles') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
        ctx.fillStyle = 'rgba(224, 242, 254, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (kind === 'embers') {
        const flicker = 0.5 + 0.5 * Math.sin(m.phase * 2);
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.55 + flicker * 0.4).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const glow = 0.4 + 0.6 * Math.abs(Math.sin(m.phase * 1.4));
        ctx.fillStyle =
          this.activeMap.id === 'neon'
            ? `rgba(34, 211, 238, ${glow.toFixed(2)})`
            : `rgba(254, 240, 138, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private render(): void {
    const ctx = this.ctx;
    const dpr = this.canvas.width / this.viewportWidth;

    ctx.save();
    ctx.scale(dpr * this.scale, dpr * this.scale);

    // Apply decaying camera shake
    if (this.shakeIntensity > 0.1) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 1.4;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 1.4;
      ctx.translate(sx, sy);
    }

    const sky = this.getSkyColors();
    const w = this.virtualWidth;

    // 1-5. Map-themed Sky, Celestial, Clouds, Distant Silhouette & Foliage
    drawMapBackdrop(ctx, this.activeMap, {
      width: w,
      playableHeight: PLAYABLE_HEIGHT,
      elapsedTime: this.elapsedTime,
      cityOffset: this.cityOffset,
      bushOffset: this.bushOffset,
      clouds: this.clouds,
      stars: this.stars,
      meadowSkyOverride: sky,
    });

    // 5b. Ambient map motes (petals, snow, bubbles, embers, fireflies)
    this.renderAmbientMotes();

    // 6. Pipes
    for (const p of this.pipes) {
      drawMapPipe(ctx, this.activeMap, p.x, 0, PIPE_WIDTH, p.top, true, p.oscillates);
      const bottomY = p.top + p.gap;
      const bottomH = PLAYABLE_HEIGHT - bottomY;
      drawMapPipe(ctx, this.activeMap, p.x, bottomY, PIPE_WIDTH, bottomH, false, p.oscillates);
    }

    // 6b. Collectible gold coins
    for (const c of this.coins) {
      this.drawCoin(c);
    }

    // 7. Particles
    this.particleEngine.render(ctx);

    // 7b. Ghost Bird (best-run semi-transparent guide)
    this.drawGhostBird();

    // 8. Bird
    this.drawBird();

    // 9. Floating +1 score popups
    for (const pop of this.popups) {
      if (!pop.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.font = '700 18px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#543847';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // 10. Foreground scrolling terrain
    drawMapGround(
      ctx,
      this.activeMap,
      w,
      PLAYABLE_HEIGHT,
      GROUND_HEIGHT,
      this.groundOffset
    );

    // 11. Impact flash overlay
    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.flashAlpha.toFixed(2)})`;
      ctx.fillRect(-16, -16, w + 32, VIRTUAL_HEIGHT + 32);
    }

    ctx.restore();
  }

  private drawCoin(coin: CoinEntity): void {
    const ctx = this.ctx;
    const spinWidth = Math.max(0.28, Math.abs(Math.cos(this.elapsedTime * 4.5 + coin.phase)));
    const r = 11;

    ctx.save();
    ctx.translate(coin.x, coin.y);

    // Subtle soft glow halo
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(spinWidth, 1);

    // Outer gold coin
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#543847';
    ctx.stroke();

    // Inner bright face
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Inner vertical glint bar
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-1.5, -5, 3, 10);

    ctx.restore();
  }

  private drawBird(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(this.birdX, this.birdY);

    if (this.invulnTimer > 0 && Math.sin(this.elapsedTime * 30) < 0) {
      ctx.globalAlpha = 0.45;
    }

    // Protective Feather Shield aura ring when active
    if (this.shieldsRemaining > 0 && !this.dying && this.state !== 'GAME_OVER') {
      const pulse = 1 + Math.sin(this.elapsedTime * 4.5) * 0.04;
      const shieldRadius = (BIRD_RADIUS + 7) * pulse;
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, shieldRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (this.shieldsRemaining >= 2) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, shieldRadius + 4, this.elapsedTime * 1.6, this.elapsedTime * 1.6 + Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.rotate(this.birdRotation);
    ctx.scale(this.squashX, this.squashY);

    const wingOffset = Math.sin(this.wingPhase) * 4.5;
    const isBlinking = this.state === 'TITLE_MENU' && this.blinkTimer % 3.4 > 3.25;

    drawBirdSprite(ctx, this.activeSkin, {
      wingOffset,
      isBlinking,
      radius: BIRD_RADIUS,
    });

    ctx.restore();
  }

  private drawGhostBird(): void {
    if (
      !this.settings.ghostBird ||
      !this.bestGhost ||
      (this.state !== 'PLAYING' && this.state !== 'PAUSED') ||
      this.dying
    ) {
      return;
    }

    const sampled = sampleGhostFrame(
      this.bestGhost.frames,
      this.runElapsed,
      this.ghostCursor
    );
    if (!sampled) return;

    if (sampled.finished && !this.ghostPassedAnnounced && this.score >= this.bestGhost.score) {
      this.ghostPassedAnnounced = true;
      this.spawnPopup(this.birdX, Math.max(48, this.birdY - 34), 'PASSED BEST!', '#7dd3fc');
    }

    const ctx = this.ctx;
    const ghostSkin = getSkinById(this.bestGhost.skin);
    const ghostAlpha = 0.36 * sampled.fadeAlpha;
    if (ghostAlpha <= 0.02) return;

    ctx.save();
    ctx.globalAlpha = ghostAlpha;
    ctx.translate(this.birdX, sampled.y);

    // Subtle spectral outline halo so the ghost reads clearly over any sky
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, BIRD_RADIUS + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(sampled.r);
    const wingOffset = Math.sin(this.runElapsed * 12) * 4.2;
    drawBirdSprite(ctx, ghostSkin, {
      wingOffset,
      isBlinking: false,
      radius: BIRD_RADIUS,
    });
    ctx.restore();

    // Quiet "BEST" guide tag directly above ghost bird
    ctx.globalAlpha = 0.72 * sampled.fadeAlpha;
    ctx.font = '700 10px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#543847';
    ctx.strokeText('BEST', 0, -BIRD_RADIUS - 10);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('BEST', 0, -BIRD_RADIUS - 10);

    ctx.restore();
  }
}
