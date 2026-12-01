import { useEffect, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { drawBirdSprite } from '../game/birdRenderer';
import { BIRD_SKINS } from '../game/shop';
import { soundEngine } from '../game/sound';
import { BirdSkin, BirdSkinCategory, BirdSkinId } from '../game/types';
import { CoinIcon } from './CoinIcon';

interface ShopModalProps {
  totalCoins: number;
  unlockedSkins: BirdSkinId[];
  equippedSkin: BirdSkinId;
  onBuyOrEquip: (skin: BirdSkin) => void;
  onClose: () => void;
}

type ShopFilter = 'all' | BirdSkinCategory;

function BirdPreviewCanvas({ skin }: { skin: BirdSkin }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 76;
    const height = 56;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    // Slight left offset so longer real-bird beaks (Toucan, Kingfisher) & tails fit comfortably
    ctx.translate(33, 30);
    ctx.scale(1.08, 1.08);
    drawBirdSprite(ctx, skin, {
      wingOffset: -1.5,
      isBlinking: false,
      radius: 16,
    });
    ctx.restore();
  }, [skin]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 76, height: 56 }}
      className="block shrink-0"
      aria-hidden="true"
    />
  );
}

const FILTER_TABS: Array<{ id: ShopFilter; label: string }> = [
  { id: 'all', label: 'All Birds' },
  { id: 'real', label: 'Real Birds' },
  { id: 'classic', label: 'Classic' },
];

export function ShopModal({
  totalCoins,
  unlockedSkins,
  equippedSkin,
  onBuyOrEquip,
  onClose,
}: ShopModalProps) {
  const [filter, setFilter] = useState<ShopFilter>('all');

  const visibleSkins =
    filter === 'all'
      ? BIRD_SKINS
      : BIRD_SKINS.filter((skin) => skin.category === filter);

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#1f171b]/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-heading"
    >
      <div className="animate-modal-pop flex max-h-[90vh] w-full max-w-[580px] flex-col gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-5 shadow-[0_6px_0_#543847]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#b5a358] pb-3">
          <h2 id="shop-heading" className="font-display text-2xl font-bold text-[#543847] sm:text-3xl">
            Bird Shop
          </h2>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-base font-bold text-[#543847] tabular-nums">
              <CoinIcon size={20} />
              <span>{totalCoins.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#d0c678] text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-1.5 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-1"
          role="tablist"
          aria-label="Bird category filter"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] flex-1 cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-display text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847] sm:text-sm ${
                  active
                    ? 'border-2 border-[#543847] bg-[#f4efc2] text-[#543847]'
                    : 'border-2 border-transparent text-[#6b5344] hover:text-[#543847]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Birds Grid */}
        <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-0.5 sm:grid-cols-3">
          {visibleSkins.map((skin) => {
            const isOwned = unlockedSkins.includes(skin.id);
            const isEquipped = equippedSkin === skin.id;
            const canAfford = totalCoins >= skin.price;

            return (
              <div
                key={skin.id}
                className={`flex flex-col items-center justify-between gap-2 rounded-lg border-2 p-3 transition-colors duration-150 ${
                  isEquipped
                    ? 'border-[#543847] bg-[#f4efc2]'
                    : 'border-[#b5a358] bg-[#d0c678]'
                }`}
              >
                <div className="relative flex h-14 w-full items-center justify-center">
                  <BirdPreviewCanvas skin={skin} />
                  <button
                    type="button"
                    onClick={() => soundEngine.playBirdCall(skin.id, 'full')}
                    aria-label={`Hear ${skin.name} bird call`}
                    title={`Hear ${skin.name}`}
                    className="absolute right-0 top-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border-2 border-[#543847] bg-[#f4efc2] text-[#543847] transition-colors duration-150 hover:bg-white active:translate-y-[1px]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="w-full text-center">
                  <div className="truncate font-display text-sm font-bold leading-tight text-[#543847]">
                    {skin.name}
                  </div>
                  {skin.speciesNote && (
                    <div className="mt-0.5 truncate text-[11px] font-medium text-[#785e47]">
                      {skin.speciesNote}
                    </div>
                  )}
                  <div className="mt-0.5 text-xs font-semibold text-[#6b5344] tabular-nums">
                    {isEquipped
                      ? 'Equipped'
                      : isOwned
                        ? 'Owned'
                        : `${skin.price.toLocaleString()} Coins`}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isOwned && !canAfford}
                  onClick={() => onBuyOrEquip(skin)}
                  className={`min-h-[40px] w-full cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] px-2.5 py-1.5 font-display text-xs font-bold transition-transform duration-150 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50 ${
                    isEquipped
                      ? 'bg-[#73bf2e] text-white'
                      : isOwned
                        ? 'bg-[#ded895] text-[#543847] hover:bg-[#eae4ab]'
                        : canAfford
                          ? 'bg-[#e86101] text-white hover:bg-[#ff7714]'
                          : 'bg-[#bdb372] text-[#543847]'
                  }`}
                >
                  {isEquipped
                    ? 'Selected'
                    : isOwned
                      ? 'Equip'
                      : `Buy · ${skin.price.toLocaleString()}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
