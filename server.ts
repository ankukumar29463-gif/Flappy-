import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

interface LeaderboardRecord {
  clientId: string;
  playerName: string;
  score: number;
  skin: string;
  medal: string;
  dateKey: string;
  updatedAt: number;
}

interface LeaderboardStore {
  entries: LeaderboardRecord[];
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'leaderboard.json');
const ALLOWED_SKINS = new Set([
  'sunny',
  'ruby',
  'azure',
  'emerald',
  'raven',
  'phoenix',
  'sparrow',
  'kingfisher',
  'robin',
  'toucan',
  'owl',
  'eagle',
]);
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const CLIENT_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

function getUtcDateKey(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 86_400_000);
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMedalForScore(score: number): string {
  if (score >= 100) return 'CROWN';
  if (score >= 75) return 'DIAMOND';
  if (score >= 50) return 'PLATINUM';
  if (score >= 35) return 'GOLD';
  if (score >= 20) return 'SILVER';
  if (score >= 10) return 'BRONZE';
  return 'NONE';
}

function ensureStorePath(): void {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid leaderboard store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStore(): LeaderboardStore {
  try {
    ensureStorePath();
    if (!fs.existsSync(STORE_PATH)) {
      return { entries: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LeaderboardStore>;
    if (!Array.isArray(parsed.entries)) {
      return { entries: [] };
    }
    return { entries: parsed.entries };
  } catch {
    return { entries: [] };
  }
}

function writeStore(store: LeaderboardStore): void {
  ensureStorePath();
  const cutoffDate = getUtcDateKey(-7);
  const pruned: LeaderboardStore = {
    entries: store.entries.filter((entry) => entry.dateKey >= cutoffDate),
  };
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(pruned, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function sanitizePlayerName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 1 || cleaned.length > 18) return null;
  return cleaned;
}

function isAllowedDateKey(dateKey: string): boolean {
  if (!DATE_REGEX.test(dateKey)) return false;
  const validKeys = new Set([
    getUtcDateKey(-1),
    getUtcDateKey(0),
    getUtcDateKey(1),
  ]);
  return validKeys.has(dateKey);
}

function getTopTenForDate(entries: LeaderboardRecord[], dateKey: string) {
  return entries
    .filter((entry) => entry.dateKey === dateKey)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.updatedAt - b.updatedAt;
    })
    .slice(0, 10)
    .map((entry, idx) => ({
      rank: idx + 1,
      clientId: entry.clientId,
      playerName: entry.playerName,
      score: entry.score,
      skin: entry.skin,
      medal: entry.medal,
      updatedAt: entry.updatedAt,
    }));
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '16kb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON payload' });
      return;
    }
    next(err);
  });

  app.get('/api/leaderboard/daily', (req: Request, res: Response) => {
    const requestedDate =
      typeof req.query.date === 'string' && DATE_REGEX.test(req.query.date)
        ? req.query.date
        : getUtcDateKey(0);

    const store = readStore();
    const entries = getTopTenForDate(store.entries, requestedDate);

    res.json({
      dateKey: requestedDate,
      entries,
    });
  });

  app.post('/api/leaderboard/daily', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const clientId = typeof body.clientId === 'string' ? body.clientId : '';
    if (!CLIENT_ID_REGEX.test(clientId)) {
      res.status(400).json({ error: 'Invalid client identifier' });
      return;
    }

    const playerName = sanitizePlayerName(body.playerName);
    if (!playerName) {
      res.status(400).json({ error: 'Player name must be 1 to 18 characters' });
      return;
    }

    const score = body.score;
    if (typeof score !== 'number' || !Number.isInteger(score) || score < 1 || score > 9999) {
      res.status(400).json({ error: 'Score must be a positive integer' });
      return;
    }

    const skin = typeof body.skin === 'string' && ALLOWED_SKINS.has(body.skin) ? body.skin : 'sunny';
    const dateKey =
      typeof body.dateKey === 'string' && isAllowedDateKey(body.dateKey)
        ? body.dateKey
        : getUtcDateKey(0);

    const store = readStore();
    const now = Date.now();
    const existingIndex = store.entries.findIndex(
      (entry) => entry.dateKey === dateKey && entry.clientId === clientId
    );

    if (existingIndex >= 0) {
      const existing = store.entries[existingIndex];
      if (score > existing.score) {
        store.entries[existingIndex] = {
          clientId,
          playerName,
          score,
          skin,
          medal: getMedalForScore(score),
          dateKey,
          updatedAt: now,
        };
      } else {
        store.entries[existingIndex] = {
          ...existing,
          playerName,
          skin,
        };
      }
    } else {
      store.entries.push({
        clientId,
        playerName,
        score,
        skin,
        medal: getMedalForScore(score),
        dateKey,
        updatedAt: now,
      });
    }

    writeStore(store);

    const entries = getTopTenForDate(store.entries, dateKey);
    res.status(201).json({
      dateKey,
      entries,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
