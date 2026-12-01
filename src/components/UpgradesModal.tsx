import { Coins, Feather, Shield, X } from 'lucide-react';
import {
  getUpgradeCost,
  POWER_UPGRADES,
  PowerUpgradeDef,
  PowerUpgradeId,
  PowerUpgradeLevels,
} from '../game/upgrades';
import { CoinIcon } from './CoinIcon';

interface UpgradesModalProps {
  totalCoins: number;
  upgrades: PowerUpgradeLevels;
  onUpgrade: (def: PowerUpgradeDef) => void;
  onClose: () => void;
}

function UpgradeIcon({ id }: { id: PowerUpgradeId }) {
  switch (id) {
    case 'shield':
      return <Shield className="h-5 w-5" aria-hidden="true" />;
    case 'glide':
      return <Feather className="h-5 w-5" aria-hidden="true" />;
    case 'coinBoost':
      return <Coins className="h-5 w-5" aria-hidden="true" />;
  }
}

export function UpgradesModal({
  totalCoins,
  upgrades,
  onUpgrade,
  onClose,
}: UpgradesModalProps) {
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#1f171b]/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrades-heading"
    >
      <div className="animate-modal-pop flex max-h-[90vh] w-full max-w-[520px] flex-col gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-5 shadow-[0_6px_0_#543847]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#b5a358] pb-3">
          <div>
            <h2 id="upgrades-heading" className="font-display text-2xl font-bold text-[#543847] sm:text-3xl">
              Power Upgrades
            </h2>
            <p className="text-xs font-semibold text-[#6b5344]">
              Permanent flight perks active on every bird
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-base font-bold text-[#543847] tabular-nums">
              <CoinIcon size={20} />
              <span>{totalCoins}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close upgrades"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#d0c678] text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Upgrades List */}
        <div className="flex flex-col gap-2.5 overflow-y-auto pr-0.5">
          {POWER_UPGRADES.map((def) => {
            const level = upgrades[def.id];
            const isMax = level >= def.maxLevel;
            const nextCost = getUpgradeCost(def, level);
            const canAfford = nextCost !== null && totalCoins >= nextCost;
            const activeEffect =
              level > 0 ? def.levelEffects[level - 1] : 'Not unlocked yet';
            const nextEffect =
              !isMax ? def.levelEffects[level] : 'Maximum power reached';

            return (
              <div
                key={def.id}
                className="flex flex-col gap-2.5 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-[#543847] text-white"
                    style={{ backgroundColor: def.accentColor }}
                  >
                    <UpgradeIcon id={def.id} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate font-display text-base font-bold text-[#543847]">
                        {def.name}
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#543847] tabular-nums">
                        Lv {level}/{def.maxLevel}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs font-medium text-[#6b5344]">
                      {def.description}
                    </p>

                    {/* 3-Step Level Bars */}
                    <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`h-2 flex-1 rounded-sm border border-[#543847] ${
                            level >= step ? 'bg-[#73bf2e]' : 'bg-[#ded895]'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="mt-1.5 text-[11px] font-semibold text-[#543847]">
                      <span>{activeEffect}</span>
                      {!isMax && (
                        <>
                          <span aria-hidden="true"> · Next: </span>
                          <span className="text-[#785e47]">{nextEffect}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isMax || !canAfford}
                  onClick={() => onUpgrade(def)}
                  className={`min-h-[42px] shrink-0 cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] px-4 py-2 font-display text-xs font-bold transition-transform duration-150 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60 ${
                    isMax
                      ? 'bg-[#73bf2e] text-white'
                      : canAfford
                        ? 'bg-[#e86101] text-white hover:bg-[#ff7714]'
                        : 'bg-[#bdb372] text-[#543847]'
                  }`}
                >
                  {isMax ? 'Maxed' : `Upgrade · ${nextCost}`}
                </button>
              </div>
            );
          })}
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
