export type MapId =
  | 'meadow'
  | 'sakura'
  | 'glacier'
  | 'desert'
  | 'tropical'
  | 'aurora'
  | 'coral'
  | 'bamboo'
  | 'neon'
  | 'volcano';

export type MapSilhouetteKind =
  | 'city'
  | 'fuji'
  | 'alpine'
  | 'pyramids'
  | 'island'
  | 'fjord'
  | 'kelp'
  | 'karst'
  | 'cyber'
  | 'caldera';

export type MapFoliageKind =
  | 'bushes'
  | 'sakura'
  | 'pines'
  | 'dunes'
  | 'palms'
  | 'corals'
  | 'bamboo'
  | 'circuit'
  | 'rocks';

export type MapPipeStyle =
  | 'classic'
  | 'ice'
  | 'sandstone'
  | 'bamboo'
  | 'neon'
  | 'obsidian'
  | 'coral';

export type MapGroundStyle =
  | 'turf'
  | 'snow'
  | 'sand'
  | 'surf'
  | 'seabed'
  | 'moss'
  | 'grid'
  | 'magma';

export type MapAmbientKind =
  | 'none'
  | 'petals'
  | 'snow'
  | 'bubbles'
  | 'embers'
  | 'fireflies';

export interface GameMapDef {
  id: MapId;
  name: string;
  subtitle: string;
  unlockCoins: number;
  coinMultiplier: number;
  skyTop: string;
  skyBottom: string;
  celestialKind: 'none' | 'sun' | 'moon' | 'aurora' | 'caustics' | 'synthsun';
  celestialColor: string;
  cloudAlpha: number;
  cloudColor: string;
  starAlpha: number;
  silhouetteKind: MapSilhouetteKind;
  silhouetteColor: string;
  silhouetteAccent: string;
  foliageKind: MapFoliageKind;
  foliageColor: string;
  foliageHighlight: string;
  pipeStyle: MapPipeStyle;
  pipeBody: string;
  pipeHighlight: string;
  pipeShadow: string;
  pipeAccent: string;
  groundStyle: MapGroundStyle;
  groundBody: string;
  groundShadow: string;
  groundTop: string;
  groundStripe: string;
  ambientKind: MapAmbientKind;
}

const SELECTED_MAP_KEY = 'flappySelectedMap';
const UNLOCKED_MAPS_KEY = 'flappyUnlockedMaps';

