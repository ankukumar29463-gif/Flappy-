import { Check, ShoppingBag, Trophy, Zap } from 'lucide-react';
import { GameSummary } from '../game/types';
import { CoinIcon } from './CoinIcon';
import { MedalBadge } from './MedalBadge';

interface GameOverModalProps {
  summary: GameSummary;
  playerName: string;
  scoreSubmitting: boolean;
  scoreSubmitted: boolean;
  submitError: string | null;
  onPlayerNameChange: (name: string) => void;
  onSubmitScore: () => void;
  onRestart: () => void;
  onOpenShop: () => void;
  onOpenUpgrades: () => void;
  onOpenLeaderboard: () => void;
  onTitle: () => void;
}

export function GameOverModal({
  summary,
  playerName,
  scoreSubmitting,
  scoreSubmitted,
  submitError,
  onPlayerNameChange,
  onSubmitScore,
  onRestart,
  onOpenShop,
  onOpenUpgrades,
  onOpenLeaderboard,
  onTitle,
}: GameOverModalProps) {
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#1f171b]/35 px-4 py-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-heading"
    >
      <div className="animate-modal-pop flex max-h-[95vh] w-full max-w-[410px] flex-col items-center gap-4 overflow-y-auto">
        <h2
          id="game-over-heading"
          className="font-display arcade-text-stroke text-4xl font-bold tracking-wide text-[#ff9f1c] sm:text-5xl"
        >
          Game Over
        </h2>

        {/* Classic parchment scorecard */}
        <div className="w-full rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-4 shadow-[0_6px_0_#543847]">
          <div className="flex items-center justify-between gap-4 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-4">
            {/* Medal */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-bold tracking-wider text-[#785e47]">MEDAL</span>
              <MedalBadge tier={summary.medal} />
            </div>

            {/* Score & Best */}
            <div className="flex flex-col items-end gap-2.5 text-right">
              <div>
                <div className="text-xs font-bold tracking-wider text-[#785e47]">SCORE</div>
                <div className="font-score arcade-text-stroke text-3xl font-bold leading-none text-white tabular-nums">
                  {summary.score}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-end gap-1.5">
                  {summary.isNewBest && (
                    <span className="rounded bg-[#dc2626] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      NEW
                    </span>
                  )}
                  <span className="text-xs font-bold tracking-wider text-[#785e47]">BEST</span>
                </div>
                <div className="font-score arcade-text-stroke mt-0.5 text-3xl font-bold leading-none text-[#fef08a] tabular-nums">
                  {summary.bestScore}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between px-1 text-sm font-bold text-[#543847] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <CoinIcon size={17} />
              <span>+{summary.coinsEarned.toLocaleString()} this run</span>
            </span>
            <span>{summary.distanceMeters.toLocaleString()}m flown</span>
            <span>Bank · {summary.totalCoins.toLocaleString()}</span>
          </div>

          {/* Daily Global Leaderboard Submit Row */}
          {summary.score > 0 && (
            <div className="mt-3 border-t-2 border-[#b5a358] pt-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={playerName}
                  maxLength={18}
                  disabled={scoreSubmitting || scoreSubmitted}
                  onChange={(e) => onPlayerNameChange(e.target.value)}
                  placeholder="Your name"
                  aria-label="Player name for daily leaderboard"
                  className="min-h-[42px] min-w-0 flex-1 rounded-md border-2 border-[#543847] bg-[#f4efc2] px-3 py-1.5 font-display text-sm font-bold text-[#543847] placeholder:text-[#8a754c] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#e86101] disabled:opacity-75"
                />

                <button
                  type="button"
                  disabled={scoreSubmitting || scoreSubmitted || playerName.trim().length === 0}
                  onClick={onSubmitScore}
                  className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-[#543847] px-3.5 py-1.5 font-display text-xs font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                    scoreSubmitted
                      ? 'bg-[#73bf2e] text-white'
                      : 'bg-[#e86101] text-white hover:bg-[#ff7714]'
                  }`}
                >
                  {scoreSubmitted ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Posted</span>
                    </>
                  ) : scoreSubmitting ? (
                    <span>Posting...</span>
                  ) : (
                    <span>Post Score</span>
                  )}
                </button>
              </div>
              {submitError && (
                <p className="mt-1.5 text-xs font-bold text-[#991b1b]">{submitError}</p>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[48px] w-full cursor-pointer whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#e86101] px-5 py-2.5 font-display text-lg font-bold tracking-wide text-white shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#ff7714] active:translate-y-[2px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Play Again
          </button>

          <div className="grid w-full grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onOpenShop}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-2.5 py-2 font-display text-sm font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Shop</span>
            </button>

            <button
              type="button"
              onClick={onOpenUpgrades}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-2.5 py-2 font-display text-sm font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847]"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>Powers</span>
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-2.5 py-2 font-display text-sm font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847]"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span>Ranks</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onTitle}
            className="min-h-[44px] w-full cursor-pointer whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#d0c678] px-3 py-2 font-display text-sm font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#c5b964] active:translate-y-[2px] active:shadow-[0_2px_0_#543847]"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
