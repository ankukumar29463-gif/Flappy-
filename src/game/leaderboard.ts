import { BirdSkinId, MedalTier } from './types';

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface LeaderboardEntry {
  rank: number;
  clientId: string;
  playerName: string;
  score: number;
  skin: BirdSkinId;
  medal: MedalTier;
  updatedAt: number;
}

export interface DailyLeaderboardResponse {
  dateKey: string;
  entries: LeaderboardEntry[];
}

const CLIENT_ID_KEY = 'flappyClientId';
const PLAYER_NAME_KEY = 'flappyPlayerName';

export function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(CLIENT_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `fb_${crypto.randomUUID().replace(/-/g, '')}`
        : `fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return `fb_${Date.now().toString(36)}_guest`;
  }
}

export function loadPlayerName(): string {
  try {
    const raw = localStorage.getItem(PLAYER_NAME_KEY);
    const trimmed = raw?.trim();
    return trimmed && trimmed.length <= 18 ? trimmed : 'Player';
  } catch {
    return 'Player';
  }
}

export function savePlayerName(name: string): string {
  const sanitized = name
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
  const finalName = sanitized || 'Player';
  try {
    localStorage.setItem(PLAYER_NAME_KEY, finalName);
  } catch {
    // Ignore storage errors
  }
  return finalName;
}

export async function fetchDailyLeaderboard(
  dateKey = getTodayDateKey()
): Promise<DailyLeaderboardResponse> {
  const res = await fetch(
    `/api/leaderboard/daily?date=${encodeURIComponent(dateKey)}`,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }
  );
  if (!res.ok) {
    throw new Error('Could not load daily leaderboard');
  }
  return (await res.json()) as DailyLeaderboardResponse;
}

export async function submitDailyScore(params: {
  playerName: string;
  score: number;
  skin: BirdSkinId;
  dateKey?: string;
}): Promise<DailyLeaderboardResponse> {
  const clientId = getOrCreateClientId();
  const dateKey = params.dateKey ?? getTodayDateKey();

  const res = await fetch('/api/leaderboard/daily', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      clientId,
      playerName: params.playerName,
      score: params.score,
      skin: params.skin,
      dateKey,
    }),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? 'Could not submit score');
  }
  return (await res.json()) as DailyLeaderboardResponse;
}
