import { BirdSkin, BirdSkinId } from './types';

const COINS_STORAGE_KEY = 'flappyCoins';
const UNLOCKED_SKINS_KEY = 'flappyUnlockedSkins';
const EQUIPPED_SKIN_KEY = 'flappyEquippedSkin';

export const BIRD_SKINS: BirdSkin[] = [
  {
    id: 'sunny',
    name: 'Sunny Classic',
    category: 'classic',
    speciesNote: 'Arcade Original',
    price: 0,
    bodyColor: '#f8e71c',
    bellyColor: '#f5a623',
    wingColor: '#fff9d6',
    beakTop: '#e86101',
    beakBottom: '#c94900',
  },
  {
    id: 'ruby',
    name: 'Ruby Cardinal',
    category: 'classic',
    speciesNote: 'Classic Skin',
    price: 500,
    bodyColor: '#ef4444',
    bellyColor: '#b91c1c',
    wingColor: '#fee2e2',
    beakTop: '#f59e0b',
    beakBottom: '#d97706',
    crestColor: '#dc2626',
  },
  {
    id: 'sparrow',
    name: 'House Sparrow',
    category: 'real',
    speciesNote: 'Real Bird · Songbird',
    price: 1500,
    bodyColor: '#8d6e53',
    bellyColor: '#f3ead8',
    wingColor: '#6b4f3a',
    beakTop: '#5c4a3e',
    beakBottom: '#3f3128',
  },
  {
    id: 'azure',
    name: 'Azure Jay',
    category: 'classic',
    speciesNote: 'Classic Skin',
    price: 3500,
    bodyColor: '#3b82f6',
    bellyColor: '#1d4ed8',
    wingColor: '#dbeafe',
    beakTop: '#f59e0b',
    beakBottom: '#b45309',
    crestColor: '#2563eb',
  },
  {
    id: 'kingfisher',
    name: 'Common Kingfisher',
    category: 'real',
    speciesNote: 'Real Bird · River Diver',
    price: 7500,
    bodyColor: '#0891b2',
    bellyColor: '#ea580c',
    wingColor: '#0284c7',
    beakTop: '#1e293b',
    beakBottom: '#c2410c',
  },
  {
    id: 'emerald',
    name: 'Emerald Finch',
    category: 'classic',
    speciesNote: 'Classic Skin',
    price: 15000,
    bodyColor: '#10b981',
    bellyColor: '#047857',
    wingColor: '#d1fae5',
    beakTop: '#fbbf24',
    beakBottom: '#d97706',
  },
  {
    id: 'robin',
    name: 'European Robin',
    category: 'real',
    speciesNote: 'Real Bird · Garden Bird',
    price: 28000,
    bodyColor: '#7c6248',
    bellyColor: '#ea580c',
    wingColor: '#66503a',
    beakTop: '#3f3128',
    beakBottom: '#29201a',
  },
  {
    id: 'raven',
    name: 'Midnight Raven',
    category: 'classic',
    speciesNote: 'Classic Skin',
    price: 48000,
    bodyColor: '#334155',
    bellyColor: '#1e293b',
    wingColor: '#94a3b8',
    beakTop: '#e2e8f0',
    beakBottom: '#94a3b8',
    eyeColor: '#fef08a',
  },
  {
    id: 'toucan',
    name: 'Toco Toucan',
    category: 'real',
    speciesNote: 'Real Bird · Canopy Flyer',
    price: 75000,
    bodyColor: '#18181b',
    bellyColor: '#fafafa',
    wingColor: '#27272a',
    beakTop: '#fb923c',
    beakBottom: '#facc15',
    eyeColor: '#38bdf8',
  },
  {
    id: 'owl',
    name: 'Barn Owl',
    category: 'real',
    speciesNote: 'Real Bird · Night Hunter',
    price: 110000,
    bodyColor: '#d4a373',
    bellyColor: '#fdfaf4',
    wingColor: '#c89666',
    beakTop: '#e7d8c9',
    beakBottom: '#cbb59d',
  },
  {
    id: 'phoenix',
    name: 'Royal Phoenix',
    category: 'classic',
    speciesNote: 'Classic Skin',
    price: 150000,
    bodyColor: '#fb923c',
    bellyColor: '#dc2626',
    wingColor: '#fef08a',
    beakTop: '#facc15',
    beakBottom: '#ca8a04',
    crestColor: '#facc15',
    sparkOnFlap: true,
  },
  {
    id: 'eagle',
    name: 'Bald Eagle',
    category: 'real',
    speciesNote: 'Real Bird · Apex Raptor',
    price: 200000,
    bodyColor: '#4a3222',
    bellyColor: '#3b271a',
    wingColor: '#3b271a',
    beakTop: '#facc15',
    beakBottom: '#ca8a04',
    eyeColor: '#fef08a',
  },
];

export function getSkinById(id: BirdSkinId): BirdSkin {
  return BIRD_SKINS.find((s) => s.id === id) ?? BIRD_SKINS[0];
}

export function loadCoins(): number {
  try {
    const raw = localStorage.getItem(COINS_STORAGE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveCoins(amount: number): void {
  try {
    localStorage.setItem(COINS_STORAGE_KEY, String(Math.max(0, Math.floor(amount))));
  } catch {
    // Ignore storage errors
  }
}

export function loadUnlockedSkins(): BirdSkinId[] {
  try {
    const raw = localStorage.getItem(UNLOCKED_SKINS_KEY);
    if (!raw) return ['sunny'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['sunny'];
    const validIds = new Set(BIRD_SKINS.map((s) => s.id));
    const filtered = parsed.filter((id): id is BirdSkinId => validIds.has(id));
    if (!filtered.includes('sunny')) filtered.unshift('sunny');
    return filtered;
  } catch {
    return ['sunny'];
  }
}

export function saveUnlockedSkins(skins: BirdSkinId[]): void {
  try {
    localStorage.setItem(UNLOCKED_SKINS_KEY, JSON.stringify(skins));
  } catch {
    // Ignore storage errors
  }
}

export function loadEquippedSkin(): BirdSkinId {
  try {
    const raw = localStorage.getItem(EQUIPPED_SKIN_KEY) as BirdSkinId | null;
    if (raw && BIRD_SKINS.some((s) => s.id === raw)) {
      return raw;
    }
    return 'sunny';
  } catch {
    return 'sunny';
  }
}

export function saveEquippedSkin(id: BirdSkinId): void {
  try {
    localStorage.setItem(EQUIPPED_SKIN_KEY, id);
  } catch {
    // Ignore storage errors
  }
}
