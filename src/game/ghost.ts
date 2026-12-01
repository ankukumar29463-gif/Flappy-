import { BirdSkinId } from './types';

export interface GhostFrame {
  t: number;
  y: number;
  r: number;
}

export interface GhostRunData {
  score: number;
  skin: BirdSkinId;
  frames: GhostFrame[];
}

const GHOST_STORAGE_KEY = 'flappyBestGhost';
const MAX_GHOST_FRAMES = 6000; // ~5 minutes at 20Hz

export function loadBestGhost(): GhostRunData | null {
  try {
    const raw = localStorage.getItem(GHOST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      score?: unknown;
      skin?: unknown;
      frames?: unknown;
    };
    if (
      typeof parsed.score !== 'number' ||
      !Number.isFinite(parsed.score) ||
      !Array.isArray(parsed.frames) ||
      parsed.frames.length < 2
    ) {
      return null;
    }

    const frames: GhostFrame[] = [];
    for (const item of parsed.frames) {
      if (
        Array.isArray(item) &&
        item.length >= 3 &&
        typeof item[0] === 'number' &&
        typeof item[1] === 'number' &&
        typeof item[2] === 'number'
      ) {
        frames.push({ t: item[0], y: item[1], r: item[2] });
      }
    }

    if (frames.length < 2) return null;

    return {
      score: Math.max(0, Math.floor(parsed.score)),
      skin: typeof parsed.skin === 'string' ? (parsed.skin as BirdSkinId) : 'sunny',
      frames,
    };
  } catch {
    return null;
  }
}

export function saveBestGhost(data: GhostRunData): void {
  try {
    const trimmed = data.frames.slice(0, MAX_GHOST_FRAMES);
    const compactFrames = trimmed.map((f) => [
      Math.round(f.t * 100) / 100,
      Math.round(f.y * 10) / 10,
      Math.round(f.r * 100) / 100,
    ]);
    localStorage.setItem(
      GHOST_STORAGE_KEY,
      JSON.stringify({
        score: data.score,
        skin: data.skin,
        frames: compactFrames,
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearBestGhost(): void {
  try {
    localStorage.removeItem(GHOST_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function sampleGhostFrame(
  frames: GhostFrame[],
  t: number,
  cursorRef: { index: number }
): { y: number; r: number; finished: boolean; fadeAlpha: number } | null {
  if (frames.length < 2) return null;

  const last = frames[frames.length - 1];
  if (t >= last.t) {
    const over = t - last.t;
    if (over >= 0.45) {
      return null;
    }
    return {
      y: last.y,
      r: last.r,
      finished: true,
      fadeAlpha: Math.max(0, 1 - over / 0.45),
    };
  }

  let idx = cursorRef.index;
  if (idx >= frames.length - 1) idx = frames.length - 2;
  if (idx < 0) idx = 0;

  while (idx < frames.length - 2 && frames[idx + 1].t < t) {
    idx++;
  }
  while (idx > 0 && frames[idx].t > t) {
    idx--;
  }
  cursorRef.index = idx;

  const a = frames[idx];
  const b = frames[idx + 1];
  const span = b.t - a.t;
  const alpha = span > 0.0001 ? Math.max(0, Math.min(1, (t - a.t) / span)) : 0;

  return {
    y: a.y + (b.y - a.y) * alpha,
    r: a.r + (b.r - a.r) * alpha,
    finished: false,
    fadeAlpha: 1,
  };
}
