import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomDock, type DrawerTab } from './components/BottomDock';
import { EventBanner } from './components/EventBanner';
import { EventDecisionModal } from './components/EventDecisionModal';
import { GuestMarkers } from './components/GuestMarkers';
import { HotkeyHelpModal } from './components/HotkeyHelpModal';
import { ManagementDrawer } from './components/ManagementDrawer';
import { PauseModal } from './components/PauseModal';
import { SettlementModal } from './components/SettlementModal';
import { SettlementToast } from './components/SettlementToast';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { CommandPalette } from './components/CommandPalette';
import { GuestInspectorCard } from './components/GuestInspectorCard';
import { NightCrisisModal } from './components/NightCrisisModal';
import {
  applyDirectorBlueprint,
  capturePhantomAnomaly,
  triggerDirectorSkill,
  interactWithInspectedGuest,
  selectInspectorGuest,
  setNightModifier,
  type DirectorBlueprintId,
  type DirectorSkillId,
  type NightModifierId,
} from './game/v16_2Systems';
import {
  claimDirectorMission,
  syncDirectorMissions,
  interactGuestAdvanced,
  rerollDirectorMissions,
} from './game/v16_3Systems';
import {
  autoSocketBestRelics,
  forgeCursedRelic,
  resolveNightCrisis,
  socketRelicToVenue,
} from './game/v16_4Systems';
import {
  runDirectorSmartOptimize,
  setSymphonyMovement,
  triggerGrandFinale,
  type SymphonyMovementId,
} from './game/v16_5Systems';
import {
  applySchedulePreset,
  runSmartOptimizeWithPreset,
  selectWingContract,
  setOptimizePreset,
  strikeRiftBoss,
  summonRiftBoss,
  updateMidnightSchedule,
  type OptimizePresetId,
} from './game/v16_6Systems';
import {
  claimAllReadyBounties,
  claimDirectorBounty,
} from './game/v16_7Systems';
import {
  setNocturneFestival,
  triggerPhantomOverdrive,
  type NocturneFestivalId,
} from './game/v16_8Systems';
import { SoundEngine } from './game/audio';
import { getCameraPresetsForVenue } from './game/catalog';
import { generateGuestReview } from './game/reviewService';
import {
  abandonChallengeContract,
  acceptChallengeContract,
  appendSocialReview,
  assignStaffVenue,
  computeVenueMetrics,
  dismissEventBanner,
  emergencyFixIncident,
  forceStaffStrike,
  exportSaveJson,
  importSaveJson,
  launchSpecialFestival,
  openFranchiseBranch,
  createInitialGameState,
  createTestBuildUnlockedState,
  executeVenueForcedStop,
  getSaveSlotsMetadata,
  hireStaff,
  loadFromSlot,
  performAscension,
  purchaseUpgrade,
  repairVenueEquipment,
  requestGracefulStop,
  requestVenueGracefulStop,
  resolveInteractiveEvent,
  resumeAllVenues,
  runSupremeExecutiveSweep,
  resumeVenueOperations,
  saveToSlot,
  sendIntercomHint,
  setMarketingCampaign,
  setTicketPrice,
  setVenueTicketPrice,
  stepSimulation,
  stopAllVenuesGracefully,
  switchActiveVenue,
  toggleComboPass,
  toggleAutoRepair,
  toggleNightmareMode,
  buyBackupGenerator,
  buyCurbsideService,
  buyMembershipProgram,
  buySafetyStation,
  repairAllVenues,
  repayLoanEarly,
  researchMerchItem,
  researchTech,
  setAllStaffDuty,
  setInsurancePlan,
  setPropSlotConfig,
  setScareScript,
  setSeasonalTheme,
  takeBusinessLoan,
  computeBrandStarRating,
  trainAllStaffOnce,
  trainStaffMember,
  upgradePowerGrid,
  upgradeSecurityLevel,
  upgradeSignboard,
  toggleStaffRest,
  toggleAutoAssist,
  triggerManualScare,
  triggerSpecificProp,
  unlockExpansionVenue,
  unlockAllContent,
} from './game/simulation';
import type {
  AppMode,
  CameraPresetId,
  FestivalId,
  GameState,
  GuestScreenProjection,
  InsurancePlanId,
  MarketingCampaignId,
  PropSlotMode,
  SaveSlotMeta,
  ScareScriptModeId,
  SeasonalThemeId,
  SessionReport,
  SpeedMultiplier,
  VenueThemeId,
} from './game/types';
import {
  buyV3OneTimeFeature,
  claimCulturalGrant,
  depositToTreasury,
  enterAnnualAward,
  setDynamicPricingMode,
  setScentProfile,
  setWaiverMode,
  toggleHudContrast,
  toggleStaffBonus,
  upgradeV3Tier,
  withdrawFromTreasury,
  type DynamicPricingMode,
  type ScentProfileId,
  type WaiverMode,
} from './game/v3Systems';
import {
  autoInvestV4,
  issueCorporateBond,
  launchAnnualPass,
  upgradeV4Facility,
} from './game/v4Systems';
import {
  autoInvestV5Batch,
  buyV5Upgrade,
  enableRecommendedPolicies,
  toggleV5Policy,
} from './game/v5Systems';
import {
  buyV8Batch,
  buyV8CategoryAll,
  buyV8Upgrade,
  type V8CategoryId,
} from './game/v8Systems';
import {
  buyV9Talent,
  claimRivalBounty,
} from './game/v9Systems';
import {
  deleteCustomScenario,
  runFleetTuneUp,
  saveCustomScenario,
  setActiveCustomScenario,
  type CustomScenarioDef,
} from './game/v11Systems';
import { optimizeMultiplexFlow, rescueLostGuests, setWingFocus, triggerEscortSprint, upgradeMultiplexVipPass, upgradeUsherEscort } from './game/multiplexSystem';
import { buyV15Batch, buyV15CategoryAll, buyV15Item, type V15CategoryId } from './game/v15Systems';
import {
  assignBranchStaff,
  placeAdTier,
  purchaseVipCard,
  removeBranchStaff,
  toggleForumAd,
  unlockBranch,
} from './game/v16Systems';
import { HospitalSceneController } from './three/HospitalScene';

