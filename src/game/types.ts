export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type MedalTier =
  | 'NONE'
  | 'BRONZE'
  | 'SILVER'
  | 'GOLD'
  | 'PLATINUM'
  | 'DIAMOND'
  | 'CROWN';

export type BirdSkinId =
  | 'sunny'
  | 'ruby'
  | 'azure'
  | 'emerald'
  | 'raven'
  | 'phoenix'
  | 'sparrow'
  | 'kingfisher'
  | 'robin'
  | 'toucan'
  | 'owl'
  | 'eagle';

export type BirdSkinCategory = 'classic' | 'real';

export interface BirdSkin {
  id: BirdSkinId;
  name: string;
  category: BirdSkinCategory;
  speciesNote?: string;
  price: number;
  bodyColor: string;
  bellyColor: string;
  wingColor: string;
  beakTop: string;
  beakBottom: string;
  eyeColor?: string;
  crestColor?: string;
  sparkOnFlap?: boolean;
}

export interface GameSummary {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  medal: MedalTier;
  coinsEarned: number;
  totalCoins: number;
  distanceMeters: number;
}

export interface PipeEntity {
  x: number;
  baseTop: number;
  top: number;
  gap: number;
  passed: boolean;
  oscillates: boolean;
  oscPhase: number;
  oscAmp: number;
  oscSpeed: number;
}

export interface CoinEntity {
  x: number;
  y: number;
  baseY: number;
  phase: number;
  collected: boolean;
  bobSpeed: number;
}

export interface CloudEntity {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

export interface ParticleEntity {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  strokeColor: string | null;
  kind: 'feather' | 'puff' | 'spark' | 'debris' | 'smoke' | 'confetti';
  rotation: number;
  vRot: number;
  spinPhase: number;
  spinSpeed: number;
  gravity: number;
  drag: number;
  growRate: number;
}

export interface ScorePopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  alpha: number;
  text: string;
  color: string;
}

export function getMedalForScore(score: number): MedalTier {
  if (score >= 100) return 'CROWN';
  if (score >= 75) return 'DIAMOND';
  if (score >= 50) return 'PLATINUM';
  if (score >= 35) return 'GOLD';
  if (score >= 20) return 'SILVER';
  if (score >= 10) return 'BRONZE';
  return 'NONE';
}
