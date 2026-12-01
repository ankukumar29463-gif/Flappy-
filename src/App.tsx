import { useCallback, useEffect, useRef, useState } from 'react';
import { Bird, Pause, Settings, Shield, Volume2, VolumeX } from 'lucide-react';
import { CoinIcon } from './components/CoinIcon';
import { GameOverModal } from './components/GameOverModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MapModal } from './components/MapModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TitleOverlay } from './components/TitleOverlay';
import { UpgradesModal } from './components/UpgradesModal';
import { FlappyEngine } from './game/engine';
import {
  fetchDailyLeaderboard,
  getTodayDateKey,
  LeaderboardEntry,
  loadPlayerName,
  savePlayerName,
  submitDailyScore,
} from './game/leaderboard';
import {
  GameMapDef,
  getMapById,
  loadSelectedMap,
  loadUnlockedMaps,
  MapId,
  saveSelectedMap,
  saveUnlockedMaps,
} from './game/maps';
import { GameSettings, loadSettings, saveSettings } from './game/settings';
import {
  loadCoins,
  loadEquippedSkin,
  loadUnlockedSkins,
  saveCoins,
  saveEquippedSkin,
  saveUnlockedSkins,
} from './game/shop';
import { soundEngine } from './game/sound';
import { BirdSkin, BirdSkinId, GameState, GameSummary } from './game/types';
import {
  getUpgradeCost,
  loadPowerUpgrades,
  PowerUpgradeDef,
  PowerUpgradeLevels,
  savePowerUpgrades,
} from './game/upgrades';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<FlappyEngine | null>(null);
  const gameOverAtRef = useRef<number>(0);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(0);
  const [runCoins, setRunCoins] = useState<number>(0);
  const [totalCoins, setTotalCoins] = useState<number>(() => loadCoins());
  const [unlockedSkins, setUnlockedSkins] = useState<BirdSkinId[]>(() => loadUnlockedSkins());
  const [equippedSkin, setEquippedSkin] = useState<BirdSkinId>(() => loadEquippedSkin());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [playerName, setPlayerName] = useState<string>(() => loadPlayerName());
  const [scoreSubmitting, setScoreSubmitting] = useState<boolean>(false);
  const [scoreSubmitted, setScoreSubmitted] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [leaderboardDate, setLeaderboardDate] = useState<string>(() => getTodayDateKey());
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  const [upgrades, setUpgrades] = useState<PowerUpgradeLevels>(() => loadPowerUpgrades());
  const [shieldsRemaining, setShieldsRemaining] = useState<number>(0);
  const [unlockedMaps, setUnlockedMaps] = useState<MapId[]>(() => loadUnlockedMaps());
  const [selectedMap, setSelectedMap] = useState<MapId>(() => loadSelectedMap());

  const [mapsOpen, setMapsOpen] = useState<boolean>(false);
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [upgradesOpen, setUpgradesOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState<boolean>(false);

  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [birdVolume, setBirdVolume] = useState<number>(() => soundEngine.getBirdVolume());
  const [fxVolume, setFxVolume] = useState<number>(() => soundEngine.getFxVolume());

  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;
  const modalOpenRef = useRef<boolean>(false);
  modalOpenRef.current =
    mapsOpen || shopOpen || upgradesOpen || settingsOpen || leaderboardOpen;

  const refreshLeaderboard = useCallback(async () => {
    const today = getTodayDateKey();
    setLeaderboardLoading(true);
    setLeaderboardError(null);
    try {
      const data = await fetchDailyLeaderboard(today);
      setLeaderboardDate(data.dateKey);
      setLeaderboardEntries(data.entries);
    } catch (err) {
      setLeaderboardError(
        err instanceof Error ? err.message : 'Unable to reach leaderboard server'
      );
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  const startGame = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setMapsOpen(false);
    setShopOpen(false);
    setUpgradesOpen(false);
    setSettingsOpen(false);
    setLeaderboardOpen(false);
    setScoreSubmitted(false);
    setSubmitError(null);
    setSummary(null);
    setScore(0);
    setRunCoins(0);
    setGameState('PLAYING');
    engine.startNewGame();
  }, []);

  const pauseGame = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || gameStateRef.current !== 'PLAYING') return;
    soundEngine.playClick();
    engine.setState('PAUSED');
    setGameState('PAUSED');
  }, []);

  const resumeGame = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || gameStateRef.current !== 'PAUSED') return;
    soundEngine.playClick();
    engine.setState('PLAYING');
    setGameState('PLAYING');
  }, []);

  const goToTitle = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    soundEngine.playClick();
    setMapsOpen(false);
    setShopOpen(false);
    setUpgradesOpen(false);
    setSettingsOpen(false);
    setLeaderboardOpen(false);
    setSummary(null);
    setScore(0);
    setRunCoins(0);
    setBestScore(engine.getBestScore());
    engine.returnToTitle();
    setGameState('TITLE_MENU');
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleOpenMaps = useCallback(() => {
    soundEngine.playClick();
    setShopOpen(false);
    setUpgradesOpen(false);
    setSettingsOpen(false);
    setLeaderboardOpen(false);
    setMapsOpen(true);
  }, []);

  const handleCloseMaps = useCallback(() => {
    soundEngine.playClick();
    setMapsOpen(false);
  }, []);

  const handleBuyOrSelectMap = useCallback(
    (map: GameMapDef) => {
      if (unlockedMaps.includes(map.id)) {
        if (selectedMap === map.id) return;
        soundEngine.playClick();
        setSelectedMap(map.id);
        saveSelectedMap(map.id);
        engineRef.current?.setMap(map.id);
        return;
      }

      if (totalCoins < map.unlockCoins) return;

      const nextCoins = totalCoins - map.unlockCoins;
      const nextUnlocked: MapId[] = [...unlockedMaps, map.id];

      soundEngine.playPurchase();
      setTotalCoins(nextCoins);
      saveCoins(nextCoins);
      setUnlockedMaps(nextUnlocked);
      saveUnlockedMaps(nextUnlocked);
      setSelectedMap(map.id);
      saveSelectedMap(map.id);

      engineRef.current?.setTotalCoins(nextCoins);
      engineRef.current?.setMap(map.id);

      setSummary((prev) => (prev ? { ...prev, totalCoins: nextCoins } : prev));
    },
    [selectedMap, totalCoins, unlockedMaps]
  );

  const handleOpenShop = useCallback(() => {
    soundEngine.playClick();
    setMapsOpen(false);
    setUpgradesOpen(false);
    setSettingsOpen(false);
    setLeaderboardOpen(false);
    setShopOpen(true);
  }, []);

  const handleCloseShop = useCallback(() => {
    soundEngine.playClick();
    setShopOpen(false);
  }, []);

  const handleOpenUpgrades = useCallback(() => {
    soundEngine.playClick();
    setMapsOpen(false);
    setShopOpen(false);
    setSettingsOpen(false);
    setLeaderboardOpen(false);
    setUpgradesOpen(true);
  }, []);

  const handleCloseUpgrades = useCallback(() => {
    soundEngine.playClick();
    setUpgradesOpen(false);
  }, []);

  const handleOpenLeaderboard = useCallback(() => {
    soundEngine.playClick();
    setMapsOpen(false);
    setShopOpen(false);
    setUpgradesOpen(false);
    setSettingsOpen(false);
    setLeaderboardOpen(true);
    void refreshLeaderboard();
  }, [refreshLeaderboard]);

  const handleCloseLeaderboard = useCallback(() => {
    soundEngine.playClick();
    setLeaderboardOpen(false);
  }, []);

  const handleOpenSettings = useCallback(() => {
    soundEngine.playClick();
    if (gameStateRef.current === 'PLAYING') {
      engineRef.current?.setState('PAUSED');
      setGameState('PAUSED');
    }
    setMapsOpen(false);
    setShopOpen(false);
    setUpgradesOpen(false);
    setLeaderboardOpen(false);
    setSettingsOpen(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    soundEngine.playClick();
    setSettingsOpen(false);
  }, []);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    soundEngine.playClick();
    setSettings(next);
    saveSettings(next);
    engineRef.current?.setSettings(next);
  }, []);

  const handleChangeBirdVolume = useCallback((nextVolume: number) => {
    const saved = soundEngine.setBirdVolume(nextVolume);
    setBirdVolume(saved);
  }, []);

  const handleChangeFxVolume = useCallback((nextVolume: number) => {
    const saved = soundEngine.setFxVolume(nextVolume);
    setFxVolume(saved);
  }, []);

  const handlePreviewBirdSound = useCallback(
    (mode?: GameSettings['birdSound']) => {
      const targetMode = mode ?? settings.birdSound;
      if (targetMode === 'classic') {
        soundEngine.setSoundMode('classic');
        soundEngine.playFlap();
      } else {
        soundEngine.playBirdCall(equippedSkin, 'full');
      }
    },
    [equippedSkin, settings.birdSound]
  );

  const handlePreviewFxSound = useCallback(() => {
    soundEngine.playClick();
  }, []);

  const handleResetBestScore = useCallback(() => {
    soundEngine.playClick();
    engineRef.current?.resetBestScore();
    setBestScore(0);
    setSummary((prev) =>
      prev ? { ...prev, bestScore: 0, isNewBest: false } : prev
    );
  }, []);

  const handleBuyOrEquip = useCallback(
    (skin: BirdSkin) => {
      if (unlockedSkins.includes(skin.id)) {
        if (equippedSkin === skin.id) return;
        soundEngine.playClick();
        setEquippedSkin(skin.id);
        saveEquippedSkin(skin.id);
        engineRef.current?.setSkin(skin.id);
        return;
      }

      if (totalCoins < skin.price) return;

      const nextCoins = totalCoins - skin.price;
      const nextUnlocked: BirdSkinId[] = [...unlockedSkins, skin.id];

      soundEngine.playPurchase();
      setTotalCoins(nextCoins);
      saveCoins(nextCoins);
      setUnlockedSkins(nextUnlocked);
      saveUnlockedSkins(nextUnlocked);
      setEquippedSkin(skin.id);
      saveEquippedSkin(skin.id);

      engineRef.current?.setTotalCoins(nextCoins);
      engineRef.current?.setSkin(skin.id);

      setSummary((prev) => (prev ? { ...prev, totalCoins: nextCoins } : prev));
    },
    [equippedSkin, totalCoins, unlockedSkins]
  );

  const handleUpgradePower = useCallback(
    (def: PowerUpgradeDef) => {
      const currentLevel = upgrades[def.id];
      const cost = getUpgradeCost(def, currentLevel);
      if (cost === null || totalCoins < cost) return;

      const nextCoins = totalCoins - cost;
      const nextUpgrades: PowerUpgradeLevels = {
        ...upgrades,
        [def.id]: currentLevel + 1,
      };

      soundEngine.playPurchase();
      setTotalCoins(nextCoins);
      saveCoins(nextCoins);
      setUpgrades(nextUpgrades);
      savePowerUpgrades(nextUpgrades);

      engineRef.current?.setTotalCoins(nextCoins);
      engineRef.current?.setUpgrades(nextUpgrades);

      setSummary((prev) => (prev ? { ...prev, totalCoins: nextCoins } : prev));
    },
    [totalCoins, upgrades]
  );

  const handlePlayerNameChange = useCallback((name: string) => {
    setPlayerName(name);
    setSubmitError(null);
  }, []);

  const handleSubmitScore = useCallback(async () => {
    if (!summary || summary.score <= 0 || scoreSubmitting || scoreSubmitted) return;
    const savedName = savePlayerName(playerName);
    setPlayerName(savedName);
    setScoreSubmitting(true);
    setSubmitError(null);

    try {
      const data = await submitDailyScore({
        playerName: savedName,
        score: summary.score,
        skin: equippedSkin,
        dateKey: getTodayDateKey(),
      });
      soundEngine.playPurchase();
      setLeaderboardDate(data.dateKey);
      setLeaderboardEntries(data.entries);
      setScoreSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to post score'
      );
    } finally {
      setScoreSubmitting(false);
    }
  }, [equippedSkin, playerName, scoreSubmitted, scoreSubmitting, summary]);

  // Initialize isolated 60fps canvas engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new FlappyEngine(canvas, {
      onScoreChange: (nextScore) => {
        setScore(nextScore);
      },
      onCoinChange: (nextRunCoins, nextTotalCoins) => {
        setRunCoins(nextRunCoins);
        setTotalCoins(nextTotalCoins);
      },
      onShieldChange: (nextShields) => {
        setShieldsRemaining(nextShields);
      },
      onGameOver: (gameSummary) => {
        gameOverAtRef.current = performance.now();
        setBestScore(gameSummary.bestScore);
        setTotalCoins(gameSummary.totalCoins);
        setSummary(gameSummary);
        setGameState('GAME_OVER');
      },
    });

    engineRef.current = engine;
    setBestScore(engine.getBestScore());
    engine.startLoop();

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.stopLoop();
      engineRef.current = null;
    };
  }, []);

  // Global keyboard shortcuts & window blur auto-pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;

      if (e.code === 'Escape') {
        if (modalOpenRef.current) {
          e.preventDefault();
          soundEngine.playClick();
          setMapsOpen(false);
          setShopOpen(false);
          setUpgradesOpen(false);
          setSettingsOpen(false);
          setLeaderboardOpen(false);
          return;
        }
      }

      if (isTextInput) {
        if (e.code === 'Enter' && gameStateRef.current === 'GAME_OVER') {
          e.preventDefault();
          void handleSubmitScore();
        }
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (modalOpenRef.current) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameStateRef.current === 'PLAYING') {
          e.preventDefault();
          pauseGame();
        } else if (gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          resumeGame();
        }
        return;
      }

      const isActionKey =
        e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
      const isEnter = e.code === 'Enter';

      if (isActionKey || isEnter) {
        e.preventDefault();
        if (e.repeat) return;

        if (gameStateRef.current === 'TITLE_MENU') {
          startGame();
        } else if (gameStateRef.current === 'PLAYING' && isActionKey) {
          engineRef.current?.queueFlap();
        } else if (gameStateRef.current === 'PAUSED' && isEnter) {
          resumeGame();
        } else if (gameStateRef.current === 'GAME_OVER') {
          if (performance.now() - gameOverAtRef.current > 350) {
            startGame();
          }
        }
      }
    };

    const handleWindowBlur = () => {
      if (gameStateRef.current === 'PLAYING') {
        engineRef.current?.setState('PAUSED');
        setGameState('PAUSED');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [handleSubmitScore, handleToggleMute, pauseGame, resumeGame, startGame]);

  const handleTitleBirdChirp = useCallback(() => {
    engineRef.current?.chirpOnTitle();
  }, []);

  const handleCanvasPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (modalOpenRef.current) return;
    if (gameStateRef.current === 'PLAYING') {
      engineRef.current?.queueFlap();
    } else if (gameStateRef.current === 'TITLE_MENU') {
      engineRef.current?.chirpOnTitle();
    }
  }, []);

  const anyModalOpen =
    mapsOpen || shopOpen || upgradesOpen || settingsOpen || leaderboardOpen;
  const activeMapName = getMapById(selectedMap).name;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#231921]">
      {/* Isolated Canvas Container — React state changes never recreate or reset the loop */}
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          className="block h-full w-full cursor-pointer touch-none"
          aria-label="Flappy Bird playfield"
        />
      </div>

      {/* Low-occlusion HUD Perimeter Overlay */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
        <div className="relative flex w-full items-start justify-between">
          {/* Left perimeter slot: quiet coin + shield + best score indicators during active play */}
          <div className="flex min-w-[44px] flex-col items-start gap-1">
            {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
              <>
                <span className="inline-flex items-center gap-1.5 font-score arcade-text-stroke text-base font-bold text-[#fef08a] tabular-nums sm:text-lg">
                  <CoinIcon size={18} />
                  <span>{runCoins}</span>
                </span>
                {shieldsRemaining > 0 && (
                  <span className="inline-flex items-center gap-1 font-score arcade-text-stroke text-xs font-bold text-[#7dd3fc] tabular-nums sm:text-sm">
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>×{shieldsRemaining}</span>
                  </span>
                )}
                {bestScore > 0 && (
                  <span className="font-score arcade-text-stroke text-xs font-bold text-white/90 tabular-nums sm:text-sm">
                    BEST {bestScore}
                  </span>
                )}
              </>
            )}
          </div>

          {/* Center live score during active play */}
          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <div
              className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
              aria-live="polite"
            >
              <span className="font-score arcade-text-stroke text-5xl font-bold leading-none text-white tabular-nums sm:text-6xl">
                {score}
              </span>
            </div>
          )}

          {/* Right perimeter controls: Bird Chirp (title), Pause, Settings, Mute (≥ 44px touch targets) */}
          <div className="pointer-events-auto flex items-center gap-2">
            {gameState === 'TITLE_MENU' && (
              <button
                type="button"
                onClick={handleTitleBirdChirp}
                aria-label="Play bird sound"
                title="Bird Sound"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#ded895] text-[#543847] shadow-[0_3px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_1px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Bird className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            {gameState === 'PLAYING' && (
              <button
                type="button"
                onClick={pauseGame}
                aria-label="Pause game"
                title="Pause (Esc)"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#ded895] text-[#543847] shadow-[0_3px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_1px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Pause className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenSettings}
              aria-label="Open settings"
              title="Settings"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#ded895] text-[#543847] shadow-[0_3px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_1px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              title={muted ? 'Unmute (M)' : 'Mute (M)'}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-[#543847] bg-[#ded895] text-[#543847] shadow-[0_3px_0_#543847] transition-transform duration-150 hover:bg-[#eae4ab] active:translate-y-[2px] active:shadow-[0_1px_0_#543847] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {muted ? (
                <VolumeX className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* State Modals */}
      {gameState === 'TITLE_MENU' && !anyModalOpen && (
        <TitleOverlay
          bestScore={bestScore}
          totalCoins={totalCoins}
          activeMapName={activeMapName}
          onStart={startGame}
          onOpenMaps={handleOpenMaps}
          onOpenShop={handleOpenShop}
          onOpenUpgrades={handleOpenUpgrades}
          onOpenLeaderboard={handleOpenLeaderboard}
        />
      )}

      {gameState === 'PAUSED' && !anyModalOpen && (
        <PauseModal
          score={score}
          onResume={resumeGame}
          onRestart={startGame}
          onTitle={goToTitle}
        />
      )}

      {gameState === 'GAME_OVER' && summary && !anyModalOpen && (
        <GameOverModal
          summary={summary}
          playerName={playerName}
          scoreSubmitting={scoreSubmitting}
          scoreSubmitted={scoreSubmitted}
          submitError={submitError}
          onPlayerNameChange={handlePlayerNameChange}
          onSubmitScore={() => void handleSubmitScore()}
          onRestart={startGame}
          onOpenShop={handleOpenShop}
          onOpenUpgrades={handleOpenUpgrades}
          onOpenLeaderboard={handleOpenLeaderboard}
          onTitle={goToTitle}
        />
      )}

      {mapsOpen && (
        <MapModal
          totalCoins={totalCoins}
          unlockedMaps={unlockedMaps}
          selectedMap={selectedMap}
          onBuyOrSelectMap={handleBuyOrSelectMap}
          onClose={handleCloseMaps}
        />
      )}

      {shopOpen && (
        <ShopModal
          totalCoins={totalCoins}
          unlockedSkins={unlockedSkins}
          equippedSkin={equippedSkin}
          onBuyOrEquip={handleBuyOrEquip}
          onClose={handleCloseShop}
        />
      )}

      {upgradesOpen && (
        <UpgradesModal
          totalCoins={totalCoins}
          upgrades={upgrades}
          onUpgrade={handleUpgradePower}
          onClose={handleCloseUpgrades}
        />
      )}

      {leaderboardOpen && (
        <LeaderboardModal
          dateKey={leaderboardDate}
          entries={leaderboardEntries}
          loading={leaderboardLoading}
          error={leaderboardError}
          onRefresh={() => void refreshLeaderboard()}
          onClose={handleCloseLeaderboard}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          muted={muted}
          birdVolume={birdVolume}
          fxVolume={fxVolume}
          bestScore={bestScore}
          onUpdateSettings={handleUpdateSettings}
          onChangeBirdVolume={handleChangeBirdVolume}
          onChangeFxVolume={handleChangeFxVolume}
          onPreviewBirdSound={handlePreviewBirdSound}
          onPreviewFxSound={handlePreviewFxSound}
          onToggleMute={handleToggleMute}
          onResetBestScore={handleResetBestScore}
          onClose={handleCloseSettings}
        />
      )}
    </main>
  );
}
