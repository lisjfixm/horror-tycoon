import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomDock, type DrawerTab } from './components/BottomDock';
import { GuestMarkers } from './components/GuestMarkers';
import { ManagementDrawer } from './components/ManagementDrawer';
import { PauseModal } from './components/PauseModal';
import { SettlementModal } from './components/SettlementModal';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { SoundEngine } from './game/audio';
import {
  computeVenueMetrics,
  createInitialGameState,
  executeForcedStop,
  getSaveSlotsMetadata,
  loadFromSlot,
  purchaseUpgrade,
  requestGracefulStop,
  resumeOperations,
  saveToSlot,
  setTicketPrice,
  stepSimulation,
  switchActiveVenue,
  unlockExpansionVenue,
} from './game/simulation';
import type {
  AppMode,
  CameraPresetId,
  GameState,
  GuestScreenProjection,
  SaveSlotMeta,
  VenueThemeId,
} from './game/types';
import { HospitalSceneController } from './three/HospitalScene';

function checkAutoStartQuery(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const autoStart = useMemo(() => checkAutoStartQuery(), []);

  // Core simulation state kept both in ref (for 60fps 3D scene read) and React state (throttled HUD updates)
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const gameStateRef = useRef<GameState>(gameState);

  const [mode, setMode] = useState<AppMode>(autoStart ? 'playing' : 'title');
  const modeRef = useRef<AppMode>(mode);

  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<DrawerTab>(null);
  const [muted, setMuted] = useState(false);
  const [guestMarkers, setGuestMarkers] = useState<GuestScreenProjection[]>([]);
  const [saveSlots, setSaveSlots] = useState<SaveSlotMeta[]>(() => getSaveSlotsMetadata());

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneControllerRef = useRef<HospitalSceneController | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const hudSyncAccumRef = useRef(0);

  // Keep refs synchronized
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    modeRef.current = mode;
    document.body.dataset.state = mode;
    if (mode === 'paused') {
      soundRef.current?.stopAmbientHum();
    } else if (mode === 'playing') {
      soundRef.current?.startAmbientHum();
    }
  }, [mode]);

  const refreshSaveSlots = useCallback(() => {
    setSaveSlots(getSaveSlotsMetadata());
  }, []);

  const commitState = useCallback((next: GameState, autoSave = false) => {
    gameStateRef.current = next;
    setGameState(next);
    if (autoSave) {
      saveToSlot(1, next);
      setSaveSlots(getSaveSlotsMetadata());
    }
  }, []);

  // Initialize sound engine once
  useEffect(() => {
    soundRef.current = new SoundEngine();
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  // Mount Three.js WebGL scene once inside isolated ref container
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = new HospitalSceneController(container, {
      getState: () => gameStateRef.current,
      getMode: () => modeRef.current,
      onTickSimulation: (dt: number) => {
        // Pause simulation ticks while Settlement Modal is displayed so player can read it calmly
        if (gameStateRef.current.pendingSettlementModal) return;

        let settledThisFrame = false;
        const next = stepSimulation(gameStateRef.current, dt, {
          onScareTrigger: (kind) => {
            soundRef.current?.playScareSting(kind);
          },
          onSessionSettled: () => {
            settledThisFrame = true;
            soundRef.current?.playSettlementChime();
          },
        });
        gameStateRef.current = next;

        if (settledThisFrame) {
          // Immediately sync React HUD & Auto-Save Slot 1 on session completion
          saveToSlot(1, next);
          setSaveSlots(getSaveSlotsMetadata());
          setGameState(next);
          hudSyncAccumRef.current = 0;
        } else {
          // Throttle routine HUD React updates to ~4Hz to decouple React from 60fps WebGL loop
          hudSyncAccumRef.current += dt;
          if (hudSyncAccumRef.current >= 0.25) {
            hudSyncAccumRef.current = 0;
            setGameState(next);
          }
        }
      },
      onProjectionsUpdate: (projections) => {
        setGuestMarkers(projections);
      },
    });

    sceneControllerRef.current = controller;
    if (autoStart) {
      controller.snapToGameplayOverview();
    }

    return () => {
      controller.dispose();
      sceneControllerRef.current = null;
    };
  }, [autoStart]);

  // Title-to-Start handshake (immediate t=0ms transition)
  const handleStartNew = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const fresh = createInitialGameState(Date.now() & 0xfffffff);
    commitState(fresh, false);
    document.body.dataset.state = 'playing';
    modeRef.current = 'playing';
    setMode('playing');
    setActiveDrawer(null);
    setActiveCamera('overview');
    sceneControllerRef.current?.snapToGameplayOverview();
    soundRef.current?.playClick();
    soundRef.current?.startAmbientHum();
  }, [commitState]);

  const handleContinueAutoSave = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const loaded = loadFromSlot(1);
    if (loaded) {
      commitState(loaded, false);
    }
    document.body.dataset.state = 'playing';
    modeRef.current = 'playing';
    setMode('playing');
    setActiveDrawer(null);
    setActiveCamera('overview');
    sceneControllerRef.current?.snapToGameplayOverview(loaded?.activeVenue ?? 'hospital');
    soundRef.current?.playClick();
    soundRef.current?.startAmbientHum();
  }, [commitState]);

  // Global keyboard shortcuts (Enter/Space on title, P/Escape pause, M mute, H collapse dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (modeRef.current === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const hasAuto = Boolean(getSaveSlotsMetadata()[0]?.savedAt);
          if (hasAuto) handleContinueAutoSave();
          else handleStartNew();
        }
        return;
      }

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (activeDrawer) {
          setActiveDrawer(null);
          return;
        }
        if (gameStateRef.current.pendingSettlementModal) {
          commitState({ ...gameStateRef.current, pendingSettlementModal: null }, false);
          return;
        }
        setMode((prev) => (prev === 'playing' ? 'paused' : 'playing'));
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        const nextMuted = soundRef.current?.toggleMute() ?? false;
        setMuted(nextMuted);
        return;
      }

      if (e.key.toLowerCase() === 'h' && modeRef.current === 'playing') {
        setDockCollapsed((c) => !c);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDrawer, commitState, handleContinueAutoSave, handleStartNew]);

  // Venue management handlers
  const handleSelectCamera = useCallback((cam: CameraPresetId) => {
    setActiveCamera(cam);
    sceneControllerRef.current?.setCameraPreset(cam);
    soundRef.current?.playClick();
  }, []);

  const handleSetSpeed = useCallback(
    (spd: 1 | 2 | 4) => {
      commitState({ ...gameStateRef.current, speedMultiplier: spd }, false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundRef.current?.toggleMute() ?? false;
    setMuted(nextMuted);
  }, []);

  const handleGracefulStop = useCallback(() => {
    const next = requestGracefulStop(gameStateRef.current);
    commitState(next, false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleForcedStop = useCallback(() => {
    const { nextState } = executeForcedStop(gameStateRef.current);
    commitState(nextState, true);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleResumeOps = useCallback(() => {
    const next = resumeOperations(gameStateRef.current);
    commitState(next, false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleBuyUpgrade = useCallback(
    (upgradeId: string) => {
      const res = purchaseUpgrade(gameStateRef.current, upgradeId);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleTicketPriceChange = useCallback(
    (price: number) => {
      const next = setTicketPrice(gameStateRef.current, price);
      commitState(next, false);
    },
    [commitState],
  );

  const handleSaveSlot = useCallback(
    (slotId: 2 | 3 | 4) => {
      saveToSlot(slotId, gameStateRef.current);
      refreshSaveSlots();
      soundRef.current?.playClick();
    },
    [refreshSaveSlots],
  );

  const handleLoadSlot = useCallback(
    (slotId: 1 | 2 | 3 | 4) => {
      const loaded = loadFromSlot(slotId);
      if (loaded) {
        commitState(loaded, false);
        setActiveDrawer(null);
        setActiveCamera('overview');
        setMode('playing');
        sceneControllerRef.current?.snapToGameplayOverview(loaded.activeVenue);
        soundRef.current?.playClick();
      }
    },
    [commitState],
  );

  const handleDismissSettlement = useCallback(() => {
    commitState({ ...gameStateRef.current, pendingSettlementModal: null }, false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleStopAndOpenUpgrades = useCallback(() => {
    const cleared = { ...gameStateRef.current, pendingSettlementModal: null };
    const stopped = requestGracefulStop(cleared);
    commitState(stopped, false);
    setActiveDrawer('upgrades');
    soundRef.current?.playClick();
  }, [commitState]);

  const handleSwitchVenue = useCallback(
    (themeId: VenueThemeId) => {
      const next = switchActiveVenue(gameStateRef.current, themeId);
      if (next.activeVenue === themeId) {
        commitState(next, false);
        setActiveDrawer(null);
        setActiveCamera('overview');
        sceneControllerRef.current?.setCameraPreset('overview', themeId);
        soundRef.current?.playClick();
      }
    },
    [commitState],
  );

  const handleUnlockVenue = useCallback(
    (themeId: VenueThemeId) => {
      const res = unlockExpansionVenue(gameStateRef.current, themeId);
      if (res.ok && res.venue) {
        const switched = switchActiveVenue(res.nextState, themeId);
        commitState(switched, true);
        setActiveDrawer(null);
        setActiveCamera('overview');
        sceneControllerRef.current?.setCameraPreset('overview', themeId);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const metrics = useMemo(
    () => computeVenueMetrics(gameState.purchasedUpgrades),
    [gameState.purchasedUpgrades],
  );

  const hasAutoSave = Boolean(saveSlots[0]?.savedAt);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#090d0c]">
      {/* Isolated Full-Bleed WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        data-testid="hospital-3d-viewport"
        className="fixed inset-0 w-full h-full"
      />

      {/* Title Screen Overlay */}
      {mode === 'title' && (
        <TitleScreen
          hasAutoSave={hasAutoSave}
          onStartNew={handleStartNew}
          onContinueAutoSave={handleContinueAutoSave}
        />
      )}

      {/* Playing HUD & Interactive Console */}
      {mode !== 'title' && (
        <>
          <GuestMarkers markers={guestMarkers} />

          <TopHud
            state={gameState}
            metrics={metrics}
            muted={muted}
            onSetSpeed={handleSetSpeed}
            onToggleMute={handleToggleMute}
            onPause={() => setMode('paused')}
          />

          <BottomDock
            state={gameState}
            collapsed={dockCollapsed}
            activeCamera={activeCamera}
            activeDrawer={activeDrawer}
            onToggleCollapse={() => setDockCollapsed((c) => !c)}
            onSelectCamera={handleSelectCamera}
            onSwitchVenue={handleSwitchVenue}
            onOpenDrawer={(tab) => {
              setActiveDrawer(tab);
              soundRef.current?.playClick();
            }}
            onGracefulStop={handleGracefulStop}
            onForcedStop={handleForcedStop}
            onResume={handleResumeOps}
          />

          <ManagementDrawer
            activeTab={activeDrawer}
            state={gameState}
            metrics={metrics}
            saveSlots={saveSlots}
            onClose={() => setActiveDrawer(null)}
            onBuyUpgrade={handleBuyUpgrade}
            onUnlockVenue={handleUnlockVenue}
            onSwitchVenue={handleSwitchVenue}
            onGracefulStop={handleGracefulStop}
            onForcedStop={handleForcedStop}
            onResume={handleResumeOps}
            onChangeTicketPrice={handleTicketPriceChange}
            onSaveSlot={handleSaveSlot}
            onLoadSlot={handleLoadSlot}
          />

          <SettlementModal
            report={gameState.pendingSettlementModal}
            onDismiss={handleDismissSettlement}
            onStopAndOpenUpgrades={handleStopAndOpenUpgrades}
          />
        </>
      )}

      {/* Pause Modal */}
      {mode === 'paused' && (
        <PauseModal
          state={gameState}
          onResume={() => setMode('playing')}
          onOpenSaves={() => {
            setMode('playing');
            setActiveDrawer('saves');
          }}
          onReturnTitle={() => {
            setActiveDrawer(null);
            setMode('title');
          }}
        />
      )}
    </main>
  );
}
