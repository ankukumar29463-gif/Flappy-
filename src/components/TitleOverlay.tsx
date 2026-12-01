import { Map as MapIcon, ShoppingBag, Trophy, Zap } from 'lucide-react';
import { CoinIcon } from './CoinIcon';

interface TitleOverlayProps {
  bestScore: number;
  totalCoins: number;
  activeMapName: string;
  onStart: () => void;
  onOpenMaps: () => void;
  onOpenShop: () => void;
  onOpenUpgrades: () => void;
  onOpenLeaderboard: () => void;
}

export function TitleOverlay({
  bestScore,
  totalCoins,
  activeMapName,
  onStart,
  onOpenMaps,
  onOpenShop,
  onOpenUpgrades,
  onOpenLeaderboard,
}: TitleOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between px-4 py-8 sm:py-12">
      {/* Calm top spacer + Bespoke SVG Title Lockup */}
      <div className="mt-4 flex flex-col items-center gap-3 text-center sm:mt-8">
        <svg
          className="h-auto w-[280px] max-w-[82vw] drop-shadow-[0_6px_0_rgba(84,56,71,0.35)] sm:w-[370px]"
          viewBox="0 0 380 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Flappy Bird"
        >
          {/* Decorative wing crest behind lockup */}
          <path
            d="M32 44C14 36 10 20 22 14C34 8 48 22 52 38"
            fill="#fff9d6"
            stroke="#543847"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M348 44C366 36 370 20 358 14C346 8 332 22 328 38"
            fill="#fff9d6"
            stroke="#543847"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Main title plate */}
          <text
            x="190"
            y="58"
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="50"
            letterSpacing="1.5"
            fill="#543847"
            stroke="#543847"
            strokeWidth="12"
            strokeLinejoin="round"
            transform="translate(0, 4)"
          >
            FLAPPY
          </text>
          <text
            x="190"
            y="58"
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="50"
            letterSpacing="1.5"
            fill="#f8e71c"
            stroke="#543847"
            strokeWidth="8"
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            FLAPPY
          </text>

          <text
            x="190"
            y="100"
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="40"
            letterSpacing="3"
            fill="#543847"
            stroke="#543847"
            strokeWidth="10"
            strokeLinejoin="round"
            transform="translate(0, 3)"
          >
            BIRD
          </text>
          <text
            x="190"
            y="100"
            textAnchor="middle"
            fontFamily="Fredoka, system-ui, sans-serif"
            fontWeight="700"
            fontSize="40"
            letterSpacing="3"
            fill="#ffffff"
            stroke="#543847"
            strokeWidth="7"
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            BIRD
          </text>
        </svg>

        <div className="flex items-center gap-3 font-score arcade-text-stroke text-lg font-bold tracking-wide text-[#fef08a] tabular-nums">
          {bestScore > 0 && (
            <>
              <span>Best · {bestScore}</span>
              <span aria-hidden="true" className="text-white/80">·</span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5">
            <CoinIcon size={18} />
            <span>{totalCoins.toLocaleString()}</span>
          </span>
          <span aria-hidden="true" className="text-white/80">·</span>
          <span>{activeMapName}</span>
        </div>
      </div>

      {/* Center-bottom primary CTA + secondary buttons + single flat control-hint line */}
      <div className="mb-12 flex flex-col items-center gap-3.5 sm:mb-14">
        <button
          type="button"
          onClick={onStart}
          className="pointer-events-auto min-h-[48px] cursor-pointer whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#e86101] px-10 py-3 font-display text-xl font-bold tracking-wide text-white shadow-[0_5px_0_#543847] transition-transform duration-150 hover:bg-[#ff7714] active:translate-y-[3px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Start Game
        </button>

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMaps}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-4 py-2 font-display text-base font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <MapIcon className="h-4 w-4" aria-hidden="true" />
            <span>Maps</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-4 py-2 font-display text-base font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Shop</span>
          </button>

          <button
            type="button"
            onClick={onOpenUpgrades}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-4 py-2 font-display text-base font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            <span>Powers</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#ded895] px-4 py-2 font-display text-base font-bold text-[#543847] shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Leaderboard</span>
          </button>
        </div>

        <p className="rounded bg-[#543847]/70 px-3 py-1 text-center text-xs font-semibold tracking-wide text-[#fef9e7] sm:text-sm">
          Space / Up / Click Flap <span aria-hidden="true">·</span> Esc Pause <span aria-hidden="true">·</span> M Mute
        </p>
      </div>
    </div>
  );
}
