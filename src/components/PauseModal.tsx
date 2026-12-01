interface PauseModalProps {
  score: number;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseModal({ score, onResume, onRestart, onTitle }: PauseModalProps) {
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#1f171b]/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-heading"
    >
      <div className="animate-modal-pop flex w-full max-w-[320px] flex-col items-center gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-6 shadow-[0_6px_0_#543847]">
        <div className="text-center">
          <h2 id="pause-heading" className="font-display text-3xl font-bold text-[#543847]">
            Paused
          </h2>
          <p className="mt-1 text-sm font-semibold text-[#785e47] tabular-nums">
            Current Score · {score}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[44px] w-full cursor-pointer whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#73bf2e] px-5 py-2.5 font-display text-lg font-bold text-white shadow-[0_4px_0_#543847] transition-transform duration-150 hover:bg-[#82cf3a] active:translate-y-[2px] active:shadow-[0_2px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] w-full cursor-pointer whitespace-nowrap rounded-lg border-[3px] border-[#543847] bg-[#e86101] px-5 py-2 font-display text-base font-bold text-white shadow-[0_3px_0_#543847] transition-transform duration-150 hover:bg-[#ff7714] active:translate-y-[2px] active:shadow-[0_1px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
          >
            Restart
          </button>

          <button
            type="button"
            onClick={onTitle}
            className="min-h-[44px] w-full cursor-pointer whitespace-nowrap rounded-lg border-2 border-[#543847] bg-[#d0c678] px-5 py-2 font-display text-sm font-bold text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
}