function checkAutoStartQuery(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const autoStart = useMemo(() => checkAutoStartQuery(), []);

  // Core simulation state kept both in ref (for 60fps 3D scene read) and React state (throttled HUD updates)
  const [gameState, setGameState] = useState<GameState>(() => createTestBuildUnlockedState());
  const gameStateRef = useRef<GameState>(gameState);

  const [mode, setMode] = useState<AppMode>(autoStart ? 'playing' : 'title');
  const modeRef = useRef<AppMode>(mode);

  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<DrawerTab>(null);
  const [muted, setMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem('haunt-tycoon-master-volume');
      if (raw === null) return 0.8;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0.8;
    } catch {
      return 0.8;
    }
  });
  const [helpOpen, setHelpOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [followGuestId, setFollowGuestId] = useState<string | null>(null);
  const [autoTour, setAutoTour] = useState(false);
  const [cinemaTour, setCinemaTour] = useState(false);
  const [crisisModalOpen, setCrisisModalOpen] = useState(false);
  const [guestMarkers, setGuestMarkers] = useState<GuestScreenProjection[]>([]);
  const [saveSlots, setSaveSlots] = useState<SaveSlotMeta[]>(() => getSaveSlotsMetadata());
  const [settlementToast, setSettlementToast] = useState<{
    report: SessionReport;
    expiresAt: number;
  } | null>(null);
  const [inspectedReport, setInspectedReport] = useState<SessionReport | null>(null);
  const inspectedReportRef = useRef<SessionReport | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneControllerRef = useRef<HospitalSceneController | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const hudSyncAccumRef = useRef(0);

  // Keep refs synchronized
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    inspectedReportRef.current = inspectedReport;
  }, [inspectedReport]);

  const pushSettlementToast = useCallback((report: SessionReport) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const expiresAt = Date.now() + 10000;
    setSettlementToast({ report, expiresAt });
    toastTimerRef.current = window.setTimeout(() => {
      setSettlementToast(null);
      toastTimerRef.current = null;
    }, 10000);
  }, []);

  const clearSettlementToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setSettlementToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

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
    try {
      const raw = window.localStorage.getItem('haunt-tycoon-master-volume');
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          soundRef.current.setVolume(parsed);
        }
      }
    } catch {
      // 忽略本機儲存讀取失敗，保留引擎預設音量
    }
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
      onSoundTrigger: (kind) => {
        soundRef.current?.playScareSting(kind);
      },
      onTickSimulation: (dt: number) => {
        // Pause simulation ticks ONLY when player manually opened the detailed SettlementModal
        if (inspectedReportRef.current) return;

        let settledReport: SessionReport | null = null;
        let settledSessionNumber = 0;
        const next = stepSimulation(gameStateRef.current, dt, {
          onScareTrigger: (kind) => {
            soundRef.current?.playScareSting(kind);
          },
          onSessionSettled: (report) => {
            settledReport = report;
            settledSessionNumber = report.sessionNumber;
            soundRef.current?.playSettlementChime();
          },
        });
        gameStateRef.current = next;

        if (settledReport) {
          // Immediately sync React HUD, Auto-Save Slot 1, and show non-blocking 10s top floating toast
          saveToSlot(1, next);
          setSaveSlots(getSaveSlotsMetadata());
          setGameState(next);
          pushSettlementToast(settledReport);
          hudSyncAccumRef.current = 0;
          void generateGuestReview(settledReport).then((review) => {
            // m-20: 記錄本場次編號，非同步評論回寫前比對，避免等待期間讀檔／匯入後疊到新存檔
            if (gameStateRef.current.sessionCount !== settledSessionNumber) return;
            const withRev = appendSocialReview(gameStateRef.current, review);
            gameStateRef.current = withRev;
            setGameState(withRev);
          });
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
      onCaptureAnomaly: (anomalyId) => {
        const prev = gameStateRef.current;
        const found = (prev.v16_2?.activeAnomalies ?? []).find((a) => a.id === anomalyId);
        const next = capturePhantomAnomaly(prev, anomalyId);
        if (next !== prev) {
          gameStateRef.current = next;
          setGameState(next);
          soundRef.current?.playAnomalyCapture();
          if (found) {
            sceneControllerRef.current?.triggerShockwave(found.x, found.z, 0xc084fc);
          }
        }
      },
      onSelectGuest: (guestId) => {
        const next = selectInspectorGuest(gameStateRef.current, guestId);
        gameStateRef.current = next;
        setGameState(next);
        if (!guestId) {
          setFollowGuestId(null);
          sceneControllerRef.current?.setFollowGuest(null);
        } else {
          soundRef.current?.playClick();
        }
      },
            onClickPropHotspot: (venueTheme, propId) => {
        const res = triggerSpecificProp(gameStateRef.current, venueTheme, propId);
        if (res.ok) {
          gameStateRef.current = res.nextState;
          setGameState(res.nextState);
          soundRef.current?.playScareSting(
            res.rating === 'perfect'
              ? 'combo'
              : venueTheme === 'cinema'
                ? 'cinema_curtain'
                : venueTheme === 'subway' || venueTheme === 'cruise' || venueTheme === 'observatory'
                  ? 'combo'
                : 'archive_flash',
          );
        }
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
  }, [autoStart, pushSettlementToast]);

  // Title-to-Start handshake (immediate t=0ms transition)
  const handleStartNew = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const fresh = createTestBuildUnlockedState(Date.now() & 0xfffffff);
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

  // v2.2 Auto Camera Tour: smoothly cycles active venue's cameras every 8s
  useEffect(() => {
    if (!autoTour || mode !== 'playing') return;
    const id = window.setInterval(() => {
      const venue = gameStateRef.current.activeVenue ?? 'hospital';
      const cams = getCameraPresetsForVenue(venue);
      if (cams.length <= 1) return;
      setActiveCamera((prev) => {
        const idx = cams.findIndex((c) => c.id === prev);
        const nextCam = cams[(idx + 1) % cams.length].id;
        sceneControllerRef.current?.setCameraPreset(nextCam);
        soundRef.current?.setOutsideWeatherAndCamera(gameStateRef.current.weather ?? 'clear', nextCam);
        return nextCam;
      });
    }, 8000);
    return () => window.clearInterval(id);
  }, [autoTour, mode]);

  // v16.4: Sync Cinema Auto-Orbit Tour mode to 3D scene
  useEffect(() => {
    sceneControllerRef.current?.setCinemaTour(cinemaTour && mode === 'playing');
  }, [cinemaTour, mode]);

  // Global keyboard shortcuts (Enter/Space on title, P/Escape pause, M mute, H collapse dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && commandPaletteOpen) {
        e.preventDefault();
        setCommandPaletteOpen(false);
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
        return;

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
        // M-01: 突發決策 modal 開啟時不切換暫停，避免決策視窗與暫停視窗堆疊
        if (gameStateRef.current.pendingDecisionEvent) return;
        // m-01: 快捷鍵說明視窗開啟時，Escape 優先關閉說明，不落到暫停切換
        if (crisisModalOpen) {
          e.preventDefault();
          setCrisisModalOpen(false);
          return;
        }
        if (commandPaletteOpen) {
          e.preventDefault();
          setCommandPaletteOpen(false);
          return;
        }
        if (helpOpen) {
          e.preventDefault();
          setHelpOpen(false);
          return;
        }
        e.preventDefault();
        if (activeDrawer) {
          setActiveDrawer(null);
          return;
        }
        if (cinemaTour) {
          setCinemaTour(false);
          return;
        }
        if (gameStateRef.current.v16_2?.selectedGuestId) {
          commitState({
            ...gameStateRef.current,
            v16_2: { ...gameStateRef.current.v16_2, selectedGuestId: null },
          });
          setFollowGuestId(null);
          return;
        }
        if (inspectedReportRef.current) {
          setInspectedReport(null);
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

      if (e.key === '?' && modeRef.current === 'playing') {
        e.preventDefault();
        setHelpOpen((o) => !o);
        return;
      }

      // 模態開啟時（決策／結算報告／說明／暫停），背景面板快捷鍵一律不觸發
      // v16.2 Command Palette shortcut: K or Ctrl/Cmd+K
      if ((e.key.toLowerCase() === 'k' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && modeRef.current === 'playing' && !gameStateRef.current.pendingDecisionEvent) {
        e.preventDefault();
        setCommandPaletteOpen((o) => !o);
        return;
      }

      if (modeRef.current === 'playing' && !e.ctrlKey && !e.metaKey && !e.altKey && !commandPaletteOpen && !helpOpen && !crisisModalOpen) {
        if (e.key.toLowerCase() === 't') {
          e.preventDefault();
          setCinemaTour((v) => !v);
          soundRef.current?.playClick();
          return;
        }
        if (e.key.toLowerCase() === 'g' && !activeDrawer) {
          e.preventDefault();
          handleTriggerGrandFinale();
          return;
        }
        if (e.key.toLowerCase() === 'r' && !activeDrawer) {
          e.preventDefault();
          const curVenue = gameStateRef.current.activeVenue;
          setActiveCamera('overview');
          sceneControllerRef.current?.setCameraPreset('overview', curVenue);
          soundRef.current?.playClick();
          return;
        }
      }

      const blockedByModal =
        Boolean(gameStateRef.current.pendingDecisionEvent) ||
        inspectedReportRef.current != null ||
        helpOpen ||
        commandPaletteOpen ||
        modeRef.current === 'paused';

      // v16.2 Director Tactical Skill hotkeys (Q / Z / X / C)
      if (modeRef.current === 'playing' && !blockedByModal && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const lk = e.key.toLowerCase();
        const skillMap: Record<string, DirectorSkillId> = {
          q: 'power_surge',
          z: 'fog_overdrive',
          x: 'actor_ambush_rally',
          c: 'vip_concierge',
        };
        if (skillMap[lk]) {
          e.preventDefault();
          const skillId = skillMap[lk];
          const prev = gameStateRef.current;
          const next = triggerDirectorSkill(prev, skillId);
          if (next !== prev) {
            gameStateRef.current = next;
            setGameState(next);
            if (skillId === 'power_surge') {
              soundRef.current?.playBlackoutSurge();
              sceneControllerRef.current?.triggerShockwave(0, 0, 0xf87171);
            } else if (skillId === 'fog_overdrive') {
              soundRef.current?.playFogOverdrive();
              sceneControllerRef.current?.triggerShockwave(0, 0, 0x38bdf8);
            } else {
              soundRef.current?.playDirectorSkill();
              sceneControllerRef.current?.triggerShockwave(0, 0, 0x34d399);
            }
          }
          return;
        }
      }

      if (e.key.toLowerCase() === 'h' && modeRef.current === 'playing' && !blockedByModal) {
        setDockCollapsed((c) => !c);
        return;
      }

      if (modeRef.current === 'playing' && !blockedByModal) {
        const lower = e.key.toLowerCase();
        if (lower === 'f') {
          const res = triggerManualScare(gameStateRef.current);
          if (res.ok) {
            commitState(res.nextState, false);
            soundRef.current?.playScareSting(res.comboCount >= 2 ? 'combo' : 'archive_flash');
          }
          return;
        }
        if (e.key === '[' || e.key === ']') {
          const steps: SpeedMultiplier[] = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
          const curIdx = Math.max(0, steps.indexOf(gameStateRef.current.speedMultiplier));
          const nextIdx =
            e.key === ']'
              ? Math.min(steps.length - 1, curIdx + 1)
              : Math.max(0, curIdx - 1);
          if (nextIdx !== curIdx) {
            commitState({ ...gameStateRef.current, speedMultiplier: steps[nextIdx] }, false);
            soundRef.current?.playClick();
          }
          return;
        }
        if (lower === 't') {
          setAutoTour((v) => !v);
          soundRef.current?.playClick();
          return;
        }
        if (lower === 'g') {
          const res = sendIntercomHint(gameStateRef.current);
          if (res.ok) {
            commitState(res.nextState, false);
            soundRef.current?.playScareSting('intercom');
          }
          return;
        }
        if (lower === 'r') {
          const res = rescueLostGuests(gameStateRef.current);
          if (res.ok) {
            commitState(res.nextState, false);
            soundRef.current?.playScareSting('intercom');
          }
          return;
        }
        if (lower === 'e') {
          const res = triggerEscortSprint(gameStateRef.current);
          if (res.ok) {
            commitState(res.nextState, false);
            soundRef.current?.playClick();
          }
          return;
        }
        if (lower === 'v') {
          const res = optimizeMultiplexFlow(gameStateRef.current);
          commitState(res.nextState, true);
          soundRef.current?.playSettlementChime();
          return;
        }
        if (e.key === '0') {
          const next = switchActiveVenue(gameStateRef.current, 'hospital');
          commitState(next, false);
          setActiveCamera('cam_street_front');
          sceneControllerRef.current?.setCameraPreset('cam_street_front', 'hospital');
          soundRef.current?.setVenueTheme('hospital');
          soundRef.current?.setOutsideWeatherAndCamera(gameStateRef.current.weather ?? 'clear', 'cam_street_front');
          soundRef.current?.playClick();
          return;
        }
        const venueKeyMap: Record<string, VenueThemeId> = {
          '1': 'hospital',
          '2': 'manor',
          '3': 'lab',
          '4': 'morgue',
          '5': 'cinema',
          '6': 'subway',
          '7': 'cruise',
          '8': 'observatory',
          '9': 'amusement',
        };
        const targetVenue = venueKeyMap[e.key];
        if (targetVenue && (gameStateRef.current.unlockedVenues ?? ['hospital']).includes(targetVenue)) {
          const next = switchActiveVenue(gameStateRef.current, targetVenue);
          commitState(next, false);
          setActiveCamera('overview');
          sceneControllerRef.current?.setCameraPreset('overview', targetVenue);
          soundRef.current?.setVenueTheme(targetVenue);
          soundRef.current?.playClick();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDrawer, helpOpen, handleContinueAutoSave, handleStartNew]);

  // Venue management handlers
  const handleSelectCamera = useCallback((cam: CameraPresetId) => {
    setActiveCamera(cam);
    sceneControllerRef.current?.setCameraPreset(cam);
    soundRef.current?.setOutsideWeatherAndCamera(gameStateRef.current.weather ?? 'clear', cam);
    soundRef.current?.playClick();
  }, []);

  const handleSetSpeed = useCallback(
    (spd: SpeedMultiplier) => {
      commitState({ ...gameStateRef.current, speedMultiplier: spd }, false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleToggleAutoAssist = useCallback(() => {
    commitState(toggleAutoAssist(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundRef.current?.toggleMute() ?? false;
    setMuted(nextMuted);
  }, []);

  const handleVenueGracefulStop = useCallback(
    (themeId: VenueThemeId) => {
      const next = requestVenueGracefulStop(gameStateRef.current, themeId);
      commitState(next, false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleVenueForcedStop = useCallback(
    (themeId: VenueThemeId) => {
      const { nextState, report } = executeVenueForcedStop(gameStateRef.current, themeId);
      commitState(nextState, true);
      if (report) {
        pushSettlementToast(report);
      }
      soundRef.current?.playClick();
    },
    [commitState, pushSettlementToast],
  );

  const handleVenueResume = useCallback(
    (themeId: VenueThemeId) => {
      const next = resumeVenueOperations(gameStateRef.current, themeId);
      commitState(next, false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleGracefulStop = useCallback(() => {
    handleVenueGracefulStop(gameStateRef.current.activeVenue ?? 'hospital');
  }, [handleVenueGracefulStop]);

  const handleForcedStop = useCallback(() => {
    handleVenueForcedStop(gameStateRef.current.activeVenue ?? 'hospital');
  }, [handleVenueForcedStop]);

  const handleResumeOps = useCallback(() => {
    handleVenueResume(gameStateRef.current.activeVenue ?? 'hospital');
  }, [handleVenueResume]);

  const handleManualScare = useCallback(() => {
    const res = triggerManualScare(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, false);
      const venue = res.nextState.activeVenue ?? 'hospital';
      soundRef.current?.playScareSting(
        res.comboCount >= 2
          ? 'combo'
          : venue === 'morgue'
            ? 'morgue_cabinet'
            : venue === 'manor'
              ? 'manor_candle'
              : venue === 'lab'
                ? 'lab_alarm'
                : 'archive_flash',
      );
    }
  }, [commitState]);

  const handleIntercomHint = useCallback(() => {
    const res = sendIntercomHint(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, false);
      soundRef.current?.playScareSting('intercom');
    }
  }, [commitState]);

  const handleRepairVenue = useCallback(
    (themeId: VenueThemeId) => {
      const res = repairVenueEquipment(gameStateRef.current, themeId);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleQuickRepair = useCallback(() => {
    handleRepairVenue(gameStateRef.current.activeVenue ?? 'hospital');
  }, [handleRepairVenue]);

  const handleHireStaff = useCallback(
    (staffId: string, venueTheme: VenueThemeId) => {
      const res = hireStaff(gameStateRef.current, staffId, venueTheme);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleAssignStaff = useCallback(
    (staffId: string, venueTheme: VenueThemeId) => {
      commitState(assignStaffVenue(gameStateRef.current, staffId, venueTheme), false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleToggleStaffRest = useCallback(
    (staffId: string) => {
      commitState(toggleStaffRest(gameStateRef.current, staffId), false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleSelectCampaign = useCallback(
    (campaignId: MarketingCampaignId) => {
      const res = setMarketingCampaign(gameStateRef.current, campaignId);
      if (res.ok) {
        commitState(res.nextState, false);
        soundRef.current?.playClick();
      }
    },
    [commitState],
  );

  const handleVenueTicketPriceChange = useCallback(
    (themeId: VenueThemeId, price: number) => {
      commitState(setVenueTicketPrice(gameStateRef.current, themeId, price), false);
    },
    [commitState],
  );

  const handleToggleComboPass = useCallback(() => {
    commitState(toggleComboPass(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleUnlockAll = useCallback(() => {
    commitState(unlockAllContent(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleAcceptContract = useCallback(
    (contractId: string) => {
      const res = acceptChallengeContract(gameStateRef.current, contractId);
      if (res.ok) {
        commitState(res.nextState, false);
        soundRef.current?.playClick();
      }
    },
    [commitState],
  );

  const handleAbandonContract = useCallback(() => {
    commitState(abandonChallengeContract(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleTrainStaff = useCallback(
    (staffId: string) => {
      const res = trainStaffMember(gameStateRef.current, staffId);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleToggleAutoRepair = useCallback(() => {
    commitState(toggleAutoRepair(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleUpgradePower = useCallback(() => {
    const res = upgradePowerGrid(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleBuyGenerator = useCallback(() => {
    const res = buyBackupGenerator(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleBuySafetyStation = useCallback(() => {
    const res = buySafetyStation(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleUpgradeSecurity = useCallback(() => {
    const res = upgradeSecurityLevel(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleTakeLoan = useCallback((offerId: string) => {
    const res = takeBusinessLoan(gameStateRef.current, offerId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleRepayLoanEarly = useCallback(() => {
    const res = repayLoanEarly(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleSelectSeasonalTheme = useCallback((themeId: SeasonalThemeId) => {
    const res = setSeasonalTheme(gameStateRef.current, themeId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playClick(); }
  }, [commitState]);

  const handleResearchMerch = useCallback((merchId: string) => {
    const res = researchMerchItem(gameStateRef.current, merchId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleSelectScareScript = useCallback((scriptId: ScareScriptModeId) => {
    commitState(setScareScript(gameStateRef.current, scriptId), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleUpgradeSignboard = useCallback(() => {
    const res = upgradeSignboard(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleSetPropSlot = useCallback((slotId: string, mode: PropSlotMode) => {
    const res = setPropSlotConfig(gameStateRef.current, slotId, mode);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playClick(); }
  }, [commitState]);

  const handleForceStaffStrike = useCallback((staffId: string) => {
    const res = forceStaffStrike(gameStateRef.current, staffId);
    if (res.ok) { commitState(res.nextState, false); soundRef.current?.playScareSting('combo'); }
  }, [commitState]);

  const handleEmergencyFixIncident = useCallback((incidentId: string) => {
    const res = emergencyFixIncident(gameStateRef.current, incidentId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleBuyV5Upgrade = useCallback((upgradeId: string) => {
    const res = buyV5Upgrade(gameStateRef.current, upgradeId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('level_up_chord'); }
  }, [commitState]);

  const handleToggleV5Policy = useCallback((policyId: string) => {
    commitState(toggleV5Policy(gameStateRef.current, policyId), false);
    soundRef.current?.playScareSting('policy_switch');
  }, [commitState]);

  const handleAutoInvestV5Batch = useCallback(() => {
    const res = autoInvestV5Batch(gameStateRef.current, 5);
    if (res.boughtCount > 0) { commitState(res.nextState, true); soundRef.current?.playScareSting('relic_discover'); }
  }, [commitState]);

  const handleBuyV8Upgrade = useCallback(
    (id: string) => {
      const res = buyV8Upgrade(gameStateRef.current, id);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleBuyV8Batch = useCallback(
    (count: number) => {
      const res = buyV8Batch(gameStateRef.current, count);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleBuyV8CategoryAll = useCallback(
    (category: V8CategoryId) => {
      const res = buyV8CategoryAll(gameStateRef.current, category);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleAscend = useCallback(() => {
    const res = performAscension(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, true);
      setActiveCamera('overview');
      sceneControllerRef.current?.setCameraPreset('overview', 'hospital');
      soundRef.current?.setVenueTheme('hospital');
      soundRef.current?.playSettlementChime();
    }
  }, [commitState]);

  const handleBuyV9Talent = useCallback(
    (talentId: string) => {
      const res = buyV9Talent(gameStateRef.current, talentId);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleClaimRivalBounty = useCallback(
    (rivalId: string) => {
      const res = claimRivalBounty(gameStateRef.current, rivalId);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleSaveScenario = useCallback(
    (draft: Omit<CustomScenarioDef, 'id' | 'createdAt'> & { id?: string }) => {
      const res = saveCustomScenario(gameStateRef.current, draft);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleSelectScenario = useCallback(
    (id: string | null) => {
      commitState(setActiveCustomScenario(gameStateRef.current, id), true);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleDeleteScenario = useCallback(
    (id: string) => {
      commitState(deleteCustomScenario(gameStateRef.current, id), true);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleBuyV15Item = useCallback(
    (id: string) => {
      const res = buyV15Item(gameStateRef.current, id);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleBuyV15Batch = useCallback(
    (count: number) => {
      const res = buyV15Batch(gameStateRef.current, count);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleBuyV15CategoryAll = useCallback(
    (category: V15CategoryId) => {
      const res = buyV15CategoryAll(gameStateRef.current, category);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleRescueLost = useCallback(() => {
    const res = rescueLostGuests(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, false);
      soundRef.current?.playScareSting('intercom');
    }
  }, [commitState]);

  const handleEscortSprint = useCallback(() => {
    const res = triggerEscortSprint(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, false);
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleSetWingFocus = useCallback(
    (focus: 'all' | 'wing_a' | 'wing_b' | 'wing_c') => {
      commitState(setWingFocus(gameStateRef.current, focus), true);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleToggleAutoInvestAll = useCallback(() => {
    const cur = gameStateRef.current;
    commitState(
      {
        ...cur,
        autoInvestAllEnabled: !cur.autoInvestAllEnabled,
        consoleState: {
          ...cur.consoleState,
          lastActionNote: !cur.autoInvestAllEnabled
            ? '自動投資管家已啟動（結算後自動添購高性價比擴展）'
            : '自動投資管家已關閉',
        },
      },
      true,
    );
    soundRef.current?.playClick();
  }, [commitState]);

  const handleSupremeSweep = useCallback(() => {
    const res = runSupremeExecutiveSweep(gameStateRef.current);
    commitState(res.nextState, true);
    soundRef.current?.playSettlementChime();
  }, [commitState]);

  const handleUpgradeUsherEscort = useCallback(() => {
    const res = upgradeUsherEscort(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, true);
      soundRef.current?.playSettlementChime();
    }
  }, [commitState]);

  const handleUpgradeMultiplexVipPass = useCallback(() => {
    const res = upgradeMultiplexVipPass(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, true);
      soundRef.current?.playSettlementChime();
    }
  }, [commitState]);

  const handleOptimizeMultiplexFlow = useCallback(() => {
    const res = optimizeMultiplexFlow(gameStateRef.current);
    commitState(res.nextState, true);
    soundRef.current?.playSettlementChime();
  }, [commitState]);

  const handleRunFleetTuneUp = useCallback(() => {
    const res = runFleetTuneUp(gameStateRef.current);
    if (res.ok) {
      commitState(res.nextState, true);
      soundRef.current?.playSettlementChime();
    }
  }, [commitState]);

  const handleEnableRecommendedPolicies = useCallback(() => {
    commitState(enableRecommendedPolicies(gameStateRef.current), false);
    soundRef.current?.playScareSting('policy_switch');
  }, [commitState]);

  const handleUpgradeV4Facility = useCallback((facilityId: string) => {
    const res = upgradeV4Facility(gameStateRef.current, facilityId);
    if (res.ok) {
      commitState(res.nextState, true);
      soundRef.current?.playScareSting(
        facilityId === 'v4_taxi_stand'
          ? 'taxi_horn'
          : facilityId === 'v4_property_deed'
            ? 'vault_unlock'
            : 'level_up_chord',
      );
    }
  }, [commitState]);

  const handleIssueBond = useCallback(() => {
    const res = issueCorporateBond(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('vault_unlock'); }
  }, [commitState]);

  const handleLaunchAnnualPass = useCallback(() => {
    const res = launchAnnualPass(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('cash_register'); }
  }, [commitState]);

  const handleAutoInvestV4 = useCallback(() => {
    const res = autoInvestV4(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('level_up_chord'); }
  }, [commitState]);

  const handleSetDynamicPricing = useCallback((mode: DynamicPricingMode) => {
    commitState(setDynamicPricingMode(gameStateRef.current, mode), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleSetWaiverMode = useCallback((mode: WaiverMode) => {
    commitState(setWaiverMode(gameStateRef.current, mode), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleSetScent = useCallback((scent: ScentProfileId) => {
    commitState(setScentProfile(gameStateRef.current, scent), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleToggleStaffBonus = useCallback(() => {
    commitState(toggleStaffBonus(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleToggleContrast = useCallback(() => {
    commitState(toggleHudContrast(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleBuyV3OneTime = useCallback(
    (f: 'vip_fastpass' | 'shuttle_bus' | 'street_photo' | 'pr_office' | 'subscription_box') => {
      const res = buyV3OneTimeFeature(gameStateRef.current, f);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playScareSting(f === 'street_photo' ? 'camera_shutter' : 'door_chime');
      }
    },
    [commitState],
  );

  const handleUpgradeV3Tier = useCallback(
    (t: 'photo_studio' | 'breakroom' | 'costume' | 'street_partner') => {
      const res = upgradeV3Tier(gameStateRef.current, t);
      if (res.ok) {
        commitState(res.nextState, true);
        soundRef.current?.playScareSting(t === 'photo_studio' ? 'camera_shutter' : 'cash_register');
      }
    },
    [commitState],
  );

  const handleDepositTreasury = useCallback((amt: number) => {
    const res = depositToTreasury(gameStateRef.current, amt);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('cash_register'); }
  }, [commitState]);

  const handleWithdrawTreasury = useCallback((amt: number) => {
    const res = withdrawFromTreasury(gameStateRef.current, amt);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('cash_register'); }
  }, [commitState]);

  const handleClaimGrant = useCallback((grantId: string) => {
    const stars = computeBrandStarRating(gameStateRef.current).stars;
    const res = claimCulturalGrant(gameStateRef.current, grantId, stars);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('award_fanfare'); }
  }, [commitState]);

  const handleEnterAward = useCallback(() => {
    const score = computeBrandStarRating(gameStateRef.current).score;
    const res = enterAnnualAward(gameStateRef.current, score);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playScareSting('award_fanfare'); }
  }, [commitState]);

  const handleTrainAllStaff = useCallback(() => {
    const res = trainAllStaffOnce(gameStateRef.current);
    if (res.trainedCount > 0) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleOpenFranchise = useCallback(() => {
    const res = openFranchiseBranch(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handlePurchaseVip = useCallback(() => {
    const memberId = `vip_${Math.random().toString(36).slice(2, 7)}`;
    const res = purchaseVipCard(gameStateRef.current, memberId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handlePlaceAd = useCallback((tier: 0 | 1 | 2 | 3) => {
    const res = placeAdTier(gameStateRef.current, tier);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playClick(); }
  }, [commitState]);

  const handleToggleForumAd = useCallback(() => {
    const res = toggleForumAd(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playClick(); }
  }, [commitState]);

  const handleUnlockBranch = useCallback((templateId: string) => {
    const res = unlockBranch(gameStateRef.current, templateId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleAssignBranchStaff = useCallback((branchId: string, staffId: string) => {
    const res = assignBranchStaff(gameStateRef.current, branchId, staffId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playClick(); }
  }, [commitState]);

  const handleRemoveBranchStaff = useCallback((branchId: string, staffId: string) => {
    const res = removeBranchStaff(gameStateRef.current, branchId, staffId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playClick(); }
  }, [commitState]);

  const handleChangeVolume = useCallback((v: number) => {
    setMasterVolume(v);
    soundRef.current?.setVolume(v);
    try {
      window.localStorage.setItem('haunt-tycoon-master-volume', String(v));
    } catch {
      // 本機儲存寫入失敗不影響遊戲進行
    }
  }, []);

  const handleLaunchFestival = useCallback((festivalId: FestivalId) => {
    const res = launchSpecialFestival(gameStateRef.current, festivalId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleStopAllVenues = useCallback(() => {
    commitState(stopAllVenuesGracefully(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleResumeAllVenues = useCallback(() => {
    commitState(resumeAllVenues(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleBuyMembership = useCallback(() => {
    const res = buyMembershipProgram(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleSelectInsurance = useCallback((plan: InsurancePlanId) => {
    commitState(setInsurancePlan(gameStateRef.current, plan), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleRepairAllVenues = useCallback(() => {
    const res = repairAllVenues(gameStateRef.current);
    if (res.repairedCount > 0) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleSetAllStaffDuty = useCallback((resting: boolean) => {
    commitState(setAllStaffDuty(gameStateRef.current, resting), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleBuyCurbsideService = useCallback(() => {
    const res = buyCurbsideService(gameStateRef.current);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleResearchTech = useCallback((techId: string) => {
    const res = researchTech(gameStateRef.current, techId);
    if (res.ok) { commitState(res.nextState, true); soundRef.current?.playSettlementChime(); }
  }, [commitState]);

  const handleToggleNightmareMode = useCallback(() => {
    commitState(toggleNightmareMode(gameStateRef.current), false);
    soundRef.current?.playClick();
  }, [commitState]);

  const handleDismissEventBanner = useCallback(() => {
    commitState(dismissEventBanner(gameStateRef.current), false);
  }, [commitState]);

  const handleExportSaveJson = useCallback(() => {
    const jsonStr = exportSaveJson(gameStateRef.current);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `haunt-tycoon-save-s${gameStateRef.current.sessionCount}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // m-09: 延後回收 object URL，避免行動裝置在資源尚未讀取前就撤銷而攔截下載
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    soundRef.current?.playClick();
  }, []);

  const handleImportSaveJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      const res = importSaveJson(raw);
      if (res.ok && res.state) {
        // 載入新進度後關閉可能過時的舊報告彈窗與結算提示，避免殘留上一輪資料
        setInspectedReport(null);
        clearSettlementToast();
        commitState(res.state, true);
        setActiveDrawer(null);
        setActiveCamera('overview');
        setMode('playing');
        sceneControllerRef.current?.snapToGameplayOverview(res.state.activeVenue);
        soundRef.current?.setVenueTheme(res.state.activeVenue);
        soundRef.current?.playSettlementChime();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [commitState, clearSettlementToast],
  );

  const handleResolveDecisionEvent = useCallback(
    (choice: 'a' | 'b') => {
      commitState(resolveInteractiveEvent(gameStateRef.current, choice), true);
      soundRef.current?.playSettlementChime();
    },
    [commitState],
  );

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
        // 載入新進度後關閉可能過時的舊報告彈窗與結算提示，避免殘留上一輪資料
        setInspectedReport(null);
        clearSettlementToast();
        commitState(loaded, false);
        setActiveDrawer(null);
        setActiveCamera('overview');
        setMode('playing');
        sceneControllerRef.current?.snapToGameplayOverview(loaded.activeVenue);
        soundRef.current?.playClick();
      }
    },
    [commitState, clearSettlementToast],
  );

  const handleInspectSettlementToast = useCallback(
    (report: SessionReport) => {
      clearSettlementToast();
      setInspectedReport(report);
      soundRef.current?.playClick();
    },
    [clearSettlementToast],
  );

  const handleDismissSettlement = useCallback(() => {
    setInspectedReport(null);
    soundRef.current?.playClick();
  }, []);

  const handleStopAndOpenUpgrades = useCallback(() => {
    setInspectedReport(null);
    const stopped = requestGracefulStop(gameStateRef.current);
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
        setFollowGuestId(null);
        sceneControllerRef.current?.setFollowGuest(null);
        sceneControllerRef.current?.setCameraPreset('overview', themeId);
        soundRef.current?.setVenueTheme(themeId);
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
        setFollowGuestId(null);
        sceneControllerRef.current?.setFollowGuest(null);
        sceneControllerRef.current?.setCameraPreset('overview', themeId);
        soundRef.current?.setVenueTheme(themeId);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  // === v16.2 Director's Cut Handlers ===
  const handleCastDirectorSkill = useCallback(
    (skillId: DirectorSkillId) => {
      const prev = gameStateRef.current;
      const next = triggerDirectorSkill(prev, skillId);
      if (next !== prev) {
        commitState(next, false);
        if (skillId === 'power_surge') {
          soundRef.current?.playBlackoutSurge();
          sceneControllerRef.current?.triggerShockwave(0, 0, 0xf87171);
        } else if (skillId === 'fog_overdrive') {
          soundRef.current?.playFogOverdrive();
          sceneControllerRef.current?.triggerShockwave(0, 0, 0x38bdf8);
        } else {
          soundRef.current?.playDirectorSkill();
          sceneControllerRef.current?.triggerShockwave(0, 0, 0x34d399);
        }
      }
    },
    [commitState],
  );

  const handleCaptureAnomaly = useCallback(
    (anomalyId: string, x: number, z: number) => {
      const prev = gameStateRef.current;
      const next = capturePhantomAnomaly(prev, anomalyId);
      if (next !== prev) {
        commitState(next, true);
        soundRef.current?.playAnomalyCapture();
        sceneControllerRef.current?.triggerShockwave(x, z, 0xc084fc);
        sceneControllerRef.current?.focusPoint(x, z);
      }
    },
    [commitState],
  );

  const handleSelectNightModifier = useCallback(
    (modId: NightModifierId) => {
      commitState(setNightModifier(gameStateRef.current, modId), false);
      soundRef.current?.playClick();
    },
    [commitState],
  );

  const handleApplyBlueprint = useCallback(
    (bpId: DirectorBlueprintId) => {
      const prev = gameStateRef.current;
      const next = applyDirectorBlueprint(prev, bpId);
      if (next !== prev) {
        commitState(next, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );

  const handleCloseInspector = useCallback(() => {
    const next = selectInspectorGuest(gameStateRef.current, null);
    commitState(next, false);
    setFollowGuestId(null);
    sceneControllerRef.current?.setFollowGuest(null);
  }, [commitState]);

  const handleScareInspectedGuest = useCallback(
    (guestId: string) => {
      const prev = gameStateRef.current;
      const next = interactWithInspectedGuest(prev, guestId, 'scare');
      if (next !== prev) {
        commitState(next, false);
        soundRef.current?.playScareSting('combo');
      }
    },
    [commitState],
  );

  const handleCalmInspectedGuest = useCallback(
    (guestId: string) => {
      const prev = gameStateRef.current;
      const next = interactWithInspectedGuest(prev, guestId, 'calm');
      if (next !== prev) {
        commitState(next, false);
        soundRef.current?.playClick();
      }
    },
    [commitState],
  );

  const handleClaimDirectorMission = useCallback(
    (templateId: string) => {
      const prev = gameStateRef.current;
      const next = claimDirectorMission(prev, templateId);
      if (next !== prev) {
        commitState(next, true);
        soundRef.current?.playSettlementChime();
      }
    },
    [commitState],
  );



  const handleSetSymphonyMovement = useCallback((movId: SymphonyMovementId) => {
    const next: GameState = {
      ...gameStateRef.current,
      v16_5: { ...gameStateRef.current.v16_5, unlockedSealIds: [...gameStateRef.current.v16_5.unlockedSealIds] },
      consoleState: { ...gameStateRef.current.consoleState },
    };
    const res = setSymphonyMovement(next, movId);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playShowtimeStep(1);
    }
  }, [commitState]);

  const handleTriggerGrandFinale = useCallback(() => {
    const next: GameState = {
      ...gameStateRef.current,
      guests: gameStateRef.current.guests.map((g) => ({ ...g })),
      v16_2: {
        ...gameStateRef.current.v16_2,
        skillCooldowns: { ...gameStateRef.current.v16_2.skillCooldowns },
      },
      v16_4: { ...gameStateRef.current.v16_4 },
      v16_5: { ...gameStateRef.current.v16_5, unlockedSealIds: [...gameStateRef.current.v16_5.unlockedSealIds] },
      consoleState: { ...gameStateRef.current.consoleState },
    };
    const res = triggerGrandFinale(next);
    if (res.ok) {
      next.v16_3 = syncDirectorMissions(next);
      commitState(next);
      soundRef.current?.playGrandFinale();
    } else {
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleSmartOptimize = useCallback(() => {
    const res = runSmartOptimizeWithPreset(gameStateRef.current);
    commitState(res.nextState);
    soundRef.current?.playRelicForge();
  }, [commitState]);

  const handleSetOptimizePreset = useCallback((preset: OptimizePresetId) => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_6: cur.v16_6 ? { ...cur.v16_6 } : cur.v16_6,
      consoleState: { ...cur.consoleState },
    };
    const res = setOptimizePreset(next, preset);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleToggleSchedule = useCallback((enabled: boolean) => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_5: cur.v16_5 ? { ...cur.v16_5 } : cur.v16_5,
      v16_6: cur.v16_6 ? { ...cur.v16_6, schedule: { ...cur.v16_6.schedule } } : cur.v16_6,
      consoleState: { ...cur.consoleState },
    };
    const res = updateMidnightSchedule(next, { enabled });
    if (res.ok) {
      commitState(next);
      soundRef.current?.playClick();
      soundRef.current?.setSymphonyAcousticProfile(
        next.v16_5?.activeMovement ?? 'serene_overture',
        (next.v16_5?.grandFinaleTimer ?? 0) > 0,
      );
    }
  }, [commitState]);

  const handleApplySchedulePreset = useCallback((presetId: string) => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_5: cur.v16_5 ? { ...cur.v16_5 } : cur.v16_5,
      v16_6: cur.v16_6 ? { ...cur.v16_6, schedule: { ...cur.v16_6.schedule } } : cur.v16_6,
      consoleState: { ...cur.consoleState },
    };
    const res = applySchedulePreset(next, presetId);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playRelicForge();
      soundRef.current?.setSymphonyAcousticProfile(
        next.v16_5?.activeMovement ?? 'serene_overture',
        (next.v16_5?.grandFinaleTimer ?? 0) > 0,
      );
    }
  }, [commitState]);

  const handleSummonRiftBoss = useCallback(() => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_6: cur.v16_6 ? { ...cur.v16_6 } : cur.v16_6,
      consoleState: { ...cur.consoleState },
    };
    const res = summonRiftBoss(next);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playRelicForge();
    }
  }, [commitState]);

  const handleStrikeRiftBoss = useCallback(() => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_4: cur.v16_4 ? { ...cur.v16_4 } : cur.v16_4,
      v16_5: cur.v16_5 ? { ...cur.v16_5 } : cur.v16_5,
      v16_6: cur.v16_6
        ? {
            ...cur.v16_6,
            activeRiftBoss: cur.v16_6.activeRiftBoss ? { ...cur.v16_6.activeRiftBoss } : null,
          }
        : cur.v16_6,
      consoleState: { ...cur.consoleState },
    };
    const res = strikeRiftBoss(next);
    if (res.ok) {
      commitState(next);
      if (res.defeated) soundRef.current?.playRiftBossDefeated();
      else soundRef.current?.playRelicForge();
    }
  }, [commitState]);

  const handleSelectWingContract = useCallback((contractId: string) => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_6: cur.v16_6 ? { ...cur.v16_6 } : cur.v16_6,
      consoleState: { ...cur.consoleState },
    };
    const res = selectWingContract(next, contractId);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleClaimBounty = useCallback((bountyId: string) => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_4: cur.v16_4 ? { ...cur.v16_4 } : cur.v16_4,
      v16_7: cur.v16_7 ? { ...cur.v16_7, claimedBountyIds: [...cur.v16_7.claimedBountyIds] } : cur.v16_7,
      consoleState: { ...cur.consoleState },
    };
    const res = claimDirectorBounty(next, bountyId);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playRiftBossDefeated();
    }
  }, [commitState]);

  const handleClaimAllBounties = useCallback(() => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_4: cur.v16_4 ? { ...cur.v16_4 } : cur.v16_4,
      v16_7: cur.v16_7 ? { ...cur.v16_7, claimedBountyIds: [...cur.v16_7.claimedBountyIds] } : cur.v16_7,
      consoleState: { ...cur.consoleState },
    };
    const res = claimAllReadyBounties(next);
    if (res.claimedCount > 0) {
      commitState(next);
      soundRef.current?.playRiftBossDefeated();
    } else {
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleSetFestival = useCallback((festId: NocturneFestivalId) => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_8: cur.v16_8 ? { ...cur.v16_8 } : cur.v16_8,
      consoleState: { ...cur.consoleState },
    };
    const res = setNocturneFestival(next, festId);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playRelicForge();
    } else {
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleTriggerOverdrive = useCallback(() => {
    const cur = gameStateRef.current;
    const next = {
      ...cur,
      v16_4: cur.v16_4 ? { ...cur.v16_4 } : cur.v16_4,
      v16_5: cur.v16_5 ? { ...cur.v16_5 } : cur.v16_5,
      v16_8: cur.v16_8 ? { ...cur.v16_8 } : cur.v16_8,
      consoleState: { ...cur.consoleState },
    };
    const res = triggerPhantomOverdrive(next);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playGrandFinale();
    } else {
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleForgeRelic = useCallback((relicId: string) => {
    const next: GameState = {
      ...gameStateRef.current,
      v16_4: {
        ...gameStateRef.current.v16_4,
        forgedRelicIds: [...gameStateRef.current.v16_4.forgedRelicIds],
        venueRelicSockets: { ...gameStateRef.current.v16_4.venueRelicSockets },
      },
      consoleState: { ...gameStateRef.current.consoleState },
    };
    const res = forgeCursedRelic(next, relicId);
    if (res.ok) {
      next.v16_3 = syncDirectorMissions(next);
      commitState(next);
      soundRef.current?.playRelicForge();
    } else {
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleSocketRelic = useCallback((venueId: VenueThemeId, relicId: string | null) => {
    const next: GameState = {
      ...gameStateRef.current,
      v16_4: {
        ...gameStateRef.current.v16_4,
        venueRelicSockets: { ...gameStateRef.current.v16_4.venueRelicSockets },
      },
      consoleState: { ...gameStateRef.current.consoleState },
    };
    const res = socketRelicToVenue(next, venueId, relicId);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playRelicForge();
    }
  }, [commitState]);

  const handleAutoSocketRelics = useCallback(() => {
    const next: GameState = {
      ...gameStateRef.current,
      v16_4: {
        ...gameStateRef.current.v16_4,
        venueRelicSockets: { ...gameStateRef.current.v16_4.venueRelicSockets },
      },
      consoleState: { ...gameStateRef.current.consoleState },
    };
    const res = autoSocketBestRelics(next);
    if (res.ok) {
      commitState(next);
      soundRef.current?.playRelicForge();
    }
  }, [commitState]);

  const handleResolveNightCrisis = useCallback((optionId: string) => {
    const next: GameState = {
      ...gameStateRef.current,
      guests: gameStateRef.current.guests.map((g) => ({ ...g })),
      venueDurability: { ...gameStateRef.current.venueDurability },
      consoleState: { ...gameStateRef.current.consoleState },
      v16_4: {
        ...gameStateRef.current.v16_4,
        activeCrisis: gameStateRef.current.v16_4.activeCrisis
          ? { ...gameStateRef.current.v16_4.activeCrisis }
          : null,
      },
    };
    const res = resolveNightCrisis(next, optionId);
    if (res.ok) {
      next.v16_3 = syncDirectorMissions(next);
      commitState(next);
      setCrisisModalOpen(false);
      soundRef.current?.playShowtimeStep(2);
    }
  }, [commitState]);

  const handleRerollDirectorMissions = useCallback(() => {
    const prev = gameStateRef.current;
    const next = rerollDirectorMissions(prev);
    if (next !== prev) {
      commitState(next, false);
      soundRef.current?.playClick();
    }
  }, [commitState]);

  const handleSpotlightGuest = useCallback(
    (guestId: string) => {
      const prev = gameStateRef.current;
      const next = interactGuestAdvanced(prev, guestId, 'spotlight_stream');
      if (next !== prev) {
        commitState(next, true);
        soundRef.current?.playAnomalyCapture();
        const g = (next.guests ?? []).find((x) => x.id === guestId);
        if (g) sceneControllerRef.current?.triggerShockwave(g.x, g.z, 0xc084fc);
      }
    },
    [commitState],
  );

  const handleEscortGuest = useCallback(
    (guestId: string) => {
      const prev = gameStateRef.current;
      const next = interactGuestAdvanced(prev, guestId, 'vip_escort_exit');
      if (next !== prev) {
        commitState(next, false);
        soundRef.current?.playDirectorSkill();
        const g = (next.guests ?? []).find((x) => x.id === guestId);
        if (g) sceneControllerRef.current?.triggerShockwave(g.x, g.z, 0x34d399);
      }
    },
    [commitState],
  );

  const handleToggleFollowGuest = useCallback((guestId: string) => {
    setFollowGuestId((prev) => {
      const next = prev === guestId ? null : guestId;
      sceneControllerRef.current?.setFollowGuest(next);
      return next;
    });
    soundRef.current?.playClick();
  }, []);

  const inspectedGuest = useMemo(() => {
    const id = gameState.v16_2?.selectedGuestId;
    if (!id) return null;
    const hGuest = (gameState.guests ?? []).find((g) => g.id === id && !g.exited);
    if (hGuest) return hGuest;
    for (const run of Object.values(gameState.expansionRuns ?? {})) {
      const eg = (run?.guests ?? []).find((g) => g.id === id && !g.exited);
      if (eg) return eg;
    }
    return null;
  }, [gameState.v16_2?.selectedGuestId, gameState.guests, gameState.expansionRuns]);

  const metrics = useMemo(
    () => computeVenueMetrics(gameState.purchasedUpgrades, gameState.activeVenue ?? 'hospital', gameState.slotConfigs),
    [gameState.purchasedUpgrades, gameState.activeVenue, gameState.slotConfigs],
  );

  const hasAutoSave = Boolean(saveSlots[0]?.savedAt);

  return (
    <main
      aria-label="驚魂館 Tycoon 經營主畫面"
      className={`relative w-screen h-screen overflow-hidden bg-[#090d0c] ${gameState.v3?.hudContrastMode === 'high_contrast' ? 'contrast-115 saturate-110' : ''}`}
    >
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
          <GuestMarkers markers={guestMarkers} activeVenue={gameState.activeVenue} />

          {cinemaTour ? (
            <div className="fixed top-4 right-4 z-30 flex items-center gap-2">
              <button
                type="button"
                data-testid="btn-exit-cinema-tour"
                onClick={() => { setCinemaTour(false); soundRef.current?.playClick(); }}
                className="hud-glass hud-btn-press px-3.5 py-2 rounded-full border border-[#34d399]/70 text-xs font-semibold text-[#6ee7b7] hover:bg-[#142c24] shadow-lg cursor-pointer"
              >
                退出電影巡禮 [T / Esc]
              </button>
            </div>
          ) : (
          <>
          <TopHud
            state={gameState}
            metrics={metrics}
            muted={muted}
            onSetSpeed={handleSetSpeed}
            onToggleAutoAssist={handleToggleAutoAssist}
            onToggleMute={handleToggleMute}
            onPause={() => setMode('paused')}
            onOpenHelp={() => setHelpOpen(true)}
            autoTour={autoTour}
            onToggleAutoTour={() => { setAutoTour((v) => !v); soundRef.current?.playClick(); }}
            onEmergencyFixIncident={handleEmergencyFixIncident}
            onOpenCommandPalette={() => { setCommandPaletteOpen(true); soundRef.current?.playClick(); }}
            onCaptureAnomaly={handleCaptureAnomaly}
            onOpenDirectorDrawer={() => { setActiveDrawer('v16_2director'); soundRef.current?.playClick(); }}
            onOpenCrisisModal={() => { setCrisisModalOpen(true); soundRef.current?.playCrisisAlert(); }}
            cinemaTour={cinemaTour}
            onToggleCinemaTour={() => { setCinemaTour((v) => !v); soundRef.current?.playClick(); }}
            onTriggerGrandFinale={handleTriggerGrandFinale}
            onStrikeRiftBoss={handleStrikeRiftBoss}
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
            onManualScare={handleManualScare}
            onIntercomHint={handleIntercomHint}
            onQuickRepair={handleQuickRepair}
          onRescueLost={handleRescueLost}
            onEscortSprint={handleEscortSprint}
            onCastDirectorSkill={handleCastDirectorSkill}
          />
          </>
          )}

          <ManagementDrawer
            activeTab={activeDrawer}
            state={gameState}
            metrics={metrics}
            saveSlots={saveSlots}
            onClose={() => setActiveDrawer(null)}
            onSelectTab={(tab) => setActiveDrawer(tab)}
            onBuyUpgrade={handleBuyUpgrade}
            onUnlockVenue={handleUnlockVenue}
            onSwitchVenue={handleSwitchVenue}
            onGracefulStop={handleGracefulStop}
            onForcedStop={handleForcedStop}
            onResume={handleResumeOps}
            onChangeTicketPrice={handleTicketPriceChange}
            onChangeVenueTicketPrice={handleVenueTicketPriceChange}
            onToggleComboPass={handleToggleComboPass}
            onVenueGracefulStop={handleVenueGracefulStop}
            onVenueForcedStop={handleVenueForcedStop}
            onVenueResume={handleVenueResume}
            onHireStaff={handleHireStaff}
            onAssignStaff={handleAssignStaff}
            onToggleStaffRest={handleToggleStaffRest}
            onSelectCampaign={handleSelectCampaign}
            onRepairVenue={handleRepairVenue}
            onAcceptContract={handleAcceptContract}
            onAbandonContract={handleAbandonContract}
            onToggleNightmareMode={handleToggleNightmareMode}
            onExportSaveJson={handleExportSaveJson}
            onImportSaveJson={handleImportSaveJson}
            onTrainStaff={handleTrainStaff}
            onToggleAutoRepair={handleToggleAutoRepair}
            onUpgradePower={handleUpgradePower}
            onBuyGenerator={handleBuyGenerator}
            onBuySafetyStation={handleBuySafetyStation}
            onUpgradeSecurity={handleUpgradeSecurity}
            onTakeLoan={handleTakeLoan}
            onRepayLoanEarly={handleRepayLoanEarly}
            onSelectSeasonalTheme={handleSelectSeasonalTheme}
            onResearchMerch={handleResearchMerch}
            onSelectScareScript={handleSelectScareScript}
            onResearchTech={handleResearchTech}
            onUpgradeSignboard={handleUpgradeSignboard}
            onBuyCurbsideService={handleBuyCurbsideService}
            onBuyMembership={handleBuyMembership}
            onSelectInsurance={handleSelectInsurance}
            onRepairAllVenues={handleRepairAllVenues}
            onSetAllStaffDuty={handleSetAllStaffDuty}
            onLaunchFestival={handleLaunchFestival}
            onStopAllVenues={handleStopAllVenues}
            onResumeAllVenues={handleResumeAllVenues}
            onOpenFranchise={handleOpenFranchise}
            onUnlockAll={handleUnlockAll}
            onSetDynamicPricing={handleSetDynamicPricing}
            onSetWaiverMode={handleSetWaiverMode}
            onSetScent={handleSetScent}
            onToggleStaffBonus={handleToggleStaffBonus}
            onToggleContrast={handleToggleContrast}
            onBuyV3OneTime={handleBuyV3OneTime}
            onUpgradeV3Tier={handleUpgradeV3Tier}
            onDepositTreasury={handleDepositTreasury}
            onWithdrawTreasury={handleWithdrawTreasury}
            onClaimGrant={handleClaimGrant}
            onEnterAward={handleEnterAward}
            onTrainAllStaff={handleTrainAllStaff}
            onUpgradeV4Facility={handleUpgradeV4Facility}
            onIssueBond={handleIssueBond}
            onLaunchAnnualPass={handleLaunchAnnualPass}
            onAutoInvestV4={handleAutoInvestV4}
            onBuyV5Upgrade={handleBuyV5Upgrade}
            onToggleV5Policy={handleToggleV5Policy}
            onAutoInvestV5Batch={handleAutoInvestV5Batch}
            onEnableRecommendedPolicies={handleEnableRecommendedPolicies}
            onBuyV8Upgrade={handleBuyV8Upgrade}
            onBuyV8Batch={handleBuyV8Batch}
            onBuyV8CategoryAll={handleBuyV8CategoryAll}
            onAscend={handleAscend}
            onBuyV9Talent={handleBuyV9Talent}
            onClaimRivalBounty={handleClaimRivalBounty}
            onSaveScenario={handleSaveScenario}
            onSelectScenario={handleSelectScenario}
            onDeleteScenario={handleDeleteScenario}
            onRunFleetTuneUp={handleRunFleetTuneUp}
            onUpgradeUsherEscort={handleUpgradeUsherEscort}
            onBuyV15Item={handleBuyV15Item}
            onBuyV15Batch={handleBuyV15Batch}
            onBuyV15CategoryAll={handleBuyV15CategoryAll}
            onSetWingFocus={handleSetWingFocus}
            onToggleAutoInvestAll={handleToggleAutoInvestAll}
            onSupremeSweep={handleSupremeSweep}
            onUpgradeMultiplexVipPass={handleUpgradeMultiplexVipPass}
            onOptimizeMultiplexFlow={handleOptimizeMultiplexFlow}
            onSetPropSlot={handleSetPropSlot}
            onForceStaffStrike={handleForceStaffStrike}
            onPurchaseVip={handlePurchaseVip}
            onPlaceAd={handlePlaceAd}
            onToggleForumAd={handleToggleForumAd}
            onUnlockBranch={handleUnlockBranch}
            onAssignBranchStaff={handleAssignBranchStaff}
            onRemoveBranchStaff={handleRemoveBranchStaff}
            onSaveSlot={handleSaveSlot}
            onLoadSlot={handleLoadSlot}
            onCastDirectorSkill={handleCastDirectorSkill}
            onCaptureAnomaly={handleCaptureAnomaly}
            onSelectNightModifier={handleSelectNightModifier}
            onApplyBlueprint={handleApplyBlueprint}
            onClaimMission={handleClaimDirectorMission}
            onRerollMissions={handleRerollDirectorMissions}
            onForgeRelic={handleForgeRelic}
            onSocketRelic={handleSocketRelic}
            onAutoSocketRelics={handleAutoSocketRelics}
            onOpenCrisisModal={() => { setActiveDrawer(null); setCrisisModalOpen(true); }}
            onSetSymphonyMovement={handleSetSymphonyMovement}
            onTriggerGrandFinale={handleTriggerGrandFinale}
            onSmartOptimize={handleSmartOptimize}
            onSetOptimizePreset={handleSetOptimizePreset}
            onToggleSchedule={handleToggleSchedule}
            onApplySchedulePreset={handleApplySchedulePreset}
            onSummonRiftBoss={handleSummonRiftBoss}
            onStrikeRiftBoss={handleStrikeRiftBoss}
            onSelectWingContract={handleSelectWingContract}
            onClaimBounty={handleClaimBounty}
            onClaimAllBounties={handleClaimAllBounties}
            onSetFestival={handleSetFestival}
            onTriggerOverdrive={handleTriggerOverdrive}
          />

          <NightCrisisModal
            activeCrisis={crisisModalOpen ? gameState.v16_4?.activeCrisis ?? null : null}
            cash={gameState.cash}
            onResolve={handleResolveNightCrisis}
            onDefer={() => setCrisisModalOpen(false)}
          />

          <GuestInspectorCard
            guest={inspectedGuest}
            following={Boolean(inspectedGuest && followGuestId === inspectedGuest.id)}
            onClose={handleCloseInspector}
            onScareGuest={handleScareInspectedGuest}
            onCalmGuest={handleCalmInspectedGuest}
            onToggleFollow={handleToggleFollowGuest}
            onSpotlightGuest={handleSpotlightGuest}
            onEscortGuest={handleEscortGuest}
          />

          <CommandPalette
            open={commandPaletteOpen}
            state={gameState}
            onClose={() => setCommandPaletteOpen(false)}
            onSwitchVenue={handleSwitchVenue}
            onOpenDrawer={(tab) => {
              setActiveDrawer(tab);
              soundRef.current?.playClick();
            }}
            onCastSkill={handleCastDirectorSkill}
            onApplyBlueprint={handleApplyBlueprint}
            onToggleZen={() => setDockCollapsed((c) => !c)}
            onRepairAll={handleRepairAllVenues}
            onRescueLost={handleRescueLost}
            onSmartOptimize={handleSmartOptimize}
            onTriggerGrandFinale={handleTriggerGrandFinale}
            onSummonRiftBoss={handleSummonRiftBoss}
            onApplyClassicTrilogy={() => handleApplySchedulePreset('preset_classic_trilogy')}
            onTriggerOverdrive={handleTriggerOverdrive}
          />

          <EventBanner
            banner={gameState.activeEventBanner}
            onDismiss={handleDismissEventBanner}
          />

          <HotkeyHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

          <EventDecisionModal
            prompt={gameState.pendingDecisionEvent}
            onChoose={handleResolveDecisionEvent}
          />

          <SettlementToast
            report={settlementToast?.report ?? null}
            expiresAt={settlementToast?.expiresAt ?? 0}
            onInspect={handleInspectSettlementToast}
            onDismiss={clearSettlementToast}
          />

          <SettlementModal
            report={inspectedReport}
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
          masterVolume={masterVolume}
          onChangeVolume={handleChangeVolume}
          onReturnTitle={() => {
            setActiveDrawer(null);
            setMode('title');
          }}
        />
      )}
    </main>
  );
}
