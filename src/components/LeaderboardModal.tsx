import { RefreshCw, Trophy, X } from 'lucide-react';
import { getOrCreateClientId, LeaderboardEntry } from '../game/leaderboard';
import { getSkinById } from '../game/shop';

interface LeaderboardModalProps {
  dateKey: string;
  entries: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onClose: () => void;
}

const RANK_ACCENTS: Record<number, string> = {
  1: '#facc15',
  2: '#e2e8f0',
  3: '#d97742',
};

const MEDAL_LABELS: Record<string, string> = {
  BRONZE: 'Bronze',
  SILVER: 'Silver',
  GOLD: 'Gold',
  PLATINUM: 'Platinum',
  DIAMOND: 'Diamond',
  CROWN: 'Crown',
};

export function LeaderboardModal({
  dateKey,
  entries,
  loading,
  error,
  onRefresh,
  onClose,
}: LeaderboardModalProps) {
  const currentClientId = getOrCreateClientId();

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#1f171b]/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-heading"
    >
      <div className="animate-modal-pop flex max-h-[90vh] w-full max-w-[500px] flex-col gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-5 shadow-[0_6px_0_#543847]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#b5a358] pb-3">
          <div>
            <h2
              id="leaderboard-heading"
              className="font-display text-2xl font-bold text-[#543847] sm:text-3xl"
            >
              Daily Top 10
            </h2>
            <p className="text-xs font-semibold text-[#6b5344]">
              {dateKey} <span aria-hidden="true">·</span> Global rankings
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh leaderboard"
              title="Refresh"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#d0c678] text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close leaderboard"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#d0c678] text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex min-h-[240px] flex-col gap-2 overflow-y-auto pr-0.5">
          {loading && entries.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
              <RefreshCw className="h-6 w-6 animate-spin text-[#543847]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#6b5344]">Loading daily scores...</p>
            </div>
          ) : error ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-6 text-center">
              <p className="text-sm font-bold text-[#991b1b]">{error}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] bg-[#ded895] px-4 py-1.5 font-display text-xs font-bold text-[#543847] hover:bg-[#eae4ab]"
              >
                Try Again
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-8 text-center">
              <Trophy className="h-8 w-8 text-[#785e47]" aria-hidden="true" />
              <div className="font-display text-lg font-bold text-[#543847]">
                No scores posted today
              </div>
              <p className="max-w-[260px] text-xs font-semibold text-[#6b5344]">
                Complete a run and submit your score on the Game Over screen to claim #1.
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const isSelf = entry.clientId === currentClientId;
              const skin = getSkinById(entry.skin);
              const rankBg = RANK_ACCENTS[entry.rank];
              const medalLabel = MEDAL_LABELS[entry.medal];

              return (
                <div
                  key={`${entry.clientId}-${entry.rank}`}
                  className={`flex items-center justify-between gap-3 rounded-lg border-2 px-3.5 py-2.5 ${
                    isSelf
                      ? 'border-[#543847] bg-[#f4efc2]'
                      : 'border-[#b5a358] bg-[#d0c678]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[#543847] font-display text-sm font-bold text-[#543847] tabular-nums"
                      style={{ backgroundColor: rankBg ?? '#ded895' }}
                    >
                      {entry.rank}
                    </span>

                    <span
                      className="h-4 w-4 shrink-0 rounded-full border-2 border-[#543847]"
                      style={{ backgroundColor: skin.bodyColor }}
                      title={skin.name}
                      aria-hidden="true"
                    />

                    <div className="min-w-0">
                      <div className="truncate font-display text-base font-bold text-[#543847]">
                        {entry.playerName}
                        {isSelf && (
                          <span className="ml-1.5 text-xs font-semibold text-[#6b5344]">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-[#6b5344]">
                        {skin.name}
                        {medalLabel && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{medalLabel}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="font-score arcade-text-stroke shrink-0 text-2xl font-bold text-white tabular-nums">
                    {entry.score}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] w-full cursor-pointer whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#e86101] px-6 py-2.5 font-display text-lg font-bold text-white shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#ff7714] active:translate-y-[2px] active:shadow-[0_2px_0_#543847]"
        >
          Done
        </button>
      </div>
    </div>
  );
}
