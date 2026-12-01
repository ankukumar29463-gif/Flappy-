export type PowerUpgradeId = 'shield' | 'glide' | 'coinBoost';

export type PowerUpgradeLevels = Record<PowerUpgradeId, number>;

export interface PowerUpgradeDef {
  id: PowerUpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[];
  levelEffects: string[];
  accentColor: string;
}

const UPGRADES_STORAGE_KEY = 'flappyPowerUpgrades';

export const POWER_UPGRADES: PowerUpgradeDef[] = [
  {
    id: 'shield',
    name: 'Feather Shield',
    description: 'Absorbs obstacle impacts mid-flight without ending your run.',
    maxLevel: 3,
    costs: [30, 70, 130],
    levelEffects: [
      '1 Shield per run',
      '1 Shield · Extended recovery',
      '2 Shields per run',
    ],
    accentColor: '#0284c7',
  },
  {
    id: 'glide',
    name: 'Wing Mastery',
    description: 'Lighter wing gravity and tighter collision forgiveness.',
    maxLevel: 3,
    costs: [25, 60, 115],
    levelEffects: [
      '-4% gravity pull',
      '-8% gravity · Tighter hitbox',
      '-12% gravity · Pro hitbox',
    ],
    accentColor: '#73bf2e',
  },
  {
    id: 'coinBoost',
    name: 'Golden Luck',
    description: 'Gives collected coins a chance to award double value.',
    maxLevel: 3,
    costs: [35, 80, 140],
    levelEffects: [
      '25% chance for +2 coins',
      '50% chance for +2 coins',
      '100% guaranteed +2 coins',
    ],
    accentColor: '#ca8a04',
  },
];

export const DEFAULT_UPGRADES: PowerUpgradeLevels = {
  shield: 0,
  glide: 0,
  coinBoost: 0,
};

export function loadPowerUpgrades(): PowerUpgradeLevels {
  try {
    const raw = localStorage.getItem(UPGRADES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_UPGRADES };
    const parsed = JSON.parse(raw) as Partial<Record<PowerUpgradeId, unknown>>;
    return {
      shield: clampLevel(parsed.shield),
      glide: clampLevel(parsed.glide),
      coinBoost: clampLevel(parsed.coinBoost),
    };
  } catch {
    return { ...DEFAULT_UPGRADES };
  }
}

export function savePowerUpgrades(levels: PowerUpgradeLevels): void {
  try {
    localStorage.setItem(UPGRADES_STORAGE_KEY, JSON.stringify(levels));
  } catch {
    // Ignore storage errors
  }
}

export function getUpgradeCost(def: PowerUpgradeDef, currentLevel: number): number | null {
  if (currentLevel >= def.maxLevel) return null;
  return def.costs[currentLevel] ?? null;
}

function clampLevel(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(3, Math.floor(val)));
}
