import { useEffect, useRef } from 'react';
import { Lock, X } from 'lucide-react';
import { drawMapBackdrop, drawMapGround, drawMapPipe } from '../game/mapRenderer';
import { GAME_MAPS, GameMapDef, MapId } from '../game/maps';
import { CoinIcon } from './CoinIcon';

interface MapModalProps {
  totalCoins: number;
  unlockedMaps: MapId[];
  selectedMap: MapId;
  onBuyOrSelectMap: (map: GameMapDef) => void;
  onClose: () => void;
}

const PREVIEW_CLOUDS = [
  { x: 46, y: 34, scale: 0.6, speed: 0.25 },
  { x: 180, y: 42, scale: 0.55, speed: 0.3 },
];

const PREVIEW_STARS = [
  { x: 0.14, y: 0.18, r: 1.2, phase: 0.2 },
  { x: 0.29, y: 0.34, r: 1.0, phase: 1.1 },
  { x: 0.45, y: 0.14, r: 1.4, phase: 2.0 },
  { x: 0.62, y: 0.28, r: 1.1, phase: 2.9 },
  { x: 0.84, y: 0.16, r: 1.3, phase: 3.7 },
];

function MapPreviewCanvas({ map, locked }: { map: GameMapDef; locked: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 244;
    const h = 114;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    ctx.save();
    ctx.scale(dpr, dpr);

    const scale = 0.34;
    const virtualW = w / scale;
    const playableH = 282;

    ctx.scale(scale, scale);
    drawMapBackdrop(ctx, map, {
      width: virtualW,
      playableHeight: playableH,
      elapsedTime: 1.4,
      cityOffset: 0,
      bushOffset: 0,
      clouds: PREVIEW_CLOUDS,
      stars: PREVIEW_STARS,
    });

    drawMapPipe(ctx, map, virtualW * 0.68, 0, 54, 96, true, false);
    drawMapPipe(ctx, map, virtualW * 0.68, 190, 54, playableH - 190, false, false);

    drawMapGround(ctx, map, virtualW, playableH, 54, 0);
    ctx.restore();
  }, [map]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: 114 }}
        className={`block rounded-md border-2 border-[#543847] transition-opacity ${
          locked ? 'opacity-70' : 'opacity-100'
        }`}
        aria-hidden="true"
      />
      {locked && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-[#1f171b]/25"
          aria-hidden="true"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#543847] bg-[#ded895]/95 text-[#543847]">
            <Lock className="h-4 w-4" />
          </div>
        </div>
      )}
    </div>
  );
}

export function MapModal({
  totalCoins,
  unlockedMaps,
  selectedMap,
  onBuyOrSelectMap,
  onClose,
}: MapModalProps) {
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#1f171b]/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="maps-heading"
    >
      <div className="animate-modal-pop flex max-h-[90vh] w-full max-w-[640px] flex-col gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-5 shadow-[0_6px_0_#543847]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#b5a358] pb-3">
          <div>
            <h2
              id="maps-heading"
              className="font-display text-2xl font-bold text-[#543847] sm:text-3xl"
            >
              World Maps
            </h2>
            <p className="text-xs font-semibold text-[#6b5344]">
              10 scenic worlds · Higher worlds multiply coin drops
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-base font-bold text-[#543847] tabular-nums">
              <CoinIcon size={20} />
              <span>{totalCoins.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close maps"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#d0c678] text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 10 Maps Grid */}
        <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-0.5 sm:grid-cols-2">
          {GAME_MAPS.map((map) => {
            const isOwned = unlockedMaps.includes(map.id);
            const isSelected = selectedMap === map.id;
            const canAfford = totalCoins >= map.unlockCoins;

            return (
              <div
                key={map.id}
                className={`flex flex-col justify-between gap-2.5 rounded-lg border-2 p-3 transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#543847] bg-[#f4efc2]'
                    : 'border-[#b5a358] bg-[#d0c678]'
                }`}
              >
                <MapPreviewCanvas map={map} locked={!isOwned} />

                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold leading-tight text-[#543847]">
                      {map.name}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-medium text-[#6b5344]">
                      {map.subtitle}
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-[#543847] tabular-nums">
                      {isOwned
                        ? `${map.coinMultiplier}× Coins`
                        : `${map.unlockCoins.toLocaleString()} Coins · ${map.coinMultiplier}× Drops`}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!isOwned && !canAfford}
                    onClick={() => onBuyOrSelectMap(map)}
                    className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] px-3.5 py-1.5 font-display text-xs font-bold transition-transform duration-150 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? 'bg-[#73bf2e] text-white'
                        : isOwned
                          ? 'bg-[#ded895] text-[#543847] hover:bg-[#eae4ab]'
                          : canAfford
                            ? 'bg-[#e86101] text-white hover:bg-[#ff7714]'
                            : 'bg-[#bdb372] text-[#543847]'
                    }`}
                  >
                    {isSelected
                      ? 'Selected'
                      : isOwned
                        ? 'Fly Here'
                        : `Unlock · ${map.unlockCoins.toLocaleString()}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