export const GAME_MAPS: GameMapDef[] = [
  {
    id: 'meadow',
    name: 'Emerald Meadow',
    subtitle: 'Sunlit Skyline · Classic Turf',
    unlockCoins: 0,
    coinMultiplier: 1,
    skyTop: '#5eb9c4',
    skyBottom: '#93dce3',
    celestialKind: 'none',
    celestialColor: '#fef08a',
    cloudAlpha: 0.95,
    cloudColor: '#ffffff',
    starAlpha: 0,
    silhouetteKind: 'city',
    silhouetteColor: '#9ad9c5',
    silhouetteAccent: '#fde68a',
    foliageKind: 'bushes',
    foliageColor: '#76c877',
    foliageHighlight: '#95df88',
    pipeStyle: 'classic',
    pipeBody: '#73bf2e',
    pipeHighlight: '#9ce659',
    pipeShadow: '#558c22',
    pipeAccent: '#fef3c7',
    groundStyle: 'turf',
    groundBody: '#ded895',
    groundShadow: '#cbb968',
    groundTop: '#73bf2e',
    groundStripe: '#9ce659',
    ambientKind: 'none',
  },
  {
    id: 'sakura',
    name: 'Sakura Kyoto',
    subtitle: 'Mount Fuji · Cherry Blossoms',
    unlockCoins: 500,
    coinMultiplier: 2,
    skyTop: '#f5a9b8',
    skyBottom: '#fde2cf',
    celestialKind: 'sun',
    celestialColor: '#fff1d6',
    cloudAlpha: 0.85,
    cloudColor: '#fff5f7',
    starAlpha: 0,
    silhouetteKind: 'fuji',
    silhouetteColor: '#a78ba6',
    silhouetteAccent: '#fdf2f8',
    foliageKind: 'sakura',
    foliageColor: '#f472b6',
    foliageHighlight: '#fbcfe8',
    pipeStyle: 'classic',
    pipeBody: '#b94a5a',
    pipeHighlight: '#e07a8a',
    pipeShadow: '#872f3d',
    pipeAccent: '#fbcfe8',
    groundStyle: 'turf',
    groundBody: '#d9c69e',
    groundShadow: '#bfa87b',
    groundTop: '#7ca965',
    groundStripe: '#f9a8d4',
    ambientKind: 'petals',
  },
  {
    id: 'glacier',
    name: 'Alpine Glacier',
    subtitle: 'Snow Peaks · Crystal Ice',
    unlockCoins: 1200,
    coinMultiplier: 3,
    skyTop: '#3b82b8',
    skyBottom: '#bae6fd',
    celestialKind: 'sun',
    celestialColor: '#f8fafc',
    cloudAlpha: 0.82,
    cloudColor: '#f0f9ff',
    starAlpha: 0,
    silhouetteKind: 'alpine',
    silhouetteColor: '#6488a8',
    silhouetteAccent: '#f8fafc',
    foliageKind: 'pines',
    foliageColor: '#2d6a6b',
    foliageHighlight: '#7dd3c8',
    pipeStyle: 'ice',
    pipeBody: '#38bdf8',
    pipeHighlight: '#bae6fd',
    pipeShadow: '#0284c7',
    pipeAccent: '#f0f9ff',
    groundStyle: 'snow',
    groundBody: '#cbd5e1',
    groundShadow: '#94a3b8',
    groundTop: '#f8fafc',
    groundStripe: '#bae6fd',
    ambientKind: 'snow',
  },
  {
    id: 'desert',
    name: 'Sahara Mirage',
    subtitle: 'Golden Pyramids · Sun Dunes',
    unlockCoins: 2500,
    coinMultiplier: 4,
    skyTop: '#d97736',
    skyBottom: '#fde68a',
    celestialKind: 'sun',
    celestialColor: '#fffbeb',
    cloudAlpha: 0.45,
    cloudColor: '#fef3c7',
    starAlpha: 0,
    silhouetteKind: 'pyramids',
    silhouetteColor: '#c98a4b',
    silhouetteAccent: '#eab364',
    foliageKind: 'dunes',
    foliageColor: '#d49448',
    foliageHighlight: '#f0b86e',
    pipeStyle: 'sandstone',
    pipeBody: '#d4a359',
    pipeHighlight: '#f3cb85',
    pipeShadow: '#9c6e2f',
    pipeAccent: '#fef08a',
    groundStyle: 'sand',
    groundBody: '#e6c57a',
    groundShadow: '#c7a252',
    groundTop: '#eab85f',
    groundStripe: '#fde68a',
    ambientKind: 'none',
  },
  {
    id: 'tropical',
    name: 'Tropical Lagoon',
    subtitle: 'Palm Cove · Ocean Breeze',
    unlockCoins: 4000,
    coinMultiplier: 5,
    skyTop: '#0ea5e9',
    skyBottom: '#a7f3d0',
    celestialKind: 'sun',
    celestialColor: '#fef08a',
    cloudAlpha: 0.9,
    cloudColor: '#ffffff',
    starAlpha: 0,
    silhouetteKind: 'island',
    silhouetteColor: '#3b8c88',
    silhouetteAccent: '#14b8a6',
    foliageKind: 'palms',
    foliageColor: '#16a34a',
    foliageHighlight: '#4ade80',
    pipeStyle: 'bamboo',
    pipeBody: '#ca8a04',
    pipeHighlight: '#facc15',
    pipeShadow: '#854d0e',
    pipeAccent: '#86efac',
    groundStyle: 'surf',
    groundBody: '#f3d999',
    groundShadow: '#d9b96d',
    groundTop: '#38bdf8',
    groundStripe: '#e0f2fe',
    ambientKind: 'none',
  },
  {
    id: 'aurora',
    name: 'Aurora Fjord',
    subtitle: 'Northern Lights · Starry Cliffs',
    unlockCoins: 6500,
    coinMultiplier: 6,
    skyTop: '#0f172a',
    skyBottom: '#1e3a5f',
    celestialKind: 'aurora',
    celestialColor: '#34d399',
    cloudAlpha: 0.22,
    cloudColor: '#94a3b8',
    starAlpha: 0.92,
    silhouetteKind: 'fjord',
    silhouetteColor: '#1e293b',
    silhouetteAccent: '#fde047',
    foliageKind: 'pines',
    foliageColor: '#134e4a',
    foliageHighlight: '#2dd4bf',
    pipeStyle: 'ice',
    pipeBody: '#0d9488',
    pipeHighlight: '#5eead4',
    pipeShadow: '#115e59',
    pipeAccent: '#ccfbf1',
    groundStyle: 'snow',
    groundBody: '#334155',
    groundShadow: '#1e293b',
    groundTop: '#e2e8f0',
    groundStripe: '#99f6e4',
    ambientKind: 'snow',
  },
  {
    id: 'coral',
    name: 'Coral Abyss',
    subtitle: 'Sunlit Reef · Deep Currents',
    unlockCoins: 9500,
    coinMultiplier: 8,
    skyTop: '#0369a1',
    skyBottom: '#22d3ee',
    celestialKind: 'caustics',
    celestialColor: '#a5f3fc',
    cloudAlpha: 0.16,
    cloudColor: '#cffafe',
    starAlpha: 0,
    silhouetteKind: 'kelp',
    silhouetteColor: '#0e7490',
    silhouetteAccent: '#155e75',
    foliageKind: 'corals',
    foliageColor: '#f43f5e',
    foliageHighlight: '#fb923c',
    pipeStyle: 'coral',
    pipeBody: '#0f766e',
    pipeHighlight: '#2dd4bf',
    pipeShadow: '#134e4a',
    pipeAccent: '#fda4af',
    groundStyle: 'seabed',
    groundBody: '#e4c988',
    groundShadow: '#c7a964',
    groundTop: '#f3dc9f',
    groundStripe: '#fb7185',
    ambientKind: 'bubbles',
  },
  {
    id: 'bamboo',
    name: 'Bamboo Mist',
    subtitle: 'Jade Valleys · Paper Lanterns',
    unlockCoins: 13000,
    coinMultiplier: 10,
    skyTop: '#6b9b8a',
    skyBottom: '#d8ebd8',
    celestialKind: 'sun',
    celestialColor: '#fef9c3',
    cloudAlpha: 0.68,
    cloudColor: '#f0fdf4',
    starAlpha: 0,
    silhouetteKind: 'karst',
    silhouetteColor: '#5c8374',
    silhouetteAccent: '#fbbf24',
    foliageKind: 'bamboo',
    foliageColor: '#3f7d4d',
    foliageHighlight: '#6ab06e',
    pipeStyle: 'bamboo',
    pipeBody: '#4d9a4a',
    pipeHighlight: '#84cc6c',
    pipeShadow: '#2f6b32',
    pipeAccent: '#fef08a',
    groundStyle: 'moss',
    groundBody: '#9c8c6b',
    groundShadow: '#7d6e50',
    groundTop: '#589c4f',
    groundStripe: '#84cc6c',
    ambientKind: 'fireflies',
  },
  {
    id: 'neon',
    name: 'Neon Skyline',
    subtitle: 'Synthwave Horizon · Cyber Grid',
    unlockCoins: 16500,
    coinMultiplier: 12,
    skyTop: '#1e113a',
    skyBottom: '#7c2d6e',
    celestialKind: 'synthsun',
    celestialColor: '#fb7185',
    cloudAlpha: 0.14,
    cloudColor: '#f0abfc',
    starAlpha: 0.8,
    silhouetteKind: 'cyber',
    silhouetteColor: '#17112e',
    silhouetteAccent: '#22d3ee',
    foliageKind: 'circuit',
    foliageColor: '#291a4a',
    foliageHighlight: '#e879f9',
    pipeStyle: 'neon',
    pipeBody: '#1e1b4b',
    pipeHighlight: '#22d3ee',
    pipeShadow: '#0f0c29',
    pipeAccent: '#f472b6',
    groundStyle: 'grid',
    groundBody: '#160f2e',
    groundShadow: '#0b071a',
    groundTop: '#e879f9',
    groundStripe: '#22d3ee',
    ambientKind: 'fireflies',
  },
  {
    id: 'volcano',
    name: 'Volcanic Caldera',
    subtitle: 'Molten Spires · Rising Embers',
    unlockCoins: 20000,
    coinMultiplier: 15,
    skyTop: '#2b1018',
    skyBottom: '#b93822',
    celestialKind: 'moon',
    celestialColor: '#fed7aa',
    cloudAlpha: 0.28,
    cloudColor: '#7f1d1d',
    starAlpha: 0.35,
    silhouetteKind: 'caldera',
    silhouetteColor: '#261418',
    silhouetteAccent: '#fb923c',
    foliageKind: 'rocks',
    foliageColor: '#3b1f24',
    foliageHighlight: '#ea580c',
    pipeStyle: 'obsidian',
    pipeBody: '#372b30',
    pipeHighlight: '#6b535c',
    pipeShadow: '#1e1619',
    pipeAccent: '#fb923c',
    groundStyle: 'magma',
    groundBody: '#271a1d',
    groundShadow: '#170f11',
    groundTop: '#4a2b29',
    groundStripe: '#f97316',
    ambientKind: 'embers',
  },
];

