import { useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { BirdSoundMode, DifficultyMode, GameSettings, SkyTheme } from '../game/settings';

interface SettingsModalProps {
  settings: GameSettings;
  muted: boolean;
  birdVolume: number;
  fxVolume: number;
  bestScore: number;
  onUpdateSettings: (next: GameSettings) => void;
  onChangeBirdVolume: (volume: number) => void;
  onChangeFxVolume: (volume: number) => void;
  onPreviewBirdSound: (mode?: BirdSoundMode) => void;
  onPreviewFxSound: () => void;
  onToggleMute: () => void;
  onResetBestScore: () => void;
  onClose: () => void;
}

const DIFFICULTY_OPTIONS: Array<{ value: DifficultyMode; label: string }> = [
  { value: 'relaxed', label: 'Relaxed' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'hardcore', label: 'Hardcore' },
];

const SKY_OPTIONS: Array<{ value: SkyTheme; label: string }> = [
  { value: 'dynamic', label: 'Dynamic' },
  { value: 'day', label: 'Day' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'night', label: 'Night' },
];

const SOUND_OPTIONS: Array<{ value: BirdSoundMode; label: string }> = [
  { value: 'classic', label: 'Classic' },
  { value: 'natural', label: 'Bird Sound' },
];

export function SettingsModal({
  settings,
  muted,
  birdVolume,
  fxVolume,
  bestScore,
  onUpdateSettings,
  onChangeBirdVolume,
  onChangeFxVolume,
  onPreviewBirdSound,
  onPreviewFxSound,
  onToggleMute,
  onResetBestScore,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#1f171b]/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-heading"
    >
      <div className="animate-modal-pop flex max-h-[90vh] w-full max-w-[440px] flex-col gap-4 rounded-xl border-[3px] border-[#543847] bg-[#ded895] p-5 shadow-[0_6px_0_#543847]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#b5a358] pb-3">
          <h2 id="settings-heading" className="font-display text-2xl font-bold text-[#543847] sm:text-3xl">
            Settings
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#d0c678] text-[#543847] transition-colors duration-150 hover:bg-[#c5b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#543847]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Settings Controls */}
        <div className="flex flex-col gap-4 overflow-y-auto pr-0.5">
          {/* Difficulty */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-[#6b5344]">DIFFICULTY</span>
            <div className="grid grid-cols-3 gap-2 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-1.5">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const active = settings.difficulty === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ ...settings, difficulty: opt.value })
                    }
                    className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 font-display text-sm font-bold transition-colors duration-150 ${
                      active
                        ? 'border-2 border-[#543847] bg-[#e86101] text-white'
                        : 'border-2 border-transparent text-[#543847] hover:bg-[#ded895]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sky Theme */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold tracking-wider text-[#6b5344]">SKY THEME</span>
            <div className="grid grid-cols-4 gap-1.5 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-1.5">
              {SKY_OPTIONS.map((opt) => {
                const active = settings.skyTheme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ ...settings, skyTheme: opt.value })
                    }
                    className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 font-display text-xs font-bold transition-colors duration-150 sm:text-sm ${
                      active
                        ? 'border-2 border-[#543847] bg-[#73bf2e] text-white'
                        : 'border-2 border-transparent text-[#543847] hover:bg-[#ded895]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bird Sound & Volume Controls */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-[#6b5344]">BIRD SOUND</span>
              <button
                type="button"
                disabled={muted || birdVolume === 0}
                onClick={() => onPreviewBirdSound()}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border-2 border-[#543847] bg-[#f4efc2] px-2.5 py-1 font-display text-xs font-bold text-[#543847] transition-colors duration-150 hover:bg-[#ffffff] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Test Call</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-1.5">
              {SOUND_OPTIONS.map((opt) => {
                const active = settings.birdSound === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ ...settings, birdSound: opt.value });
                      if (opt.value === 'natural' && !muted && birdVolume > 0) {
                        onPreviewBirdSound(opt.value);
                      }
                    }}
                    className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 font-display text-xs font-bold transition-colors duration-150 sm:text-sm ${
                      active
                        ? 'border-2 border-[#543847] bg-[#e86101] text-white'
                        : 'border-2 border-transparent text-[#543847] hover:bg-[#ded895]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="bird-volume-slider"
                    className="font-display text-sm font-bold text-[#543847]"
                  >
                    Bird Volume
                  </label>
                  <span className="font-display text-xs font-bold text-[#543847] tabular-nums">
                    {muted ? 'Muted' : `${birdVolume}%`}
                  </span>
                </div>
                <input
                  id="bird-volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  disabled={muted}
                  value={birdVolume}
                  aria-label="Bird volume"
                  onChange={(e) => onChangeBirdVolume(Number(e.target.value))}
                  onPointerUp={(e) => {
                    if (!muted && Number(e.currentTarget.value) > 0) {
                      onPreviewBirdSound();
                    }
                  }}
                  onKeyUp={(e) => {
                    if (!muted && Number(e.currentTarget.value) > 0) {
                      onPreviewBirdSound();
                    }
                  }}
                  className="h-9 w-full cursor-pointer accent-[#e86101] disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              <div className="h-[1px] bg-[#b5a358]" />

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fx-volume-slider"
                    className="font-display text-sm font-bold text-[#543847]"
                  >
                    Game FX Volume
                  </label>
                  <span className="font-display text-xs font-bold text-[#543847] tabular-nums">
                    {muted ? 'Muted' : `${fxVolume}%`}
                  </span>
                </div>
                <input
                  id="fx-volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  disabled={muted}
                  value={fxVolume}
                  aria-label="Game FX volume"
                  onChange={(e) => onChangeFxVolume(Number(e.target.value))}
                  onPointerUp={(e) => {
                    if (!muted && Number(e.currentTarget.value) > 0) {
                      onPreviewFxSound();
                    }
                  }}
                  onKeyUp={(e) => {
                    if (!muted && Number(e.currentTarget.value) > 0) {
                      onPreviewFxSound();
                    }
                  }}
                  className="h-9 w-full cursor-pointer accent-[#73bf2e] disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-2.5 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-sm font-bold text-[#543847]">Sound Effects</div>
                <div className="text-xs font-medium text-[#6b5344]">Wing flaps, bird calls, and FX</div>
              </div>
              <button
                type="button"
                onClick={onToggleMute}
                className={`inline-flex min-h-[40px] min-w-[96px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border-2 border-[#543847] px-3 py-1.5 font-display text-xs font-bold transition-colors duration-150 ${
                  !muted
                    ? 'bg-[#73bf2e] text-white'
                    : 'bg-[#ded895] text-[#543847]'
                }`}
              >
                {muted ? (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    <span>Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>On</span>
                  </>
                )}
              </button>
            </div>

            <div className="h-[1px] bg-[#b5a358]" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-sm font-bold text-[#543847]">
                  Screen Shake & Flash
                </div>
                <div className="text-xs font-medium text-[#6b5344]">
                  Camera impact shake and flash
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    screenEffects: !settings.screenEffects,
                  })
                }
                className={`min-h-[40px] min-w-[96px] cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] px-3 py-1.5 font-display text-xs font-bold transition-colors duration-150 ${
                  settings.screenEffects
                    ? 'bg-[#73bf2e] text-white'
                    : 'bg-[#ded895] text-[#543847]'
                }`}
              >
                {settings.screenEffects ? 'On' : 'Off'}
              </button>
            </div>

            <div className="h-[1px] bg-[#b5a358]" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-sm font-bold text-[#543847]">
                  Ghost Bird
                </div>
                <div className="text-xs font-medium text-[#6b5344]">
                  Replay your best run as a guide
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    ghostBird: !settings.ghostBird,
                  })
                }
                className={`min-h-[40px] min-w-[96px] cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] px-3 py-1.5 font-display text-xs font-bold transition-colors duration-150 ${
                  settings.ghostBird
                    ? 'bg-[#73bf2e] text-white'
                    : 'bg-[#ded895] text-[#543847]'
                }`}
              >
                {settings.ghostBird ? 'On' : 'Off'}
              </button>
            </div>
          </div>

          {/* Reset Best Score */}
          <div className="flex items-center justify-between gap-3 rounded-lg border-2 border-[#b5a358] bg-[#d0c678] p-3">
            <div>
              <div className="font-display text-sm font-bold text-[#543847]">Best Score</div>
              <div className="text-xs font-semibold text-[#6b5344] tabular-nums">
                Current record · {bestScore}
              </div>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                disabled={bestScore === 0}
                onClick={() => setConfirmReset(true)}
                className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] bg-[#ded895] px-3.5 py-1.5 font-display text-xs font-bold text-[#543847] transition-colors duration-150 hover:bg-[#eae4ab] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset Score
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetBestScore();
                    setConfirmReset(false);
                  }}
                  className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] bg-[#dc2626] px-3 py-1.5 font-display text-xs font-bold text-white hover:bg-[#ef4444]"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md border-2 border-[#543847] bg-[#ded895] px-3 py-1.5 font-display text-xs font-bold text-[#543847] hover:bg-[#eae4ab]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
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