export function getMapById(id: MapId): GameMapDef {
  return GAME_MAPS.find((m) => m.id === id) ?? GAME_MAPS[0];
}

export function loadUnlockedMaps(): MapId[] {
  try {
    const raw = localStorage.getItem(UNLOCKED_MAPS_KEY);
    if (!raw) return ['meadow'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['meadow'];
    const validIds = new Set(GAME_MAPS.map((m) => m.id));
    const filtered = parsed.filter((id): id is MapId => validIds.has(id));
    if (!filtered.includes('meadow')) filtered.unshift('meadow');
    return filtered;
  } catch {
    return ['meadow'];
  }
}

export function saveUnlockedMaps(maps: MapId[]): void {
  try {
    localStorage.setItem(UNLOCKED_MAPS_KEY, JSON.stringify(maps));
  } catch {
    // Ignore storage errors
  }
}

export function loadSelectedMap(): MapId {
  try {
    const unlocked = loadUnlockedMaps();
    const raw = localStorage.getItem(SELECTED_MAP_KEY) as MapId | null;
    if (raw && unlocked.includes(raw) && GAME_MAPS.some((m) => m.id === raw)) {
      return raw;
    }
    return 'meadow';
  } catch {
    return 'meadow';
  }
}

export function saveSelectedMap(id: MapId): void {
  try {
    localStorage.setItem(SELECTED_MAP_KEY, id);
  } catch {
    // Ignore storage errors
  }
}
