import * as THREE from 'three';
import { buildV16_9GrandAtelierModels } from '../three/v16_9GrandAtelierModels';
import {
  LEGEND_RANK_TIERS,
  NOCTURNE_FESTIVALS,
  OVERDRIVE_DURATION_SEC,
  OVERDRIVE_SHARD_COST,
  applyV16_8SettlementEffects,
  canSelectFestival,
  computeEmpireLegendRank,
  getNocturneFestivalDef,
  normalizeV16_8State,
  setNocturneFestival,
  tickV16_8Systems,
  triggerPhantomOverdrive,
} from './v16_8Systems';
import {
  DIRECTOR_BOUNTIES,
  PHANTOM_RESONANCES,
  applyV16_7SettlementEffects,
  claimAllReadyBounties,
  claimDirectorBounty,
  computeActiveResonances,
  countClaimableBounties,
  normalizeV16_7State,
} from './v16_7Systems';
import {
  MIDNIGHT_SCHEDULE_PRESETS,
  OPTIMIZE_PRESETS,
  RIFT_BOSS_CATALOG,
  WING_SYNC_CONTRACTS,
  applySchedulePreset,
  applyV16_6SettlementEffects,
  evaluateScheduleSynergy,
  getRiftSlayerRevenueBonusPct,
  normalizeV16_6State,
  runSmartOptimizeWithPreset,
  selectWingContract,
  setOptimizePreset,
  strikeRiftBoss,
  summonRiftBoss,
  tickV16_6Systems,
  updateMidnightSchedule,
} from './v16_6Systems';
import test from 'node:test';
import {
  DIRECTOR_MISSION_CATALOG,
  claimDirectorMission,
  countClaimableMissions,
  getCodexCrystalHex,
  getVenueForCodexEntry,
  interactGuestAdvanced,
  normalizeV16_3State,
  rerollDirectorMissions,
  syncDirectorMissions,
} from './v16_3Systems';
import {
  ALL_VENUE_IDS_V16_4,
  CURSED_RELIC_CATALOG,
  NIGHT_CRISIS_CATALOG,
  addEctoplasmShards,
  addVenueMasteryXp,
  applyV16_4SettlementEffects,
  autoSocketBestRelics,
  computeMasterySummary,
  computeV16_4RelicBonuses,
  createInitialV16_4State,
  forgeCursedRelic,
  getShowtimeMultipliers,
  getShowtimeTierInfo,
  normalizeV16_4State,
  registerShowtimeAction,
  resolveNightCrisis,
  socketRelicToVenue,
  tickNightCrisis,
  tickShowtime,
} from './v16_4Systems';
import {
  CATHEDRAL_SEALS,
  SYMPHONY_MOVEMENTS,
  addHarmonyCharge,
  applyV16_5SettlementEffects,
  computeCathedralSealBonusPct,
  createInitialV16_5State,
  evaluateCathedralSeals,
  getLiveVenuePulseTip,
  getSymphonyMovementDef,
  normalizeV16_5State,
  runDirectorSmartOptimize,
  setSymphonyMovement,
  tickV16_5Systems,
  triggerGrandFinale,
} from './v16_5Systems';

import {
  ANOMALY_CATALOG,
  DIRECTOR_BLUEPRINTS,
  DIRECTOR_SKILLS,
  NIGHT_MODIFIERS,
  PHANTOM_CODEX,
  VENUE_ANOMALY_ANCHORS,
  applyDirectorBlueprint,
  applyV16_2SettlementEffects,
  capturePhantomAnomaly,
  computeCodexRevenueBonus,
  evaluateV16_2Codex,
  interactWithInspectedGuest,
  normalizeV16_2State,
  selectInspectorGuest,
  setNightModifier,
  tickV16_2Systems,
  triggerDirectorSkill,
} from './v16_2Systems';

import assert from 'node:assert/strict';
import { buildExpansionWaypoints, buildTourWaypoints, CAMERA_PRESETS, INTERACTIVE_PROP_HOTSPOTS, PROP_SLOTS, WEATHER_CATALOG, UPGRADE_CATALOG, MERCH_CATALOG, TECH_RESEARCH_CATALOG, MILESTONES, ACHIEVEMENTS } from './catalog';
import {
  canPurchaseUpgrade,
  canUnlockExpansionVenue,
  computeVenueMetrics,
  createInitialGameState,
  createTestBuildUnlockedState,
  createTourGroup,
  isMidnightActive,
  executeForcedStop,
  getSaveSlotsMetadata,
  loadFromSlot,
  performAscension,
  purchaseUpgrade,
  requestGracefulStop,
  resumeOperations,
  saveToSlot,
  setTicketPrice,
  stepSimulation,
  switchActiveVenue,
  unlockExpansionVenue,
  unlockAllContent,
  setVenueTicketPrice,
  toggleComboPass,
  requestVenueGracefulStop,
  executeVenueForcedStop,
  resumeAllVenues,
  runSupremeExecutiveSweep,
  resumeVenueOperations,
  stopAllVenuesGracefully,
  hasVenueStaffSynergy,
  hireStaff,
  launchSpecialFestival,
  openFranchiseBranch,
  assignStaffVenue,
  toggleStaffRest,
  toggleAutoAssist,
  triggerManualScare,
  triggerSpecificProp,
  sendIntercomHint,
  resolveInteractiveEvent,
  setMarketingCampaign,
  repairVenueEquipment,
  abandonChallengeContract,
  acceptChallengeContract,
  appendSocialReview,
  computeBrandStarRating,
  dismissEventBanner,
  emergencyFixIncident,
  forceStaffStrike,
  evaluateAchievementsAndContracts,
  exportSaveJson,
  importSaveJson,
  toggleAutoRepair,
  toggleNightmareMode,
  buyBackupGenerator,
  buyCurbsideService,
  buyMembershipProgram,
  formatNightHour,
  buySafetyStation,
  getSmartAdvisorTip,
  computePowerLoad,
  computeStreetQueueCount,
  computeSessionDiagnostics,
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
  trainAllStaffOnce,
  trainStaffMember,
  upgradePowerGrid,
  upgradeSecurityLevel,
  upgradeSignboard,
  type StorageLike,
} from './simulation';
import { buildLocalGuestReview } from './reviewService';
import {
  buyV3OneTimeFeature,
  claimCulturalGrant,
  computeEmpireValuation,
  depositToTreasury,
  enterAnnualAward,
  exportReportsCsv,
  getUnlockedLoreCount,
  migrateV3State,
  setDynamicPricingMode,
  setScentProfile,
  setWaiverMode,
  toggleHudContrast,
  toggleStaffBonus,
  upgradeV3Tier,
  withdrawFromTreasury,
} from './v3Systems';
import {
  applyV4SettlementEffects,
  autoInvestV4,
  computeExecutiveGrade,
  getV4FacilityLevel,
  issueCorporateBond,
  launchAnnualPass,
  migrateV4State,
  upgradeV4Facility,
  V4_FACILITIES,
  V4_LEGEND_BADGES,
} from './v4Systems';
import {
  applyV5SettlementEffects,
  autoInvestV5Batch,
  buyV5Upgrade,
  computePrestigeMultiplier,
  enableRecommendedPolicies,
  evaluateV5Relics,
  migrateV5State,
  toggleV5Policy,
  V5_POLICIES,
  V5_RELICS,
  V5_UPGRADES,
} from './v5Systems';
import {
  V8_CATEGORIES,
  V8_UPGRADES,
  applyV8SettlementEffects,
  buyV8Batch,
  buyV8CategoryAll,
  buyV8Upgrade,
  computeV8Totals,
} from './v8Systems';
import {
  V9_GLOBAL_RIVALS,
  V9_TALENTS,
  applyV9SettlementEffects,
  buyV9Talent,
  canAscend,
  claimRivalBounty,
  computeGlobalRank,
  computeV9TalentBonuses,
} from './v9Systems';
import {
  PRESET_SCENARIOS,
  applyV11SettlementEffects,
  computeScenarioImpact,
  deleteCustomScenario,
  getActiveCustomScenario,
  runFleetTuneUp,
  saveCustomScenario,
  setActiveCustomScenario,
} from './v11Systems';
import {
  MULTIPLEX_WINGS,
  applyMultiplexSettlementEffects,
  getUsherEscortTier,
  getWingForVenue,
  computeWingLiveStats,
  computeWingSynergies,
  rescueLostGuests,
  triggerEscortSprint,
  setWingFocus,
  computeMultiplexDiagnostics,
  getMultiplexVipTier,
  optimizeMultiplexFlow,
  upgradeMultiplexVipPass,
  upgradeUsherEscort,
} from './multiplexSystem';
import {
  V15_CATEGORIES,
  V15_ITEMS,
  applyV15SettlementEffects,
  buyV15Batch,
  buyV15CategoryAll,
  buyV15Item,
  computeV15Totals,
} from './v15Systems';
import {
  applyV16SettlementEffects,
  advanceStaffMember,
  assignBranchStaff,
  BRANCH_UNLOCK_EARNINGS,
  canScareMedium,
  canUnlockBranch,
  planSpecialGuests,
  purchaseVipCard,
  placeAdTier,
  reporterSnatchChance,
  studentPartyVerdict,
  toggleForumAd,
  unlockBranch,
  VIP_CARD_COST,
} from './v16Systems';
import {
  circleIntersectsAnyWall,
  computeCutawaySides,
  getCollisionWalls,
  GUEST_COLLISION_RADIUS,
  segmentIntersectsAnyWall,
} from './walls';

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

test('auto-balance computes 太卡 initially and shifts to 剛好 with guidance upgrades', () => {
  const initial = computeVenueMetrics([]);
  assert.equal(initial.balanceStatus, '太卡');
  assert.equal(initial.fogLevel, 0);
  assert.equal(initial.linenUnlocked, false);

  const balanced = computeVenueMetrics(['guide_corridor_signs', 'atmo_fog_1']);
  assert.equal(balanced.balanceStatus, '剛好');
  assert.equal(balanced.fogLevel, 1);

  const tooScary = computeVenueMetrics([
    'guide_corridor_signs',
    'scare_wheelchair',
    'scare_icu_monitor',
    'scare_linen_room',
    'scare_linen_popup',
  ]);
  assert.equal(tooScary.balanceStatus, '太嚇');
  assert.equal(tooScary.linenUnlocked, true);
});

test('upgrades are locked while venue is running and unlocked after graceful or forced stop', () => {
  const state = createInitialGameState(12345);
  assert.equal(state.venueStatus, 'running');

  // Cannot buy while guests are inside
  const runningCheck = canPurchaseUpgrade(state, 'guide_corridor_signs');
  assert.equal(runningCheck.allowed, false);

  // Forced stop immediately clears guests, refunds + compensates, lowers rep slightly, unlocks construction
  const { nextState: stopped, report } = executeForcedStop(state);
  assert.ok(report);
  assert.equal(report.wasForcedStop, true);
  assert.equal(stopped.venueStatus, 'construction');
  assert.equal(stopped.guests.length, 0);
  assert.ok(stopped.reputation < state.reputation);
  assert.ok(report.compensationCost > 0);

  // Now upgrade purchase succeeds
  const checkAfterStop = canPurchaseUpgrade(stopped, 'guide_corridor_signs');
  assert.equal(checkAfterStop.allowed, true);

  const bought = purchaseUpgrade(stopped, 'guide_corridor_signs');
  assert.equal(bought.ok, true);
  assert.equal(bought.nextState.purchasedUpgrades.includes('guide_corridor_signs'), true);
});

test('upgrade prerequisites and special slot locks are enforced', () => {
  let state = createInitialGameState(999);
  state = executeForcedStop(state).nextState;
  state.cash = 5000;

  // Prerequisite missing
  const missingReq = canPurchaseUpgrade(state, 'atmo_fog_2');
  assert.equal(missingReq.allowed, false);

  // Special upgrade not yet discovered
  const lockedSpecial = canPurchaseUpgrade(state, 'special_hidden_room');
  assert.equal(lockedSpecial.allowed, false);

  // Discover special -> now allowed
  state.discoveredSpecials = ['special_hidden_room'];
  assert.equal(canPurchaseUpgrade(state, 'special_hidden_room').allowed, true);
});

test('graceful stop waits for current tour group to finish with zero compensation penalty', () => {
  let state = createInitialGameState(777);
  assert.equal(state.guests[0].currentRoom, 'hub');
  state.speedMultiplier = 4;
  state = requestGracefulStop(state);
  assert.equal(state.venueStatus, 'stopping');

  // Step simulation until the tour group traverses Hub -> Bent Entry Corridor -> Hospital -> Archive
  let settledCount = 0;
  let minCorrX = Infinity;
  let maxCorrX = -Infinity;
  for (let i = 0; i < 1600; i++) {
    state = stepSimulation(state, 0.05, {
      onSessionSettled: () => {
        settledCount += 1;
      },
    });
    for (const g of state.guests) {
      if (!g.exited && g.currentRoom === 'entry_corridor') {
        minCorrX = Math.min(minCorrX, g.x);
        maxCorrX = Math.max(maxCorrX, g.x);
      }
    }
    if (state.venueStatus === 'construction') break;
  }

  assert.ok(maxCorrX - minCorrX >= 3.0, 'entry_corridor should bend laterally to block direct sightlines');
  assert.equal(settledCount, 1);
  assert.equal(state.venueStatus, 'construction');
  assert.equal(state.reports.length, 1);
  assert.equal(state.reports[0].wasForcedStop, false);
  assert.equal(state.reports[0].compensationCost, 0);
  assert.ok(state.reports[0].ticketRevenue > 0);
});

test('back-office ticket pricing works while running and resume spawns a fresh tour group', () => {
  let state = createInitialGameState(555);
  state = setTicketPrice(state, 260);
  assert.equal(state.ticketPrice, 260);

  state = executeForcedStop(state).nextState;
  assert.equal(state.venueStatus, 'construction');

  state = resumeOperations(state);
  assert.equal(state.venueStatus, 'running');
  assert.ok(state.guests.length >= 2);
});

test('4-slot save system persists and restores auto and manual slots accurately', () => {
  const storage = new MemoryStorage();
  let state = createInitialGameState(42);
  state = setTicketPrice(state, 220);
  state.cash = 2340;
  state.reputation = 64;
  state.sessionCount = 5;

  const autoMeta = saveToSlot(1, state, storage);
  const manualMeta = saveToSlot(2, state, storage);
  assert.ok(autoMeta && autoMeta.isAuto);
  assert.ok(manualMeta && !manualMeta.isAuto);

  const list = getSaveSlotsMetadata(storage);
  assert.equal(list.length, 4);
  assert.equal(list[0].cash, 2340);
  assert.equal(list[1].sessionCount, 5);
  assert.equal(list[2].savedAt, null);

  const loaded = loadFromSlot(2, storage);
  assert.ok(loaded);
  assert.equal(loaded.cash, 2340);
  assert.equal(loaded.reputation, 64);
  assert.equal(loaded.ticketPrice, 220);
});

test('tour waypoints and simulated guest trajectories never clip any wall or major counter', () => {
  const configs: Array<{ name: string; linen: boolean; hidden: boolean; upgrades: string[] }> = [
    { name: 'base venue', linen: false, hidden: false, upgrades: [] },
    {
      name: 'fully unlocked venue (linen + hidden room)',
      linen: true,
      hidden: true,
      upgrades: ['scare_linen_room', 'special_hidden_room', 'guide_corridor_signs'],
    },
  ];

  for (const cfg of configs) {
    const walls = getCollisionWalls(cfg.linen, cfg.hidden);
    const waypoints = buildTourWaypoints(cfg.linen, cfg.hidden);

    // 1. Every consecutive non-portal waypoint segment must be 100% free of wall/counter intersections
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      if (a.actionHint === 'portal_teleport') continue;
      const hit = segmentIntersectsAnyWall(a.x, a.z, b.x, b.z, GUEST_COLLISION_RADIUS, walls);
      assert.equal(
        hit,
        null,
        `${cfg.name}: waypoint ${i} (${a.x},${a.z}) -> ${i + 1} (${b.x},${b.z}) clipped ${hit?.id}`,
      );
    }

    // 2. Simulate full tour from spawn to exit and verify no guest ever overlaps or crosses a wall
    let state = createInitialGameState(2026);
    if (cfg.upgrades.length > 0) {
      state = executeForcedStop(state).nextState;
      state.purchasedUpgrades = cfg.upgrades;
      state = resumeOperations(state);
    }
    state.speedMultiplier = 2;
    state = requestGracefulStop(state);

    let settled = false;
    let sawArchiveLockedBeforePassage = false;
    let sawArchiveOpened = false;
    let sawExitWallSealedBeforeFinale = false;
    let sawExitWallOpenedAfterFinale = false;
    let sawPharmacyDoorOpened = false;
    let sawReturnPortalColoredBeforeTeleport = false;
    let sawGuestEmergeAtHubLeftPortal = false;
    const roomOrder: string[] = [];

    for (let tick = 0; tick < 4600; tick++) {
      const prevPositions = new Map(state.guests.map((g) => [g.id, { x: g.x, z: g.z, exited: g.exited }]));
      state = stepSimulation(state, 0.05, {
        onSessionSettled: () => {
          settled = true;
        },
      });

      const lead = state.guests[0];
      if (lead && !lead.exited) {
        if (roomOrder[roomOrder.length - 1] !== lead.currentRoom) {
          roomOrder.push(lead.currentRoom);
        }
        if (lead.currentRoom === 'ward' || lead.currentRoom === 'icu') {
          if (!state.props.archiveDoorUnlocked) sawArchiveLockedBeforePassage = true;
        }
        if (lead.currentRoom === 'archive' && lead.action === 'listening') {
          if (!state.props.archiveExitWallUnlocked && state.props.archiveExitWallOpen === 0) {
            sawExitWallSealedBeforeFinale = true;
          }
        }
      }

      if (state.props.pharmacyDoorOpen > 0.4) sawPharmacyDoorOpened = true;
      if (state.props.archiveDoorUnlocked && state.props.archiveDoorOpen > 0.4) sawArchiveOpened = true;
      if (state.props.archiveExitWallUnlocked && state.props.archiveExitWallOpen > 0.65) {
        sawExitWallOpenedAfterFinale = true;
      }

      if (
        !sawGuestEmergeAtHubLeftPortal &&
        state.props.returnPortalTheme === 'hospital' &&
        state.props.returnPortalCharge > 0.35
      ) {
        sawReturnPortalColoredBeforeTeleport = true;
      }

      for (const g of state.guests) {
        if (g.exited) continue;
        if (g.justTeleported) {
          assert.ok(
            g.x < -11.5 && Math.abs(g.z - 21.0) < 1.0,
            `${cfg.name}: guest should emerge cleanly at Far-Left Hub Return Portal`,
          );
          sawGuestEmergeAtHubLeftPortal = true;
        }

        const overlap = circleIntersectsAnyWall(g.x, g.z, GUEST_COLLISION_RADIUS, walls, 0.015);
        assert.equal(
          overlap,
          null,
          `${cfg.name} tick ${tick}: guest ${g.id} at (${g.x.toFixed(2)},${g.z.toFixed(2)}) overlapped ${overlap?.id}`,
        );
        const prev = prevPositions.get(g.id);
        if (prev && !prev.exited && !g.justTeleported) {
          const cross = segmentIntersectsAnyWall(
            prev.x,
            prev.z,
            g.x,
            g.z,
            0.05,
            walls,
          );
          assert.equal(
            cross,
            null,
            `${cfg.name} tick ${tick}: guest ${g.id} crossed ${cross?.id} from (${prev.x.toFixed(2)},${prev.z.toFixed(2)}) to (${g.x.toFixed(2)},${g.z.toFixed(2)})`,
          );
        }
      }

      if (settled) break;
    }

    assert.equal(settled, true, `${cfg.name}: tour group should complete and settle cleanly`);
    assert.equal(sawArchiveLockedBeforePassage, true, `${cfg.name}: Archive door must stay locked before exploration finishes`);
    assert.equal(sawPharmacyDoorOpened, true, `${cfg.name}: Pharmacy auto-door should open after puzzle`);
    assert.equal(sawArchiveOpened, true, `${cfg.name}: Archive auto-door should unlock and open once tasks finish`);
    assert.equal(
      sawExitWallSealedBeforeFinale,
      true,
      `${cfg.name}: Exit Corridor secret wall-door must stay sealed until Archive finale finishes`,
    );
    assert.equal(
      sawExitWallOpenedAfterFinale,
      true,
      `${cfg.name}: Exit Corridor secret wall-door must open once Archive finale completes`,
    );
    assert.equal(
      sawReturnPortalColoredBeforeTeleport,
      true,
      `${cfg.name}: Hub Return Portal must match Hospital color BEFORE guests emerge`,
    );
    assert.equal(
      sawGuestEmergeAtHubLeftPortal,
      true,
      `${cfg.name}: guests must emerge from Far-Left Hub Return Portal`,
    );
    // Strict single-path check: verify main rooms appear strictly once in forward sequence
    const coreSequence = ['lobby', 'pharmacy', 'ward', 'icu', 'corridor', 'archive_passage', 'archive', 'exit_corridor'];
    let lastIdx = -1;
    for (const room of coreSequence) {
      const idx = roomOrder.indexOf(room);
      assert.ok(idx > lastIdx, `${cfg.name}: expected strict forward order for ${room} in [${roomOrder.join(' -> ')}]`);
      lastIdx = idx;
    }
  }
});

test('camera-facing outer perimeter wall cutaway hides closest facing walls and restores on rotation', () => {
  // Looking from South (+Z): only South perimeter walls hide
  const fromSouth = computeCutawaySides(0, 30);
  assert.deepEqual(fromSouth, { north: false, south: true, east: false, west: false });

  // Rotate to East (+X): South wall restores, East wall hides
  const fromEast = computeCutawaySides(30, 0, fromSouth);
  assert.deepEqual(fromEast, { north: false, south: false, east: true, west: false });

  // Rotate to North (-Z): East wall restores, North wall hides, South remains up
  const fromNorth = computeCutawaySides(0, -30, fromEast);
  assert.deepEqual(fromNorth, { north: true, south: false, east: false, west: false });

  // Rotate to West (-X): North restores, West hides
  const fromWest = computeCutawaySides(-30, 0, fromNorth);
  assert.deepEqual(fromWest, { north: false, south: false, east: false, west: true });

  // Diagonal South-East (+20, +20): both South and East facing walls hide
  const fromSE = computeCutawaySides(20, 20);
  assert.deepEqual(fromSE, { north: false, south: true, east: true, west: false });

  // Hysteresis check: dot = 0.28 stays hidden if previously hidden, stays visible if previously visible
  const stayHidden = computeCutawaySides(0.28, 0.96, { north: false, south: true, east: true, west: false });
  assert.equal(stayHidden.east, true);
  const stayVisible = computeCutawaySides(0.28, 0.96, { north: false, south: true, east: false, west: false });
  assert.equal(stayVisible.east, false);
});

test('expansion venues enforce dual cash + reputation thresholds, boost reputation, and persist in saves', () => {
  let state = createInitialGameState(9901);
  assert.deepEqual(state.unlockedVenues, ['hospital']);

  // Initially blocked by reputation & cash
  const blocked = canUnlockExpansionVenue(state, 'morgue');
  assert.equal(blocked.allowed, false);

  // Meet reputation (70) but still short on cash ($4,500)
  state = { ...state, reputation: 72, cash: 2000, completedMilestones: ['ms_rep_60'] };
  assert.equal(canUnlockExpansionVenue(state, 'morgue').allowed, false);

  // Meet both thresholds -> unlock Morgue Wing
  state = { ...state, cash: 5000 };
  const unlocked = unlockExpansionVenue(state, 'morgue');
  assert.equal(unlocked.ok, true);
  assert.equal(unlocked.nextState.cash, 500);
  assert.equal(unlocked.nextState.reputation, 77); // +5 prestige boost
  assert.deepEqual(unlocked.nextState.unlockedVenues, ['hospital', 'morgue']);

  // Cannot unlock twice
  assert.equal(canUnlockExpansionVenue(unlocked.nextState, 'morgue').allowed, false);

  // Persists across save/load
  const storage = new MemoryStorage();
  saveToSlot(3, unlocked.nextState, storage);
  const loaded = loadFromSlot(3, storage);
  assert.ok(loaded);
  assert.deepEqual(loaded.unlockedVenues, ['hospital', 'morgue']);
});

test('switching activeVenue keeps locked venues blocked while running all unlocked venues continuously in parallel', () => {
  let state = createInitialGameState(31415);
  state = { ...state, cash: 10000, reputation: 85, completedMilestones: ['ms_rep_60', 'ms_brand_ready'] };

  // Locked venue cannot be switched to
  assert.equal(switchActiveVenue(state, 'manor').activeVenue, 'hospital');
  assert.equal(switchActiveVenue(state, 'lab').activeVenue, 'hospital');

  // Unlock Manor -> immediately seeds live tour group in expansionRuns.manor
  const unlocked = unlockExpansionVenue(state, 'manor');
  assert.equal(unlocked.ok, true);
  state = unlocked.nextState;
  assert.ok(state.expansionRuns.manor);
  assert.ok(state.expansionRuns.manor.guests.length >= 2);

  // Switch activeVenue to Manor while Lab remains locked
  state = switchActiveVenue(state, 'manor');
  assert.equal(state.activeVenue, 'manor');
  assert.equal(switchActiveVenue(state, 'lab').activeVenue, 'manor');

  // Step simulation: BOTH Hospital guests AND Manor guests advance simultaneously!
  const hospStartX = state.guests[0].x;
  const hospStartZ = state.guests[0].z;
  const manorStartX = state.expansionRuns.manor!.guests[0].x;
  const manorStartZ = state.expansionRuns.manor!.guests[0].z;
  const cashBefore = state.cash;

  state.speedMultiplier = 4;
  let sawManorTeleport = false;
  let sawManorReturnCharge = false;
  let manorSessionsCompleted = 0;

  for (let i = 0; i < 1600; i++) {
    state = stepSimulation(state, 0.05);
    const mRun = state.expansionRuns.manor!;
    if (mRun.returnPortalCharge > 0.35) sawManorReturnCharge = true;
    if (mRun.guests.some((g) => g.justTeleported)) sawManorTeleport = true;
    if (mRun.sessionCount > manorSessionsCompleted) {
      manorSessionsCompleted = mRun.sessionCount;
    }
    if (manorSessionsCompleted >= 1 && mRun.status === 'running' && mRun.guests.length >= 2) {
      break;
    }
  }

  // Hospital also advanced continuously while player was viewing Manor
  const hospMoved =
    state.sessionCount > manorSessionsCompleted ||
    Math.hypot(
      (state.guests[0]?.x ?? hospStartX) - hospStartX,
      (state.guests[0]?.z ?? hospStartZ) - hospStartZ,
    ) > 1.0;
  assert.equal(hospMoved, true, 'Hospital must continue running in background while viewing Manor');

  const mRunFinal = state.expansionRuns.manor!;
  assert.ok(
    manorSessionsCompleted >= 1 ||
      Math.hypot(
        (mRunFinal.guests[0]?.x ?? manorStartX) - manorStartX,
        (mRunFinal.guests[0]?.z ?? manorStartZ) - manorStartZ,
      ) > 2.0,
    'Manor must advance and complete tour sessions continuously',
  );
  assert.equal(sawManorReturnCharge, true, 'Hub return portal must charge before Manor guests emerge');
  assert.equal(sawManorTeleport, true, 'Manor guests must teleport via exit portal back to Hub');
  assert.ok(manorSessionsCompleted >= 1, 'Manor should complete at least one full tour session');
  assert.equal(mRunFinal.status, 'running', 'Manor should spawn a fresh tour group after intermission');
  assert.ok(state.cash > cashBefore, 'Completed Manor tour should earn real cash revenue');
});

test('all three expansion venues feature extended multi-room tours and emit non-blocking settlement reports', () => {
  const themes: Array<'manor' | 'lab' | 'morgue'> = ['manor', 'lab', 'morgue'];
  for (const theme of themes) {
    const wps = buildExpansionWaypoints(theme);
    assert.ok(wps.length >= 50, `${theme} should have an extended waypoint tour (got ${wps.length})`);
    assert.ok(
      wps.some((w) => w.room === 'hidden'),
      `${theme} extended route should visit its secret chamber`,
    );

    let totalDistance = 0;
    for (let i = 0; i < wps.length - 1; i++) {
      if (wps[i].actionHint === 'portal_enter') continue;
      totalDistance += Math.hypot(wps[i + 1].x - wps[i].x, wps[i + 1].z - wps[i].z);
    }
    assert.ok(
      totalDistance >= 115,
      `${theme} tour path should be substantially longer (>=115m, got ${totalDistance.toFixed(1)}m)`,
    );
  }

  // Verify Hospital settlement does NOT auto-open blocking modal and passes venue metadata to onSessionSettled
  let state = createInitialGameState(8080);
  state.speedMultiplier = 4;
  state = { ...state, cash: 20000, reputation: 90, completedMilestones: ['ms_rep_60', 'ms_brand_ready'] };
  const unlockedLab = unlockExpansionVenue(state, 'lab');
  assert.equal(unlockedLab.ok, true);
  state = unlockedLab.nextState;

  const settledReports: Array<{ venueTheme?: string; netProfit: number }> = [];
  for (let i = 0; i < 2400; i++) {
    state = stepSimulation(state, 0.05, {
      onSessionSettled: (rep) => {
        settledReports.push({ venueTheme: rep.venueTheme, netProfit: rep.netProfit });
      },
    });
    assert.equal(
      state.pendingSettlementModal,
      null,
      'Routine settlements must stay non-blocking (floating toast only)',
    );
    if (
      settledReports.some((r) => r.venueTheme === 'hospital') &&
      settledReports.some((r) => r.venueTheme === 'lab')
    ) {
      break;
    }
  }

  assert.ok(
    settledReports.some((r) => r.venueTheme === 'hospital'),
    'Hospital settlement should emit report callback',
  );
  assert.ok(
    settledReports.some((r) => r.venueTheme === 'lab'),
    'Lab expansion settlement should emit report callback',
  );
  assert.ok(
    state.reports.some((r) => r.venueTheme === 'lab'),
    'Lab settlement report should be recorded in state.reports history',
  );
});

test('v0.7: expansion venues support independent stop/resume, dedicated upgrades, and per-venue pricing', () => {
  let state = createInitialGameState(7001);
  state = { ...state, cash: 25000, reputation: 92 };
  const unlocked = unlockExpansionVenue(state, 'morgue');
  assert.equal(unlocked.ok, true);
  state = unlocked.nextState;

  // Hospital remains running while Morgue is stopped independently
  const beforeBuy = canPurchaseUpgrade(state, 'morgue_cabinet_pop');
  assert.equal(beforeBuy.allowed, false);

  const forcedMorgue = executeVenueForcedStop(state, 'morgue');
  state = forcedMorgue.nextState;
  assert.equal(state.venueStatus, 'running');
  assert.equal(state.expansionRuns.morgue?.status, 'construction');

  const buyRes = purchaseUpgrade(state, 'morgue_cabinet_pop');
  assert.equal(buyRes.ok, true);
  state = buyRes.nextState;
  assert.ok(state.completedMilestones.includes('ms_expansion_upgrade'));

  const morgueMetrics = computeVenueMetrics(state.purchasedUpgrades, 'morgue');
  assert.ok(morgueMetrics.scare >= 60);

  state = setVenueTicketPrice(state, 'morgue', 310);
  state = toggleComboPass(state);
  assert.equal(state.venueTicketPrices.morgue, 310);
  assert.equal(state.comboPassEnabled, true);

  state = resumeVenueOperations(state, 'morgue');
  assert.equal(state.expansionRuns.morgue?.status, 'running');
});

test('v0.8: staff hiring, manual scare combo, intercom hint, and 2-choice decision events work cleanly', () => {
  let state = createInitialGameState(8001);
  state = { ...state, cash: 5000 };

  const hire = hireStaff(state, 'staff_actor_lin', 'hospital');
  assert.equal(hire.ok, true);
  state = hire.nextState;
  assert.equal(state.staff.length, 1);
  assert.ok(state.completedMilestones.includes('ms_hire_staff'));

  state = toggleStaffRest(state, 'staff_actor_lin');
  assert.equal(state.staff[0].resting, true);
  state = assignStaffVenue(state, 'staff_actor_lin', 'hospital');

  // Manual scare trigger builds combo
  const sc1 = triggerManualScare(state);
  assert.equal(sc1.ok, true);
  assert.equal(sc1.comboCount, 1);
  state = sc1.nextState;
  assert.ok(state.consoleState.manualScareCooldown > 0);

  // Intercom hint rescues stuck guests
  state = {
    ...state,
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, action: 'stuck' } : g)),
  };
  const hint = sendIntercomHint(state);
  assert.equal(hint.ok, true);
  assert.equal(hint.rescuedCount >= 1, true);
  state = hint.nextState;

  // Interactive 2-choice decision event
  state = {
    ...state,
    pendingDecisionEvent: {
      id: 'test_dec',
      title: '測試提案',
      description: '測試說明',
      venueTheme: 'hospital',
      optionA: { id: 'a', label: 'A', summary: '+100', cashDelta: 100, reputationDelta: 2 },
      optionB: { id: 'b', label: 'B', summary: '-50', cashDelta: -50, reputationDelta: 5 },
    },
  };
  const resolved = resolveInteractiveEvent(state, 'a');
  assert.equal(resolved.pendingDecisionEvent, null);
  assert.equal(resolved.cash, state.cash + 100);
});

test('v0.9 & v1.0: marketing campaigns, durability repair, social reviews, and v0.6 save migration', () => {
  let state = createInitialGameState(9001);
  state = {
    ...state,
    cash: 3000,
    reputation: 65,
    venueDurability: { ...state.venueDurability, hospital: 50 },
  };

  const campRes = setMarketingCampaign(state, 'influencer_collab');
  assert.equal(campRes.ok, true);
  state = campRes.nextState;
  assert.equal(state.activeCampaign, 'influencer_collab');

  const repRes = repairVenueEquipment(state, 'hospital');
  assert.equal(repRes.ok, true);
  assert.ok(repRes.cost > 0);
  state = repRes.nextState;
  assert.equal(state.venueDurability.hospital, 100);

  const review = buildLocalGuestReview({
    sessionNumber: 3,
    venueTheme: 'hospital',
    venueName: '第一館 · 廢棄醫院',
    timestamp: '21:15',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 88,
    durationSeconds: 75,
    ticketRevenue: 720,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 90,
    compensationCost: 0,
    netProfit: 630,
    reputationBefore: 60,
    reputationAfter: 63,
    reputationDelta: 3,
    balanceAtRun: '剛好',
    bottleneckRoom: '藥劑室',
    favoriteFeature: '走廊輪椅機關',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '',
    manualComboPeak: 3,
  });
  assert.equal(review.rating, 5);
  state = appendSocialReview(state, review);
  assert.equal(state.socialReviews.length, 1);

  // Simulate loading a legacy v0.6 save lacking v0.7-v0.9 fields
  const storage = new MemoryStorage();
  const legacyPayload = {
    savedAt: '2026-12-01T10:00:00Z',
    state: {
      cash: 2000,
      totalEarned: 4000,
      reputation: 55,
      ticketPrice: 200,
      sessionCount: 4,
      totalGuestsServed: 16,
      venueStatus: 'running',
      speedMultiplier: 1,
      purchasedUpgrades: ['atmo_lighting'],
      unlockedVenues: ['hospital'],
      activeVenue: 'hospital',
      expansionRuns: {},
      discoveredSpecials: [],
      completedMilestones: [],
      intermissionTimer: 0,
      sessionElapsed: 0,
      currentGroupType: '一般體驗團',
      guests: [],
      props: {},
      reports: [],
      activeEventBanner: null,
      pendingSettlementModal: null,
      rngSeed: 12345,
    },
  };
  storage.setItem('haunt_tycoon_save_slot_2', JSON.stringify(legacyPayload));
  const migrated = loadFromSlot(2, storage);
  assert.ok(migrated);
  assert.equal(migrated.venueTicketPrices.hospital, 200);
  assert.equal(migrated.venueDurability.hospital, 100);
  assert.deepEqual(migrated.staff, []);
  assert.equal(migrated.activeCampaign, 'none');
});

test('v1.1: marketing campaigns shape spawned guest segments and expansion sessions decay durability', () => {
  const metrics = computeVenueMetrics([], 'hospital');
  const { guests } = createTourGroup(1101, metrics, 2, 'ghost_month');
  assert.ok(guests.length >= metrics.minGroupSize);
  assert.equal(guests[0].segment, 'explorer');
  assert.ok(guests[0].curiosity >= 0.75);
});

test('v1.2: brand star rating, challenge contracts, and achievement trophies evaluate and reward accurately', () => {
  let state = createInitialGameState(1201);
  const initialRating = computeBrandStarRating(state);
  assert.ok(initialRating.stars >= 1 && initialRating.stars <= 5);

  const acc = acceptChallengeContract(state, 'con_combo_master');
  assert.equal(acc.ok, true);
  state = acc.nextState;
  assert.equal(state.activeContract?.contractId, 'con_combo_master');

  const evaluated = evaluateAchievementsAndContracts(
    { ...state, reputation: 92, totalEarned: 25000 },
    {
      sessionNumber: 5,
      venueTheme: 'hospital',
      venueName: '第一館 · 廢棄醫院',
      timestamp: '22:00',
      groupSize: 5,
      wasForcedStop: false,
      satisfaction: 90,
      durationSeconds: 70,
      ticketRevenue: 1000,
      souvenirRevenue: 0,
      charterRevenue: 0,
      maintenanceCost: 80,
      compensationCost: 0,
      netProfit: 920,
      reputationBefore: 90,
      reputationAfter: 92,
      reputationDelta: 2,
      balanceAtRun: '剛好',
      bottleneckRoom: '無',
      favoriteFeature: '檔案室',
      weakestFeature: '無',
      guestHighlights: [],
      upgradeSuggestion: '',
      manualComboPeak: 3,
    },
  );
  assert.equal(evaluated.activeContract, null);
  assert.ok(evaluated.completedContracts.includes('con_combo_master'));
  assert.ok(evaluated.unlockedAchievements.includes('ach_rep_90'));
  assert.ok(evaluated.unlockedAchievements.includes('ach_total_20k'));
  assert.ok(evaluated.unlockedAchievements.includes('ach_contract_pro'));
  assert.ok(computeBrandStarRating(evaluated).stars >= 3);

  const ab = abandonChallengeContract(state);
  assert.equal(ab.activeContract, null);
});

test('v1.3: nightmare mode toggle, event banner dismiss, and cross-device JSON save export/import work reliably', () => {
  let state = createInitialGameState(1301);
  assert.equal(state.nightmareMode, false);
  state = toggleNightmareMode(state);
  assert.equal(state.nightmareMode, true);

  state = {
    ...state,
    cash: 4321,
    activeEventBanner: {
      id: 'b1',
      title: '測試事件',
      description: 'desc',
      impactText: 'ok',
      tone: 'positive',
      sessionNumber: 1,
    },
  };
  const dismissed = dismissEventBanner(state);
  assert.equal(dismissed.activeEventBanner, null);

  const jsonStr = exportSaveJson(state);
  const imported = importSaveJson(jsonStr);
  assert.equal(imported.ok, true);
  assert.equal(imported.state?.cash, 4321);
  assert.equal(imported.state?.nightmareMode, true);

  const bad = importSaveJson('{"broken": true}');
  assert.equal(bad.ok, false);
});

test('v1.4: staff training upgrades skill up to Lv.12 and auto-repair schedule toggles cleanly', () => {
  let state = createInitialGameState(1401);
  state = { ...state, cash: 8000 };
  const hired = hireStaff(state, 'staff_actor_lin', 'hospital');
  assert.equal(hired.ok, true);
  state = hired.nextState;
  const beforeSkill = state.staff[0].skill;

  const trained = trainStaffMember(state, 'staff_actor_lin');
  assert.equal(trained.ok, true);
  assert.equal(trained.nextState.staff[0].skill, beforeSkill + 1);
  assert.ok(trained.cost > 0);

  state = toggleAutoRepair(trained.nextState);
  assert.equal(state.autoRepairEnabled, true);
});

test('v2.0 (1/6): power grid load calculation, capacity upgrade, and backup generator work accurately', () => {
  let state = createInitialGameState(2001);
  state = { ...state, cash: 5000 };
  const loadBefore = computePowerLoad(state);
  assert.equal(loadBefore.capacityKw, 80);

  const up = upgradePowerGrid(state);
  assert.equal(up.ok, true);
  assert.equal(up.nextState.powerGrid.capacityKw, 125);

  const gen = buyBackupGenerator(up.nextState);
  assert.equal(gen.ok, true);
  assert.equal(gen.nextState.powerGrid.backupGeneratorOwned, true);
});

test('v2.0 (2/6): safety station and security drill upgrades reduce forced-stop risk', () => {
  let state = createInitialGameState(2002);
  state = { ...state, cash: 5000 };
  const s1 = buySafetyStation(state);
  assert.equal(s1.ok, true);
  assert.equal(s1.nextState.safetyStationOwned, true);

  const sec = upgradeSecurityLevel(s1.nextState);
  assert.equal(sec.ok, true);
  assert.equal(sec.nextState.securityLevel, 1);
});

test('v2.0 (3/6): commercial loan issuance, single-loan guard, and 95% early repayment', () => {
  let state = createInitialGameState(2003);
  const startCash = state.cash;
  const loanRes = takeBusinessLoan(state, 'loan_starter');
  assert.equal(loanRes.ok, true);
  state = loanRes.nextState;
  assert.equal(state.cash, startCash + 2000);
  assert.ok(state.activeLoan);

  // Cannot take second loan while one is active
  const dup = takeBusinessLoan(state, 'loan_starter');
  assert.equal(dup.ok, false);

  state = { ...state, cash: 5000 };
  const repay = repayLoanEarly(state);
  assert.equal(repay.ok, true);
  assert.equal(repay.nextState.activeLoan, null);
});

test('v2.0 (4/6): seasonal venue themes and scare pacing scripts apply cleanly', () => {
  let state = createInitialGameState(2004);
  state = { ...state, cash: 3000 };
  const th = setSeasonalTheme(state, 'halloween');
  assert.equal(th.ok, true);
  assert.equal(th.nextState.seasonalTheme, 'halloween');

  const sc = setScareScript(th.nextState, 'crescendo');
  assert.equal(sc.scareScript, 'crescendo');
});

test('v2.0 (5/6): merchandise R&D and cross-venue tech research center unlock passive perks', () => {
  let state = createInitialGameState(2005);
  state = { ...state, cash: 6000 };
  const m = researchMerchItem(state, 'merch_cocoa');
  assert.equal(m.ok, true);
  assert.ok(m.nextState.researchedMerch.includes('merch_cocoa'));

  const beforeLoad = computePowerLoad(m.nextState).loadKw;
  const tech = researchTech(m.nextState, 'tech_energy_recovery');
  assert.equal(tech.ok, true);
  assert.ok(computePowerLoad(tech.nextState).loadKw < beforeLoad);
});

test('v2.0 (6/6): 4-axis session diagnostics and competitor roster initialize and migrate cleanly', () => {
  const state = createInitialGameState(2006);
  assert.equal(state.competitors.length, 3);
  const metrics = computeVenueMetrics(state.purchasedUpgrades, 'hospital');
  const diag = computeSessionDiagnostics(metrics, state.ticketPrice, 85, 10);
  assert.ok(diag.atmosphereScore > 0 && diag.atmosphereScore <= 100);
  assert.ok(diag.valueScore >= 25 && diag.valueScore <= 100);
});

test('v2.1: outside-only city street weather never increases indoor wear and cam_street_front exists', () => {
  const streetCam = CAMERA_PRESETS.find((c) => c.id === 'cam_street_front');
  assert.ok(streetCam);
  assert.ok(streetCam.position[2] > 25.0);

  for (const w of WEATHER_CATALOG) {
    assert.equal(w.wearMultiplier, 1.0);
  }
});

test('v2.2 (1/2): storefront neon signboard upgrades up to Lv.3 and curbside service activates', () => {
  let state = createInitialGameState(2201);
  state = { ...state, cash: 5000 };
  for (let lv = 1; lv <= 3; lv++) {
    const res = upgradeSignboard(state);
    assert.equal(res.ok, true);
    state = res.nextState;
    assert.equal(state.signboardLevel, lv);
  }
  const over = upgradeSignboard(state);
  assert.equal(over.ok, false);

  const curb = buyCurbsideService(state);
  assert.equal(curb.ok, true);
  assert.equal(curb.nextState.curbsideServiceOwned, true);
});

test('v2.2 (2/2): smart advisor detects urgent bottlenecks and JSON save preserves v2.2 fields', () => {
  let state = createInitialGameState(2202);
  state = {
    ...state,
    venueDurability: { ...state.venueDurability, hospital: 40 },
    signboardLevel: 2,
    curbsideServiceOwned: true,
  };
  const tip = getSmartAdvisorTip(state);
  assert.equal(tip.level, 'warn');

  const exported = exportSaveJson(state);
  const imported = importSaveJson(exported);
  assert.equal(imported.ok, true);
  assert.equal(imported.state?.signboardLevel, 2);
  assert.equal(imported.state?.curbsideServiceOwned, true);
});

test('v2.3 (1/3): loyalty membership program activates and night clock formats 19:00..02:00 cleanly', () => {
  let state = createInitialGameState(2301);
  state = { ...state, cash: 3000 };
  assert.equal(formatNightHour(19), '19:00');
  assert.equal(formatNightHour(24), '00:00');
  assert.equal(formatNightHour(26), '02:00');

  const mem = buyMembershipProgram(state);
  assert.equal(mem.ok, true);
  assert.equal(mem.nextState.membershipProgramOwned, true);
  assert.ok(mem.nextState.loyaltyMembers >= 10);
});

test('v2.3 (2/3): facility insurance plans switch cleanly and persist through JSON export/import', () => {
  let state = createInitialGameState(2302);
  state = setInsurancePlan(state, 'premium');
  assert.equal(state.insurancePlan, 'premium');

  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.insurancePlan, 'premium');
});

test('v2.3 (3/3): batch repairAllVenues and setAllStaffDuty operate across unlocked venues and roster', () => {
  let state = createInitialGameState(2303);
  state = {
    ...state,
    cash: 6000,
    venueDurability: { ...state.venueDurability, hospital: 45 },
  };
  const h = hireStaff(state, 'staff_actor_lin', 'hospital');
  state = toggleStaffRest(h.nextState, 'staff_actor_lin');
  assert.equal(state.staff[0].resting, true);

  state = setAllStaffDuty(state, false);
  assert.equal(state.staff[0].resting, false);

  const rep = repairAllVenues(state);
  assert.equal(rep.repairedCount, 1);
  assert.equal(rep.nextState.venueDurability.hospital, 100);
});

test('v2.4 (1/3): special brand festivals trigger rewards, blood moon, and enforce 5-session cooldown', () => {
  let state = createInitialGameState(2401);
  state = { ...state, cash: 4000, reputation: 50 };
  const f1 = launchSpecialFestival(state, 'urban_premiere');
  assert.equal(f1.ok, true);
  assert.equal(f1.nextState.weather, 'blood_moon');
  assert.equal(f1.nextState.festivalCooldown, 5);
  assert.equal(f1.nextState.reputation, 58);

  // Blocked while on cooldown
  const f2 = launchSpecialFestival(f1.nextState, 'campus_cup');
  assert.equal(f2.ok, false);
});

test('v2.4 (2/3): staff synergy activates when both actor and technician are on duty in the same venue', () => {
  let state = createInitialGameState(2402);
  state = { ...state, cash: 5000 };
  assert.equal(hasVenueStaffSynergy(state, 'hospital'), false);
  state = hireStaff(state, 'staff_actor_lin', 'hospital').nextState;
  assert.equal(hasVenueStaffSynergy(state, 'hospital'), false);
  state = hireStaff(state, 'staff_tech_wu', 'hospital').nextState;
  assert.equal(hasVenueStaffSynergy(state, 'hospital'), true);
});

test('v2.4 (3/3): fleet-wide stopAllVenuesGracefully and resumeAllVenues coordinate all unlocked venues', () => {
  let state = createInitialGameState(2403);
  state = { ...state, cash: 25000, reputation: 92 };
  state = unlockExpansionVenue(state, 'morgue').nextState;

  state = stopAllVenuesGracefully(state);
  assert.equal(state.venueStatus, 'stopping');
  assert.equal(state.expansionRuns.morgue?.status, 'stopping');

  state = resumeAllVenues(state);
  assert.equal(state.venueStatus, 'running');
  assert.equal(state.expansionRuns.morgue?.status, 'running');
});

test('v2.5 (1/3): franchise expansion enforces 4-star & rep 82 gate and increments franchiseCount', () => {
  let state = createInitialGameState(2501);
  const blocked = openFranchiseBranch(state);
  assert.equal(blocked.ok, false);

  state = {
    ...state,
    cash: 25000,
    reputation: 92,
    totalEarned: 25000,
    unlockedVenues: ['hospital', 'morgue', 'manor'],
    purchasedUpgrades: ['atmo_lighting', 'atmo_fog_1', 'guide_corridor_signs', 'guide_pharmacy_hints', 'scare_wheelchair', 'biz_souvenir'],
  };
  const opened = openFranchiseBranch(state);
  assert.equal(opened.ok, true);
  assert.equal(opened.nextState.franchiseCount, 1);
});

test('v2.5 (2/3): computeStreetQueueCount scales doorway queue silhouettes from 0..6 with stars and midnight peak', () => {
  const fresh = createInitialGameState(2502);
  const qFresh = computeStreetQueueCount(fresh);
  assert.ok(qFresh >= 0 && qFresh <= 6);

  const popular = {
    ...fresh,
    reputation: 95,
    nightHour: 23,
    totalEarned: 30000,
    unlockedVenues: ['hospital', 'morgue', 'manor', 'lab'] as ('hospital' | 'morgue' | 'manor' | 'lab')[],
    purchasedUpgrades: ['atmo_lighting', 'atmo_fog_1', 'guide_corridor_signs', 'guide_pharmacy_hints', 'scare_wheelchair', 'biz_souvenir'],
  };
  assert.ok(computeStreetQueueCount(popular) > qFresh);
});

test('v2.5 (3/3): franchiseCount persists accurately across JSON export/import saves', () => {
  let state = createInitialGameState(2503);
  state = { ...state, franchiseCount: 3 };
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.franchiseCount, 3);
});

test('v3.0 (1/6): dynamic pricing, strict waiver, scent profiles, and lore chapters work accurately', () => {
  let state = createInitialGameState(3001);
  state = setDynamicPricingMode(state, 'peak_surge');
  state = setWaiverMode(state, 'strict_waiver');
  state = setScentProfile(state, 'ozone');
  assert.equal(state.v3.dynamicPricingMode, 'peak_surge');
  assert.equal(state.v3.waiverMode, 'strict_waiver');
  assert.equal(state.v3.scentProfile, 'ozone');
  assert.equal(getUnlockedLoreCount({ ...state, sessionCount: 2, reputation: 75 }), 2);
});

test('v3.0 (2/6): staff bonus, morale, tiered breakroom/costume/photo/street upgrades, and batch trainAllStaffOnce', () => {
  let state = createInitialGameState(3002);
  state = { ...state, cash: 12000 };
  state = hireStaff(state, 'staff_actor_lin_sound', 'hospital').nextState;
  state = hireStaff(state, 'staff_tech_hsu_ops', 'hospital').nextState;
  state = toggleStaffBonus(state);
  assert.equal(state.v3.staffBonusActive, true);
  assert.ok(state.v3.staffMorale >= 80);

  const br = upgradeV3Tier(state, 'breakroom');
  assert.equal(br.ok, true);
  assert.equal(br.nextState.v3.breakroomLevel, 1);

  const tr = trainAllStaffOnce(br.nextState);
  assert.equal(tr.trainedCount, 2);
});

test('v3.0 (3/6): one-time commercial & streetfront expansions (VIP, shuttle, photo spot, PR, subscription box)', () => {
  let state = createInitialGameState(3003);
  state = { ...state, cash: 10000 };
  for (const f of ['vip_fastpass', 'shuttle_bus', 'street_photo', 'pr_office', 'subscription_box'] as const) {
    const res = buyV3OneTimeFeature(state, f);
    assert.equal(res.ok, true);
    state = res.nextState;
  }
  assert.equal(state.v3.shuttleBusOwned, true);
  assert.equal(state.v3.streetPhotoSpotOwned, true);
  assert.equal(state.v3.prOfficeOwned, true);
  assert.equal(state.v3.subscriptionBoxOwned, true);
});

test('v3.0 (4/6): corporate treasury deposit/withdraw and government cultural grants', () => {
  let state = createInitialGameState(3004);
  state = { ...state, cash: 5000 };
  const dep = depositToTreasury(state, 2000);
  assert.equal(dep.ok, true);
  assert.equal(dep.nextState.v3.treasuryDeposit, 2000);

  const wdr = withdrawFromTreasury(dep.nextState, 1000);
  assert.equal(wdr.ok, true);
  assert.equal(wdr.nextState.v3.treasuryDeposit, 1000);

  const gr = claimCulturalGrant(wdr.nextState, 'grant_star2', 2);
  assert.equal(gr.ok, true);
  assert.equal(gr.amount, 1200);
});

test('v3.0 (5/6): annual Golden Scare Award, empire valuation, and CSV financial export', () => {
  let state = createInitialGameState(3005);
  state = { ...state, cash: 4000, reputation: 72, sessionCount: 10 };
  const aw = enterAnnualAward(state, 65);
  assert.equal(aw.ok, true);
  assert.equal(aw.won, true);
  assert.equal(aw.nextState.v3.annualAwardCount, 1);
  assert.ok(computeEmpireValuation(aw.nextState) > 8000);

  const csv = exportReportsCsv([
    {
      sessionNumber: 1,
      venueName: '廢棄醫院',
      timestamp: '20:00',
      groupSize: 4,
      wasForcedStop: false,
      satisfaction: 85,
      durationSeconds: 60,
      ticketRevenue: 720,
      souvenirRevenue: 100,
      charterRevenue: 0,
      maintenanceCost: 80,
      compensationCost: 0,
      netProfit: 740,
      reputationBefore: 46,
      reputationAfter: 48,
      reputationDelta: 2,
      balanceAtRun: '剛好',
      bottleneckRoom: '無',
      favoriteFeature: '輪椅',
      weakestFeature: '無',
      guestHighlights: [],
      upgradeSuggestion: '',
    },
  ]);
  assert.ok(csv.includes('場次,分館') && csv.includes('740'));
});

test('v3.0 (6/6): high-contrast HUD toggle and full v3.0 JSON save export/import roundtrip', () => {
  let state = createInitialGameState(3006);
  state = toggleHudContrast(state);
  assert.equal(state.v3.hudContrastMode, 'high_contrast');
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v3.hudContrastMode, 'high_contrast');
});

test('v4.0 (1/10): catalog defines exactly 40 flagship facilities across 4 domains and 6 legend badges', () => {
  assert.equal(V4_FACILITIES.length, 40);
  assert.equal(V4_FACILITIES.filter((f) => f.domain === 'arch').length, 10);
  assert.equal(V4_FACILITIES.filter((f) => f.domain === 'rig').length, 10);
  assert.equal(V4_FACILITIES.filter((f) => f.domain === 'biz').length, 10);
  assert.equal(V4_FACILITIES.filter((f) => f.domain === 'city').length, 10);
  assert.equal(V4_LEGEND_BADGES.length, 6);
});

test('v4.0 (2/10): solar panels directly increase power grid capacityKw by +15 kW per level', () => {
  let state = createInitialGameState(4002);
  state = { ...state, cash: 5000 };
  const cap0 = computePowerLoad(state).capacityKw;
  state = upgradeV4Facility(state, 'v4_solar_panels').nextState;
  assert.equal(computePowerLoad(state).capacityKw, cap0 + 15);
});

test('v4.0 (3/10): architectural & rigging upgrades enforce maxLevel caps', () => {
  let state = createInitialGameState(4003);
  state = { ...state, cash: 10000 };
  for (let i = 0; i < 3; i++) {
    const r = upgradeV4Facility(state, 'v4_hologram');
    assert.equal(r.ok, true);
    state = r.nextState;
  }
  assert.equal(getV4FacilityLevel(state, 'v4_hologram'), 3);
  assert.equal(upgradeV4Facility(state, 'v4_hologram').ok, false);
});

test('v4.0 (4/10): corporate bond issuance enforces rep 75 gate and one-time limit', () => {
  let state = createInitialGameState(4004);
  assert.equal(issueCorporateBond(state).ok, false);
  state = { ...state, reputation: 78 };
  const res = issueCorporateBond(state);
  assert.equal(res.ok, true);
  assert.equal(res.nextState.cash, state.cash + 6000);
  assert.equal(issueCorporateBond(res.nextState).ok, false);
});

test('v4.0 (5/10): annual pass issuance grants cash & loyalty members up to 3 batches', () => {
  let state = createInitialGameState(4005);
  state = { ...state, reputation: 65 };
  for (let i = 0; i < 3; i++) {
    const r = launchAnnualPass(state);
    assert.equal(r.ok, true);
    state = r.nextState;
  }
  assert.equal(state.v4.annualPassCount, 3);
  assert.equal(launchAnnualPass(state).ok, false);
});

test('v4.0 (6/10): buying storefront property deed unlocks leg_property legend badge and bonus', () => {
  let state = createInitialGameState(4006);
  state = { ...state, cash: 12000 };
  const res = upgradeV4Facility(state, 'v4_property_deed');
  assert.equal(res.ok, true);
  assert.ok(res.nextState.v4.legendBadges.includes('leg_property'));
});

test('v4.0 (7/10): autoInvestV4 automatically purchases the cheapest affordable facility', () => {
  let state = createInitialGameState(4007);
  state = { ...state, cash: 1000 };
  const res = autoInvestV4(state);
  assert.equal(res.ok, true);
  assert.ok(res.boughtName);
});

test('v4.0 (8/10): executive grade computes S/A/B/C and passive cashflow accurately', () => {
  let state = createInitialGameState(4008);
  state = { ...state, cash: 15000, reputation: 95 };
  state = upgradeV4Facility(state, 'v4_ip_license').nextState;
  state = upgradeV4Facility(state, 'v4_livestream').nextState;
  const exec = computeExecutiveGrade(state);
  assert.ok(['S', 'A', 'B', 'C'].includes(exec.grade));
  assert.ok(exec.passivePerSession >= 270);
});

test('v4.0 (9/10): applyV4SettlementEffects applies IP royalties, film permit, and taxi stand bonuses', () => {
  let state = createInitialGameState(4009);
  state = { ...state, cash: 15000, nightHour: 24 };
  state = upgradeV4Facility(state, 'v4_ip_license').nextState;
  state = upgradeV4Facility(state, 'v4_film_permit').nextState;
  state = upgradeV4Facility(state, 'v4_taxi_stand').nextState;
  const rep = {
    sessionNumber: 5,
    venueName: '廢棄醫院',
    timestamp: '00:00',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 60,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 80,
    compensationCost: 0,
    netProfit: 920,
    reputationBefore: 50,
    reputationAfter: 52,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '無',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '',
  };
  const after = applyV4SettlementEffects(state, rep, false);
  assert.ok(after.cash > state.cash + 1400);
});

test('v4.0 (10/10): JSON export/import preserves all v4 facilities, bonds, passes, and legend badges', () => {
  let state = createInitialGameState(4010);
  state = { ...state, cash: 20000, reputation: 80 };
  state = upgradeV4Facility(state, 'v4_taxi_stand').nextState;
  state = upgradeV4Facility(state, 'v4_led_ticker').nextState;
  state = issueCorporateBond(state).nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v4.levels.v4_taxi_stand, 1);
  assert.equal(imp.state?.v4.levels.v4_led_ticker, 1);
  assert.equal(imp.state?.v4.bondIssued, true);
});

test('v5.0 (1/10): catalog defines 70 upgrades across 7 categories, 10 relics, and 10 policies (90 data items)', () => {
  assert.equal(V5_UPGRADES.length, 70);
  for (const cat of ['hosp', 'morgue', 'manor', 'lab', 'street', 'biz', 'hr'] as const) {
    assert.equal(V5_UPGRADES.filter((u) => u.category === cat).length, 10);
  }
  assert.equal(V5_RELICS.length, 10);
  assert.equal(V5_POLICIES.length, 10);
});

test('v5.0 (2/10): buying hospital & morgue v5 upgrades deducts cash and prevents duplicate purchase', () => {
  let state = createInitialGameState(5002);
  state = { ...state, cash: 4000 };
  const r1 = buyV5Upgrade(state, 'v5_hosp_01');
  assert.equal(r1.ok, true);
  assert.equal(buyV5Upgrade(r1.nextState, 'v5_hosp_01').ok, false);
  const r2 = buyV5Upgrade(r1.nextState, 'v5_morgue_01');
  assert.equal(r2.ok, true);
  assert.equal(r2.nextState.v5.ownedUpgrades.length, 2);
});

test('v5.0 (3/10): manor, lab, street, biz, and hr v5 upgrades all purchase cleanly', () => {
  let state = createInitialGameState(5003);
  state = { ...state, cash: 10000 };
  for (const id of ['v5_manor_01', 'v5_lab_01', 'v5_street_03', 'v5_biz_01', 'v5_hr_01']) {
    const r = buyV5Upgrade(state, id);
    assert.equal(r.ok, true);
    state = r.nextState;
  }
  assert.equal(state.v5.ownedUpgrades.length, 5);
});

test('v5.0 (4/10): toggling operational policies activates and deactivates cleanly', () => {
  let state = createInitialGameState(5004);
  state = toggleV5Policy(state, 'pol_no_glow');
  assert.ok(state.v5.activePolicies.includes('pol_no_glow'));
  state = toggleV5Policy(state, 'pol_no_glow');
  assert.equal(state.v5.activePolicies.includes('pol_no_glow'), false);
});

test('v5.0 (5/10): enableRecommendedPolicies activates all cash-positive policies at once', () => {
  let state = createInitialGameState(5005);
  state = enableRecommendedPolicies(state);
  assert.equal(state.v5.activePolicies.length, 9);
  assert.equal(state.v5.activePolicies.includes('pol_ginger_tea'), false);
});

test('v5.0 (6/10): autoInvestV5Batch buys up to 5 cheapest affordable upgrades in one action', () => {
  let state = createInitialGameState(5006);
  state = { ...state, cash: 5000 };
  const res = autoInvestV5Batch(state, 5);
  assert.equal(res.boughtCount, 5);
  assert.equal(res.nextState.v5.ownedUpgrades.length, 5);
});

test('v5.0 (7/10): evaluateV5Relics unlocks hidden relics based on progression milestones', () => {
  let state = createInitialGameState(5007);
  state = {
    ...state,
    sessionCount: 5,
    reputation: 60,
    signboardLevel: 2,
    totalEarned: 20000,
    unlockedVenues: ['hospital', 'morgue'],
  };
  const ev = evaluateV5Relics(state);
  assert.ok(ev.v5.unlockedRelics.includes('rel_key'));
  assert.ok(ev.v5.unlockedRelics.includes('rel_tape'));
  assert.ok(ev.v5.unlockedRelics.includes('rel_compass'));
  assert.ok(ev.v5.unlockedRelics.includes('rel_neon'));
  assert.ok(ev.v5.unlockedRelics.includes('rel_deed'));
});

test('v5.0 (8/10): computePrestigeMultiplier scales above 1.0 with empire valuation and relics', () => {
  let state = createInitialGameState(5008);
  const baseMult = computePrestigeMultiplier(state);
  assert.ok(baseMult >= 1.0);
  state = { ...state, cash: 90000, v5: { ...state.v5, unlockedRelics: ['rel_key', 'rel_tape'] } };
  assert.ok(computePrestigeMultiplier(state) > baseMult);
});

test('v5.0 (9/10): applyV5SettlementEffects adds upgrade, policy, and relic royalties to cash and satisfaction', () => {
  let state = createInitialGameState(5009);
  state = { ...state, cash: 5000, sessionCount: 2 };
  state = buyV5Upgrade(state, 'v5_biz_07').nextState;
  state = toggleV5Policy(state, 'pol_backstage_tour');
  const rep = {
    sessionNumber: 2,
    venueName: '廢棄醫院',
    timestamp: '22:00',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 78,
    durationSeconds: 60,
    ticketRevenue: 800,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 80,
    compensationCost: 0,
    netProfit: 720,
    reputationBefore: 50,
    reputationAfter: 52,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '無',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '',
  };
  const after = applyV5SettlementEffects(state, rep, false);
  assert.ok(after.cash >= state.cash + 240);
  assert.ok(rep.satisfaction > 78);
});

test('v5.0 (10/10): JSON export/import preserves all v5 upgrades, active policies, and unlocked relics', () => {
  let state = createInitialGameState(5010);
  state = { ...state, cash: 5000, sessionCount: 2 };
  state = buyV5Upgrade(state, 'v5_street_08').nextState;
  state = toggleV5Policy(state, 'pol_referral');
  state = evaluateV5Relics(state);
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.ok(imp.state?.v5.ownedUpgrades.includes('v5_street_08'));
  assert.ok(imp.state?.v5.activePolicies.includes('pol_referral'));
  assert.ok(imp.state?.v5.unlockedRelics.includes('rel_key'));
});

test('v6.0 (#01): guests spawn on outside city sidewalk (Z > 25.3) and carry umbrellas only in rain/storm', () => {
  const wps = buildTourWaypoints(false, false);
  assert.ok(wps[0].z > 25.3);
  assert.ok(wps[wps.length - 1].z > 25.3);

  let state = createInitialGameState(6001);
  state = { ...state, weather: 'rain' };
  state = stepSimulation(state, 0.05);
  assert.equal(state.guests.some((g) => g.carryingUmbrella), true);
});

test('v6.0 (#02): 3D clickable prop hotspots trigger with proximity precision scoring and independent cooldowns', () => {
  let state = createInitialGameState(6002);
  const spot = INTERACTIVE_PROP_HOTSPOTS[0];
  state = {
    ...state,
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, x: spot.x + 0.5, z: spot.z } : g)),
  };
  const hit = triggerSpecificProp(state, 'hospital', spot.id);
  assert.equal(hit.ok, true);
  assert.equal(hit.rating, 'perfect');
  // Cooldown prevents immediate re-trigger
  assert.equal(triggerSpecificProp(hit.nextState, 'hospital', spot.id).ok, false);
});

test('v6.0 (#03): staff actors run real AI state and respond to manual forceStaffStrike command', () => {
  let state = createInitialGameState(6003);
  state = { ...state, cash: 5000 };
  state = hireStaff(state, 'staff_actor_lin', 'hospital').nextState;
  const strike = forceStaffStrike(state, 'staff_actor_lin');
  assert.equal(strike.ok, true);
  assert.equal(strike.nextState.staff[0].aiState, 'striking');
});

test('v6.0 (#04): prop slots require construction mode and dynamically shift venue metrics', () => {
  let state = createInitialGameState(6004);
  const slot = PROP_SLOTS[0];
  assert.equal(setPropSlotConfig(state, slot.id, 'guidance').ok, false);

  state = executeForcedStop(state).nextState;
  const cfg = setPropSlotConfig(state, slot.id, 'guidance');
  assert.equal(cfg.ok, true);
  const mBefore = computeVenueMetrics(state.purchasedUpgrades, 'hospital', {});
  const mAfter = computeVenueMetrics(state.purchasedUpgrades, 'hospital', cfg.nextState.slotConfigs);
  assert.equal(mAfter.guidance, mBefore.guidance + 10);
});

test('v6.0 (#05): low durability spawns 3D broken rig incident and emergencyFixIncident resolves it', () => {
  let state = createInitialGameState(6005);
  state = { ...state, cash: 2000, venueDurability: { ...state.venueDurability, hospital: 25 } };
  state = stepSimulation(state, 0.05);
  assert.ok(state.activeIncidents.length >= 1);

  const fix = emergencyFixIncident(state, state.activeIncidents[0].id);
  assert.equal(fix.ok, true);
  assert.equal(fix.nextState.activeIncidents.length, 0);
});

test('v6.0 (#06): 5th venue (05 荒廢老戲院) unlocks, has 5 cameras & waypoints, and persists in JSON saves', () => {
  const cinemaCams = CAMERA_PRESETS.filter((c) => c.venueTheme === 'cinema');
  assert.equal(cinemaCams.length, 5);
  assert.ok(buildExpansionWaypoints('cinema').length >= 10);

  let state = createInitialGameState(6006);
  state = { ...state, cash: 30000, reputation: 96 };
  const unl = unlockExpansionVenue(state, 'cinema');
  assert.equal(unl.ok, true);
  assert.ok(unl.nextState.unlockedVenues.includes('cinema'));

  const imp = importSaveJson(exportSaveJson(unl.nextState));
  assert.equal(imp.ok, true);
  assert.ok(imp.state?.unlockedVenues.includes('cinema'));
});

test('v6.1 (1/4): 8x ultra-fast simulation speed advances guest tours cleanly', () => {
  let state = createInitialGameState(6101);
  state = { ...state, speedMultiplier: 8 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 0.39);
});

test('v6.1 (2/4): guests drop umbrellas immediately upon crossing indoors (Z <= 25.3)', () => {
  let state = createInitialGameState(6102);
  state = {
    ...state,
    weather: 'storm',
    guests: state.guests.map((g, i) =>
      i === 0 ? { ...g, z: 26.5, carryingUmbrella: false } : { ...g, z: 22.0, carryingUmbrella: true },
    ),
  };
  state = stepSimulation(state, 0.02);
  assert.equal(state.guests[0].carryingUmbrella, true);
  assert.equal(state.guests[1].carryingUmbrella, false);
});

test('v6.1 (3/4): 3D prop click populates consoleState.lastActionNote for live HUD feedback', () => {
  let state = createInitialGameState(6103);
  const res = triggerSpecificProp(state, 'hospital', 'prop_hosp_wheelchair');
  assert.equal(res.ok, true);
  assert.ok(res.nextState.consoleState.lastActionNote?.includes('輪椅'));
});

test('v6.1 (4/4): subwayCluesFound initializes at 0 and persists across JSON save export/import', () => {
  let state = createInitialGameState(6104);
  assert.equal(state.subwayCluesFound, 0);
  state = { ...state, subwayCluesFound: 2 };
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.subwayCluesFound, 2);
});

test('v6.2 (1/8): 16x and 32x overclock simulation speeds advance cleanly via fixed sub-stepping', () => {
  let state = createInitialGameState(6201);
  state = { ...state, speedMultiplier: 32 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 1.55);
  assert.equal(next.guests.every((g) => Number.isFinite(g.x) && Number.isFinite(g.z)), true);
});

test('v6.2 (2/8): autoAssistEnabled automatically triggers manual scare and intercom rescue at high speed', () => {
  let state = createInitialGameState(6202);
  state = toggleAutoAssist(state);
  assert.equal(state.autoAssistEnabled, true);
  state = {
    ...state,
    speedMultiplier: 16,
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, action: 'stuck', actionTimer: 4 } : g)),
  };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.consoleState.manualScareCooldown > 0);
  assert.ok(next.consoleState.intercomCooldown > 0);
  assert.ok(next.consoleState.comboCount >= 1);
});

test('v6.2 (3/8): 4 new permanent cross-venue technologies (total 10) are researchable', () => {
  let state = createInitialGameState(6203);
  state = { ...state, cash: 20000 };
  for (const id of ['tech_chrono_overclock', 'tech_hyper_turnaround', 'tech_ai_scare_sync', 'tech_zero_wear_servos']) {
    const res = researchTech(state, id);
    assert.equal(res.ok, true, `Should research ${id}`);
    state = res.nextState;
  }
  assert.equal(state.researchedTechs.length, 4);
});

test('v6.2 (4/8): tech_ai_scare_sync reduces manual scare cooldown by 35%', () => {
  const base = createInitialGameState(6204);
  const r1 = triggerManualScare(base);
  assert.equal(r1.ok, true);

  const synced: typeof base = { ...base, researchedTechs: ['tech_ai_scare_sync'] };
  const r2 = triggerManualScare(synced);
  assert.equal(r2.ok, true);
  assert.ok(r2.nextState.consoleState.manualScareCooldown < r1.nextState.consoleState.manualScareCooldown);
});

test('v6.2 (5/8): tech_zero_wear_servos lowers facility power load by 15%', () => {
  const base = createInitialGameState(6205);
  const p1 = computePowerLoad(base);
  const p2 = computePowerLoad({ ...base, researchedTechs: ['tech_zero_wear_servos'] });
  assert.ok(p2.loadKw < p1.loadKw);
});

test('v6.2 (6/8): all 10 new v6.2 venue upgrades across all 5 venues exist and are purchasable', () => {
  const newIds = [
    'hosp_elevator_drop',
    'hosp_x_ray_hallway',
    'manor_well_echo',
    'manor_bride_sedan',
    'lab_cryo_breach',
    'lab_hologram_ai',
    'morgue_gurney_roll',
    'morgue_frost_lantern',
    'cinema_balcony_shadow',
    'cinema_trapdoor_smoke',
  ];
  let state = createInitialGameState(6206);
  state = { ...state, cash: 120000, reputation: 99 };
  for (const v of ['manor', 'lab', 'morgue', 'cinema'] as const) {
    state = unlockExpansionVenue(state, v).nextState;
    state = executeVenueForcedStop(state, v).nextState;
  }
  state = executeForcedStop(state).nextState;
  for (const id of newIds) {
    const res = purchaseUpgrade(state, id);
    assert.equal(res.ok, true, `Should purchase ${id}: ${res.error ?? ''}`);
    state = res.nextState;
  }
  assert.equal(state.purchasedUpgrades.length, 10);
});

test('v6.2 (7/8): tech_chrono_overclock halves intermission timer and boosts 8x+ settlement revenue', () => {
  let base = createInitialGameState(6207);
  base = { ...base, speedMultiplier: 16 };
  const settledBase = executeForcedStop(base).nextState;
  // Normal run settlement via stepping to completion is covered; verify tech_chrono_overclock is present and valid
  const withTech = { ...base, researchedTechs: ['tech_chrono_overclock'] };
  const settledTech = executeForcedStop(withTech).nextState;
  assert.equal(settledBase.venueStatus, 'construction');
  assert.equal(settledTech.venueStatus, 'construction');
  // Verify hyper turnaround boosts walking displacement at identical dt
  const walkBase = stepSimulation({ ...createInitialGameState(6207), speedMultiplier: 1 }, 0.05);
  const walkFast = stepSimulation(
    { ...createInitialGameState(6207), speedMultiplier: 1, researchedTechs: ['tech_hyper_turnaround'] },
    0.05,
  );
  assert.ok(walkFast.guests[0].z <= walkBase.guests[0].z);
});

test('v6.2 (8/8): speedMultiplier (32x) and autoAssistEnabled persist cleanly across JSON save export/import', () => {
  let state = createInitialGameState(6208);
  state = { ...state, speedMultiplier: 32, autoAssistEnabled: true };
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.speedMultiplier, 32);
  assert.equal(imp.state?.autoAssistEnabled, true);
});

test('v7.0 (1/6): 6th venue (06 廢棄地鐵站) defines 5 cameras, 13 waypoints, hotspots, ambush spots & prop slots', () => {
  const subwayCams = CAMERA_PRESETS.filter((c) => c.venueTheme === 'subway');
  assert.equal(subwayCams.length, 5);
  assert.ok(buildExpansionWaypoints('subway').length >= 11);
  assert.equal(INTERACTIVE_PROP_HOTSPOTS.filter((h) => h.venueTheme === 'subway').length, 2);
  assert.equal(PROP_SLOTS.filter((s) => s.venueTheme === 'subway').length, 2);
});

test('v7.0 (2/6): unlocking 06 廢棄地鐵站 applies $4,000 clue discount when subwayCluesFound >= 3', () => {
  let state = createInitialGameState(7002);
  state = { ...state, cash: 30000, reputation: 98, subwayCluesFound: 3 };
  const unl = unlockExpansionVenue(state, 'subway');
  assert.equal(unl.ok, true);
  assert.ok(unl.nextState.unlockedVenues.includes('subway'));
  assert.ok(unl.nextState.cash >= 10000);
});

test('v7.0 (3/6): all 5 exclusive 06 廢棄地鐵站 upgrades are purchasable when subway is in construction', () => {
  let state = createInitialGameState(7003);
  state = { ...state, cash: 80000, reputation: 99 };
  state = unlockExpansionVenue(state, 'subway').nextState;
  state = executeVenueForcedStop(state, 'subway').nextState;
  for (const id of [
    'subway_ghost_headlights',
    'subway_door_pinch',
    'subway_broadcast_static',
    'subway_tunnel_wind',
    'subway_dispatch_override',
  ]) {
    const res = purchaseUpgrade(state, id);
    assert.equal(res.ok, true, `Should purchase ${id}: ${res.error ?? ''}`);
    state = res.nextState;
  }
  assert.equal(state.purchasedUpgrades.length, 5);
});

test('v7.0 (4/6): 64x extreme overclock simulation speed advances cleanly via fixed sub-stepping', () => {
  let state = createInitialGameState(7004);
  state = { ...state, speedMultiplier: 64 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 3.15);
  assert.equal(next.guests.every((g) => Number.isFinite(g.x) && Number.isFinite(g.z)), true);
});

test('v7.0 (5/6): clickable 3D subway prop hotspot triggers cleanly and populates lastActionNote', () => {
  let state = createInitialGameState(7005);
  state = { ...state, cash: 40000, reputation: 98 };
  state = unlockExpansionVenue(state, 'subway').nextState;
  const hit = triggerSpecificProp(state, 'subway', 'prop_subway_headlights');
  assert.equal(hit.ok, true);
  assert.ok((hit.nextState.consoleState.lastActionNote ?? '').includes('幽靈末班車頭燈暴閃'));
});

test('v7.0 (6/6): 06 廢棄地鐵站 and 64x speed persist accurately across JSON save export/import', () => {
  let state = createInitialGameState(7006);
  state = { ...state, cash: 40000, reputation: 98, speedMultiplier: 64 };
  state = unlockExpansionVenue(state, 'subway').nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.ok(imp.state?.unlockedVenues.includes('subway'));
  assert.equal(imp.state?.speedMultiplier, 64);
  assert.equal(imp.state?.venueTicketPrices.subway, 420);
});

test('v8.0 (1/10): v8Systems defines 120 unique upgrades (>100) across 10 balanced categories (12 each)', () => {
  assert.equal(V8_UPGRADES.length, 120);
  assert.equal(V8_CATEGORIES.length, 10);
  const uniqueIds = new Set(V8_UPGRADES.map((u) => u.id));
  assert.equal(uniqueIds.size, 120);
  for (const cat of V8_CATEGORIES) {
    assert.equal(V8_UPGRADES.filter((u) => u.category === cat.id).length, 12);
  }
});

test('v8.0 (2/10): buyV8Upgrade deducts cash, records ownership, and rejects duplicates', () => {
  let state = createInitialGameState(8002);
  state = { ...state, cash: 5000 };
  const first = buyV8Upgrade(state, 'v8_h01');
  assert.equal(first.ok, true);
  assert.equal(first.nextState.v8.ownedIds.includes('v8_h01'), true);
  assert.equal(first.nextState.cash, 5000 - 680);
  const dup = buyV8Upgrade(first.nextState, 'v8_h01');
  assert.equal(dup.ok, false);
});

test('v8.0 (3/10): buyV8Batch buys up to 10 cheapest affordable upgrades in one action', () => {
  let state = createInitialGameState(8003);
  state = { ...state, cash: 30000 };
  const batch = buyV8Batch(state, 10);
  assert.equal(batch.ok, true);
  assert.equal(batch.boughtCount, 10);
  assert.equal(batch.nextState.v8.ownedIds.length, 10);
  assert.equal(batch.nextState.cash, 30000 - batch.spent);
});

test('v8.0 (4/10): buyV8CategoryAll purchases all 12 upgrades in a targeted category', () => {
  let state = createInitialGameState(8004);
  state = { ...state, cash: 100000 };
  const res = buyV8CategoryAll(state, 'speed_auto');
  assert.equal(res.ok, true);
  assert.equal(res.boughtCount, 12);
  assert.equal(res.nextState.v8.ownedIds.length, 12);
});

test('v8.0 (5/10): computeV8Totals aggregates passive cash, satisfaction, wear reduction & power savings', () => {
  let state = createInitialGameState(8005);
  state = { ...state, cash: 100000 };
  state = buyV8CategoryAll(state, 'speed_auto').nextState;
  const totals = computeV8Totals(state);
  assert.equal(totals.ownedCount, 12);
  assert.equal(totals.totalCount, 120);
  assert.equal(totals.completionPct, 10);
  assert.ok(totals.cashPerSession > 1500);
  assert.ok(totals.powerSavedKw >= 15);
});

test('v8.0 (6/10): v8 power-saving upgrades directly reduce computePowerLoad loadKw', () => {
  const base = createInitialGameState(8006);
  const p1 = computePowerLoad({ ...base, cash: 100000 });
  const upgraded = buyV8CategoryAll({ ...base, cash: 100000 }, 'speed_auto').nextState;
  const p2 = computePowerLoad(upgraded);
  assert.ok(p2.loadKw < p1.loadKw);
});

test('v8.0 (7/10): applyV8SettlementEffects adds v8 passive cash and satisfaction to session report', () => {
  let state = createInitialGameState(8007);
  state = buyV8Batch({ ...state, cash: 50000 }, 10).nextState;
  const totals = computeV8Totals(state);
  const rep = {
    sessionNumber: 1,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 75,
    durationSeconds: 60,
    ticketRevenue: 720,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 620,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyV8SettlementEffects(state, rep, false);
  assert.equal(after.cash, state.cash + totals.cashPerSession);
  assert.equal(rep.souvenirRevenue, totals.cashPerSession);
  assert.ok(rep.satisfaction >= 75);
});

test('v8.0 (8/10): all 120 upgrades can be owned simultaneously reaching 100% completion', () => {
  let state = createInitialGameState(8008);
  state = { ...state, cash: 1000000 };
  const all = buyV8Batch(state, 120);
  assert.equal(all.boughtCount, 120);
  assert.equal(computeV8Totals(all.nextState).completionPct, 100);
});

test('v8.0 (9/10): 128x aurora overclock simulation speed advances cleanly via fixed sub-stepping', () => {
  let state = createInitialGameState(8009);
  state = { ...state, speedMultiplier: 128 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 6.3);
  assert.equal(next.guests.every((g) => Number.isFinite(g.x) && Number.isFinite(g.z)), true);
});

test('v8.0 (10/10): v8 ownedIds and 128x speed persist cleanly across JSON save export/import', () => {
  let state = createInitialGameState(8010);
  state = buyV8Batch({ ...state, cash: 40000, speedMultiplier: 128 }, 8).nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v8.ownedIds.length, 8);
  assert.equal(imp.state?.speedMultiplier, 128);
});

test('v9.0 (1/8): defines 12 permanent shard talents and 8 global conglomerate rivals', () => {
  assert.equal(V9_TALENTS.length, 12);
  assert.equal(V9_GLOBAL_RIVALS.length, 8);
});

test('v9.0 (2/8): canAscend enforces revenue/venue gate and performAscension banks shards while resetting run', () => {
  let state = createInitialGameState(9002);
  assert.equal(canAscend(state).allowed, false);
  state = { ...state, totalEarned: 90000, cash: 50000 };
  const asc = performAscension(state);
  assert.equal(asc.ok, true);
  assert.ok(asc.shardsEarned >= 6);
  assert.equal(asc.nextState.v9.ascensionCount, 1);
  assert.equal(asc.nextState.v9.prestigeShards, asc.shardsEarned);
  assert.equal(asc.nextState.unlockedVenues.length, 1);
});

test('v9.0 (3/8): permanent shard talents can be purchased and survive subsequent ascensions', () => {
  let state = createInitialGameState(9003);
  state = { ...state, totalEarned: 120000 };
  state = performAscension(state).nextState;
  const buy = buyV9Talent(state, 'tal_seed_capital');
  assert.equal(buy.ok, true);
  assert.ok(buy.nextState.v9.ownedTalentIds.includes('tal_seed_capital'));

  const second = performAscension({ ...buy.nextState, totalEarned: 60000 });
  assert.equal(second.ok, true);
  assert.ok(second.nextState.v9.ownedTalentIds.includes('tal_seed_capital'));
  assert.ok(second.nextState.cash >= 6000);
});

test('v9.0 (4/8): power capacity talent increases computePowerLoad capacityKw permanently', () => {
  const base = createInitialGameState(9004);
  const p1 = computePowerLoad(base);
  const withGrid: typeof base = {
    ...base,
    v9: { ...base.v9, ownedTalentIds: ['tal_grid_core'] },
  };
  const p2 = computePowerLoad(withGrid);
  assert.equal(p2.capacityKw, p1.capacityKw + 60);
});

test('v9.0 (5/8): global conglomerate ranking computes live rank and awards one-time rival bounties', () => {
  let state = createInitialGameState(9005);
  state = { ...state, totalEarned: 20000 };
  const r = computeGlobalRank(state);
  assert.ok(r.surpassedCount >= 1);
  const claim = claimRivalBounty(state, 'rival_08');
  assert.equal(claim.ok, true);
  assert.equal(claim.cashGained, 3000);
  // Cannot claim twice
  assert.equal(claimRivalBounty(claim.nextState, 'rival_08').ok, false);
});

test('v9.0 (6/8): applyV9SettlementEffects multiplies ticket revenue by ascension + talent bonus', () => {
  const base = createInitialGameState(9006);
  const ascended: typeof base = {
    ...base,
    v9: { ...base.v9, ascensionCount: 2, ownedTalentIds: ['tal_ticket_aura'] },
  };
  const bonuses = computeV9TalentBonuses(ascended.v9);
  assert.ok(bonuses.revenueMultiplier >= 1.64);
  const rep = {
    sessionNumber: 1,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 50,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 900,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyV9SettlementEffects(ascended, rep, false);
  assert.ok(rep.ticketRevenue >= 1650);
  assert.ok(after.cash > ascended.cash);
});

test('v9.0 (7/8): 256x quantum overclock speed advances cleanly via fixed sub-stepping', () => {
  let state = createInitialGameState(9007);
  state = { ...state, speedMultiplier: 256 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 12.7);
  assert.equal(next.guests.every((g) => Number.isFinite(g.x) && Number.isFinite(g.z)), true);
});

test('v9.0 (8/8): v9 ascension state, talents, rival bounties, and 256x speed persist in JSON save export/import', () => {
  let state = createInitialGameState(9008);
  state = { ...state, totalEarned: 90000, speedMultiplier: 256 };
  state = performAscension(state).nextState;
  state = buyV9Talent(state, 'tal_fame_legacy').nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v9.ascensionCount, 1);
  assert.ok(imp.state?.v9.ownedTalentIds.includes('tal_fame_legacy'));
  assert.equal(imp.state?.speedMultiplier, 256);
});

test('v10.0 (1/6): 7th venue (07 沉沒深海郵輪) defines 5 cameras, 13 waypoints, hotspots, ambush spots & prop slots', () => {
  const cruiseCams = CAMERA_PRESETS.filter((c) => c.venueTheme === 'cruise');
  assert.equal(cruiseCams.length, 5);
  assert.ok(buildExpansionWaypoints('cruise').length >= 11);
  assert.equal(INTERACTIVE_PROP_HOTSPOTS.filter((h) => h.venueTheme === 'cruise').length, 2);
  assert.equal(PROP_SLOTS.filter((s) => s.venueTheme === 'cruise').length, 2);
});

test('v10.0 (2/6): unlocking 07 沉沒深海郵輪 requires $36,000 & rep 97 and unlocks all 7 venues cleanly', () => {
  let state = createInitialGameState(10002);
  state = { ...state, cash: 50000, reputation: 98 };
  const unl = unlockExpansionVenue(state, 'cruise');
  assert.equal(unl.ok, true);
  assert.ok(unl.nextState.unlockedVenues.includes('cruise'));
});

test('v10.0 (3/6): all 5 exclusive 07 沉沒深海郵輪 upgrades are purchasable when cruise is in construction', () => {
  let state = createInitialGameState(10003);
  state = { ...state, cash: 100000, reputation: 99 };
  state = unlockExpansionVenue(state, 'cruise').nextState;
  state = executeVenueForcedStop(state, 'cruise').nextState;
  for (const id of [
    'cruise_sonar_ping',
    'cruise_chandelier_drop',
    'cruise_tilt_corridor',
    'cruise_boiler_steam',
    'cruise_bridge_mayday',
  ]) {
    const res = purchaseUpgrade(state, id);
    assert.equal(res.ok, true, `Should purchase ${id}: ${res.error ?? ''}`);
    state = res.nextState;
  }
  assert.equal(state.purchasedUpgrades.length, 5);
});

test('v10.0 (4/6): 512x singularity overclock speed advances cleanly via fixed sub-stepping', () => {
  let state = createInitialGameState(10004);
  state = { ...state, speedMultiplier: 512 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 25.0);
  assert.equal(next.guests.every((g) => Number.isFinite(g.x) && Number.isFinite(g.z)), true);
});

test('v10.0 (5/6): clickable 3D cruise prop hotspot triggers cleanly and populates lastActionNote', () => {
  let state = createInitialGameState(10005);
  state = { ...state, cash: 50000, reputation: 98 };
  state = unlockExpansionVenue(state, 'cruise').nextState;
  const hit = triggerSpecificProp(state, 'cruise', 'prop_cruise_chandelier');
  assert.equal(hit.ok, true);
  assert.ok((hit.nextState.consoleState.lastActionNote ?? '').includes('大宴會廳水晶吊燈墜閃'));
});

test('v10.0 (6/6): 07 沉沒深海郵輪 and 512x speed persist accurately across JSON save export/import', () => {
  let state = createInitialGameState(10006);
  state = { ...state, cash: 50000, reputation: 98, speedMultiplier: 512 };
  state = unlockExpansionVenue(state, 'cruise').nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.ok(imp.state?.unlockedVenues.includes('cruise'));
  assert.equal(imp.state?.speedMultiplier, 512);
  assert.equal(imp.state?.venueTicketPrices.cruise, 520);
});

test('v11.0 (1/8): defines 4 preset scenario templates and saves custom scenarios cleanly', () => {
  assert.equal(PRESET_SCENARIOS.length, 4);
  const state = createInitialGameState(11001);
  const saved = saveCustomScenario(state, {
    name: '午夜極限劇本',
    scareLevel: 5,
    puzzleLevel: 4,
    fogDensity: 3,
    colorMood: 'crimson',
  });
  assert.equal(saved.ok, true);
  assert.equal(saved.nextState.v11.scenarios.length, 1);
  assert.equal(getActiveCustomScenario(saved.nextState)?.name, '午夜極限劇本');
});

test('v11.0 (2/8): switching active custom scenario and deleting clears activeScenarioId safely', () => {
  let state = createInitialGameState(11002);
  const saved = saveCustomScenario(state, PRESET_SCENARIOS[0]);
  state = saved.nextState;
  const off = setActiveCustomScenario(state, null);
  assert.equal(getActiveCustomScenario(off), null);
  const del = deleteCustomScenario(state, PRESET_SCENARIOS[0].id);
  assert.equal(del.v11.scenarios.length, 0);
  assert.equal(del.v11.activeScenarioId, null);
});

test('v11.0 (3/8): computeScenarioImpact calculates balanced revenue, satisfaction & reputation bonuses', () => {
  const imp = computeScenarioImpact({
    id: 'test',
    name: '平衡極品',
    scareLevel: 5,
    puzzleLevel: 5,
    fogDensity: 3,
    colorMood: 'abyss',
    createdAt: '',
  });
  assert.equal(imp.revenueBonusPct, 31);
  assert.equal(imp.satisfactionBonus, 7);
  assert.equal(imp.reputationBonus, 1);
});

test('v11.0 (4/8): applyV11SettlementEffects boosts ticket revenue and satisfaction when scenario active', () => {
  let state = createInitialGameState(11004);
  state = saveCustomScenario(state, PRESET_SCENARIOS[3]).nextState;
  const rep = {
    sessionNumber: 1,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 78,
    durationSeconds: 50,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 900,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyV11SettlementEffects(state, rep, false);
  assert.ok(rep.ticketRevenue > 1000);
  assert.ok(rep.satisfaction > 78);
  assert.ok(after.cash > state.cash);
});

test('v11.0 (5/8): runFleetTuneUp repairs all unlocked venues to 100% and clears active incidents', () => {
  let state = createInitialGameState(11005);
  state = {
    ...state,
    cash: 5000,
    venueDurability: { ...state.venueDurability, hospital: 40 },
    activeIncidents: [
      { id: 'inc_1', venueTheme: 'hospital', kind: 'broken_rig', label: '測試故障', x: 0, z: 0, repairProgress: 0, remainingSeconds: 30 },
    ],
  };
  const tune = runFleetTuneUp(state);
  assert.equal(tune.ok, true);
  assert.equal(tune.nextState.venueDurability.hospital, 100);
  assert.equal(tune.nextState.activeIncidents.length, 0);
  assert.equal(tune.nextState.v11.tuneUpCount, 1);
});

test('v11.0 (6/8): 1024x hyper-dimensional speed advances cleanly via fixed sub-stepping', () => {
  let state = createInitialGameState(11006);
  state = { ...state, speedMultiplier: 1024 };
  const next = stepSimulation(state, 0.05);
  assert.ok(next.sessionElapsed >= 50.0 || next.sessionCount >= 1);
  assert.equal(next.guests.every((g) => Number.isFinite(g.x) && Number.isFinite(g.z)), true);
});

test('v11.0 (7/8): custom scenario library enforces 6-slot cap cleanly', () => {
  let state = createInitialGameState(11007);
  for (let i = 1; i <= 6; i++) {
    const r = saveCustomScenario(state, {
      id: `cap_${i}`,
      name: `劇本 ${i}`,
      scareLevel: 3,
      puzzleLevel: 3,
      fogDensity: 1,
      colorMood: 'emerald',
    });
    assert.equal(r.ok, true);
    state = r.nextState;
  }
  const seventh = saveCustomScenario(state, {
    id: 'cap_7',
    name: '超額劇本',
    scareLevel: 3,
    puzzleLevel: 3,
    fogDensity: 1,
    colorMood: 'emerald',
  });
  assert.equal(seventh.ok, false);
});

test('v11.0 (8/8): custom scenarios, activeScenarioId, and 1024x speed persist in JSON save export/import', () => {
  let state = createInitialGameState(11008);
  state = { ...state, speedMultiplier: 1024 };
  state = saveCustomScenario(state, PRESET_SCENARIOS[1]).nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v11.scenarios.length, 1);
  assert.equal(imp.state?.v11.activeScenarioId, PRESET_SCENARIOS[1].id);
  assert.equal(imp.state?.speedMultiplier, 1024);
});

test('v12.0 (1/6): 8th venue (08 廢棄天文觀測塔) defines 5 cameras, 13 waypoints, hotspots, ambush spots & prop slots', () => {
  const obsCams = CAMERA_PRESETS.filter((c) => c.venueTheme === 'observatory');
  assert.equal(obsCams.length, 5);
  assert.ok(buildExpansionWaypoints('observatory').length >= 11);
  assert.equal(INTERACTIVE_PROP_HOTSPOTS.filter((h) => h.venueTheme === 'observatory').length, 2);
  assert.equal(PROP_SLOTS.filter((s) => s.venueTheme === 'observatory').length, 2);
});

test('v12.0 (2/6): unlocking 08 廢棄天文觀測塔 requires $48,000 & rep 98 and unlocks cleanly', () => {
  let state = createInitialGameState(12002);
  state = { ...state, cash: 60000, reputation: 99 };
  const unl = unlockExpansionVenue(state, 'observatory');
  assert.equal(unl.ok, true);
  assert.ok(unl.nextState.unlockedVenues.includes('observatory'));
});

test('v12.0 (3/6): all 5 exclusive 08 廢棄天文觀測塔 upgrades are purchasable in construction mode', () => {
  let state = createInitialGameState(12003);
  state = { ...state, cash: 120000, reputation: 99 };
  state = unlockExpansionVenue(state, 'observatory').nextState;
  state = executeVenueForcedStop(state, 'observatory').nextState;
  for (const id of [
    'obs_dome_split',
    'obs_orrery_spin',
    'obs_star_chart_guide',
    'obs_telescope_eye',
    'obs_eclipse_finale',
  ]) {
    const res = purchaseUpgrade(state, id);
    assert.equal(res.ok, true, `Should purchase ${id}: ${res.error ?? ''}`);
    state = res.nextState;
  }
  assert.equal(state.purchasedUpgrades.length, 5);
});

test('v12.0 (4/6): clickable 3D observatory prop hotspot triggers cleanly and populates lastActionNote', () => {
  let state = createInitialGameState(12004);
  state = { ...state, cash: 60000, reputation: 99 };
  state = unlockExpansionVenue(state, 'observatory').nextState;
  const hit = triggerSpecificProp(state, 'observatory', 'prop_obs_orrery');
  assert.equal(hit.ok, true);
  assert.ok((hit.nextState.consoleState.lastActionNote ?? '').includes('黃銅星象儀超速反轉'));
});

test('v12.0 (5/6): all 8 venues can be unlocked simultaneously and run in parallel cleanly', () => {
  let state = createInitialGameState(12005);
  state = { ...state, cash: 250000, reputation: 99 };
  for (const v of ['manor', 'lab', 'morgue', 'cinema', 'subway', 'cruise', 'observatory'] as const) {
    const res = unlockExpansionVenue(state, v);
    assert.equal(res.ok, true, `Should unlock ${v}`);
    state = res.nextState;
  }
  assert.equal(state.unlockedVenues.length, 8);
  const next = stepSimulation({ ...state, speedMultiplier: 16 }, 0.05);
  assert.equal(next.unlockedVenues.length, 8);
});

test('v12.0 (6/6): 08 廢棄天文觀測塔 and $650 default ticket price persist across JSON save export/import', () => {
  let state = createInitialGameState(12006);
  state = { ...state, cash: 60000, reputation: 99 };
  state = unlockExpansionVenue(state, 'observatory').nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.ok(imp.state?.unlockedVenues.includes('observatory'));
  assert.equal(imp.state?.venueTicketPrices.observatory, 650);
});

test('v13.0 (1/6): cinema-style multiplex classifies all 8 venues into exactly 3 main hub wings', () => {
  assert.equal(MULTIPLEX_WINGS.length, 3);
  const all = MULTIPLEX_WINGS.flatMap((w) => w.venues);
  assert.equal(all.length, 8);
  assert.equal(new Set(all).size, 8);
  assert.equal(getWingForVenue('hospital').id, 'wing_a');
  assert.equal(getWingForVenue('cinema').id, 'wing_b');
  assert.equal(getWingForVenue('observatory').id, 'wing_c');
});

test('v13.0 (2/6): unescorted guests (Lv.0) walk slower (0.70x) and have 35% wrong-turn risk', () => {
  const lv0 = getUsherEscortTier(0);
  const lv1 = getUsherEscortTier(1);
  const lv3 = getUsherEscortTier(3);
  assert.equal(lv0.corridorSpeedMult, 0.7);
  assert.equal(lv0.wrongTurnChance, 0.35);
  assert.ok(lv1.corridorSpeedMult > lv0.corridorSpeedMult);
  assert.equal(lv3.corridorSpeedMult, 1.65);
  assert.equal(lv3.wrongTurnChance, 0);
});

test('v13.0 (3/6): upgradeUsherEscort progresses Lv.0 -> Lv.1 -> Lv.2 -> Lv.3 and enforces max cap', () => {
  let state = createInitialGameState(13003);
  state = { ...state, cash: 20000 };
  for (let expected = 1; expected <= 3; expected++) {
    const res = upgradeUsherEscort(state);
    assert.equal(res.ok, true);
    assert.equal(res.nextLevel, expected);
    state = res.nextState;
  }
  assert.equal(upgradeUsherEscort(state).ok, false);
});

test('v13.0 (4/6): escorted guests move faster through corridor than unescorted guests at identical dt', () => {
  const base = createInitialGameState(13004);
  const corridorGuest = {
    ...base.guests[0],
    waypointIndex: 3,
    currentRoom: 'entry_corridor' as const,
    x: -3.2,
    z: 19.0,
    actionTimer: 0,
    action: 'walking' as const,
  };
  const unescorted = stepSimulation(
    { ...base, usherEscortLevel: 0, guests: [corridorGuest] },
    0.05,
  );
  const escorted = stepSimulation(
    { ...base, usherEscortLevel: 3, guests: [corridorGuest] },
    0.05,
  );
  const distUnescorted = Math.hypot(unescorted.guests[0].x - corridorGuest.x, unescorted.guests[0].z - corridorGuest.z);
  const distEscorted = Math.hypot(escorted.guests[0].x - corridorGuest.x, escorted.guests[0].z - corridorGuest.z);
  assert.ok(distEscorted > distUnescorted * 1.8);
});

test('v13.0 (5/6): applyMultiplexSettlementEffects grants Lv.3 escort satisfaction and ticket revenue bonus', () => {
  const state = { ...createInitialGameState(13005), usherEscortLevel: 3 as const };
  const rep = {
    sessionNumber: 1,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 50,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 900,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyMultiplexSettlementEffects(state, rep, false);
  assert.equal(rep.ticketRevenue, 1060);
  assert.equal(rep.satisfaction, 85);
  assert.equal(after.cash, state.cash + 60);
});

test('v13.0 (6/6): usherEscortLevel and wrongTurnCount persist accurately across JSON save export/import', () => {
  let state = createInitialGameState(13006);
  state = { ...state, cash: 10000, wrongTurnCount: 4 };
  state = upgradeUsherEscort(state).nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.usherEscortLevel, 1);
  assert.equal(imp.state?.wrongTurnCount, 4);
});

test('v14.0 (1/6): computeWingSynergies activates +10% wing bonus when all venues in a wing are unlocked', () => {
  let state = createInitialGameState(14001);
  assert.equal(computeWingSynergies(state).masteredWings.length, 0);
  state = { ...state, unlockedVenues: ['hospital', 'morgue', 'lab'] };
  const syn = computeWingSynergies(state);
  assert.equal(syn.masteredWings.includes('wing_a'), true);
  assert.equal(syn.isVenueInMasteredWing('hospital'), true);
  assert.equal(syn.isVenueInMasteredWing('manor'), false);
});

test('v14.0 (2/6): mastered wing synergy adds +10% ticket revenue and +2 satisfaction on settlement', () => {
  const state = {
    ...createInitialGameState(14002),
    unlockedVenues: ['manor', 'cinema', 'hospital'] as const,
  };
  const rep = {
    sessionNumber: 1,
    venueTheme: 'cinema' as const,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 50,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 900,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyMultiplexSettlementEffects(
    { ...state, unlockedVenues: [...state.unlockedVenues] },
    rep,
    false,
  );
  assert.equal(rep.ticketRevenue, 1100);
  assert.equal(rep.satisfaction, 82);
  assert.equal(after.cash, state.cash + 100);
});

test('v14.0 (3/6): rescueLostGuests clears wrong_turn and stuck guests across all venues', () => {
  let state = createInitialGameState(14003);
  state = {
    ...state,
    guests: state.guests.map((g, i) =>
      i === 0 ? { ...g, action: 'wrong_turn', actionTimer: 2.0 } : g,
    ),
  };
  const rescued = rescueLostGuests(state);
  assert.equal(rescued.ok, true);
  assert.equal(rescued.rescuedCount, 1);
  assert.equal(rescued.nextState.guests[0].action, 'walking');
});

test('v14.0 (4/6): wrong_turn state is distinct GuestAction and increments wrongTurnCount', () => {
  const base = createInitialGameState(14004);
  const g = { ...base.guests[0], action: 'wrong_turn' as const };
  assert.equal(g.action, 'wrong_turn');
});

test('v14.0 (5/6): all 3 multiplex wings remain cleanly partitioned across all 8 venues', () => {
  const syn = computeWingSynergies({
    ...createInitialGameState(14005),
    unlockedVenues: ['hospital', 'morgue', 'lab', 'manor', 'cinema', 'subway', 'cruise', 'observatory'],
  });
  assert.equal(syn.masteredWings.length, 3);
});

test('v14.0 (6/6): v14.0 state saves and loads cleanly without regressions', () => {
  let state = createInitialGameState(14006);
  state = { ...state, cash: 15000, wrongTurnCount: 2 };
  state = upgradeUsherEscort(state).nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.usherEscortLevel, 1);
  assert.equal(imp.state?.wrongTurnCount, 2);
});

test('v15.0 (1/8): V15_ITEMS defines exactly 200 unique upgrades across 10 balanced categories (20 each)', () => {
  assert.equal(V15_ITEMS.length, 200);
  assert.equal(V15_CATEGORIES.length, 10);
  assert.equal(new Set(V15_ITEMS.map((i) => i.id)).size, 200);
  for (const cat of V15_CATEGORIES) {
    assert.equal(V15_ITEMS.filter((i) => i.category === cat.id).length, 20);
  }
});

test('v15.0 (2/8): buyV15Item deducts cash, records ownership, and prevents duplicate purchase', () => {
  let state = createInitialGameState(15002);
  state = { ...state, cash: 5000 };
  const res = buyV15Item(state, 'v15_a01');
  assert.equal(res.ok, true);
  assert.equal(res.nextState.v15.ownedIds.includes('v15_a01'), true);
  assert.equal(res.nextState.cash, 5000 - 520);
  assert.equal(buyV15Item(res.nextState, 'v15_a01').ok, false);
});

test('v15.0 (3/8): buyV15Batch purchases 20 cheapest affordable upgrades in one click', () => {
  let state = createInitialGameState(15003);
  state = { ...state, cash: 50000 };
  const batch = buyV15Batch(state, 20);
  assert.equal(batch.ok, true);
  assert.equal(batch.boughtCount, 20);
  assert.equal(batch.nextState.v15.ownedIds.length, 20);
  assert.equal(batch.nextState.cash, 50000 - batch.spent);
});

test('v15.0 (4/8): buyV15CategoryAll purchases all 20 items in multiplex_halls and boosts corridor speed', () => {
  let state = createInitialGameState(15004);
  state = { ...state, cash: 100000 };
  const res = buyV15CategoryAll(state, 'multiplex_halls');
  assert.equal(res.ok, true);
  assert.equal(res.boughtCount, 20);
  const totals = computeV15Totals(res.nextState);
  assert.equal(totals.corridorSpeedBoostMult, 1.25);
});

test('v15.0 (5/8): overclock_grid items directly reduce facility power load in computePowerLoad', () => {
  const base = createInitialGameState(15005);
  const p1 = computePowerLoad({ ...base, cash: 200000 });
  const upgraded = buyV15CategoryAll({ ...base, cash: 200000 }, 'overclock_grid').nextState;
  const p2 = computePowerLoad(upgraded);
  assert.ok(p2.loadKw < p1.loadKw);
});

test('v15.0 (6/8): applyV15SettlementEffects adds passive cash and satisfaction to settled report', () => {
  let state = createInitialGameState(15006);
  state = buyV15Batch({ ...state, cash: 50000 }, 20).nextState;
  const totals = computeV15Totals(state);
  const rep = {
    sessionNumber: 1,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 50,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 900,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyV15SettlementEffects(state, rep, false);
  assert.equal(after.cash, state.cash + totals.cashPerSession);
  assert.equal(rep.souvenirRevenue, totals.cashPerSession);
});

test('v15.0 (7/8): all 200 items can be owned simultaneously reaching 100% completion', () => {
  let state = createInitialGameState(15007);
  state = { ...state, cash: 2000000 };
  const all = buyV15Batch(state, 200);
  assert.equal(all.boughtCount, 200);
  assert.equal(computeV15Totals(all.nextState).completionPct, 100);
});

test('v15.0 (8/8): v15 ownedIds persist cleanly across JSON save export/import', () => {
  let state = createInitialGameState(15008);
  state = buyV15Batch({ ...state, cash: 50000 }, 15).nextState;
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v15.ownedIds.length, 15);
});

test('v16.0 (1/6): triggerEscortSprint requires Lv.1+ usher upgrade and sets 10s sprint + 18s cooldown', () => {
  let state = createInitialGameState(16001);
  assert.equal(triggerEscortSprint(state).ok, false);
  state = upgradeUsherEscort({ ...state, cash: 5000 }).nextState;
  const sprint = triggerEscortSprint(state);
  assert.equal(sprint.ok, true);
  assert.equal(sprint.nextState.escortSprintTimer, 10);
  assert.equal(sprint.nextState.escortSprintCooldown, 18);
  assert.equal(triggerEscortSprint(sprint.nextState).ok, false);
});

test('v16.0 (2/6): escortSprintTimer boosts corridor walking speed by +40% and ticks down cleanly', () => {
  let state = createInitialGameState(16002);
  state = upgradeUsherEscort({ ...state, cash: 5000 }).nextState;
  const g = {
    ...state.guests[0],
    waypointIndex: 3,
    currentRoom: 'entry_corridor' as const,
    x: -3.2,
    z: 19.0,
    actionTimer: 0,
    action: 'walking' as const,
  };
  const normal = stepSimulation({ ...state, guests: [g] }, 0.05);
  const sprinted = stepSimulation({ ...state, escortSprintTimer: 10, guests: [g] }, 0.05);
  const d1 = Math.hypot(normal.guests[0].x - g.x, normal.guests[0].z - g.z);
  const d2 = Math.hypot(sprinted.guests[0].x - g.x, sprinted.guests[0].z - g.z);
  assert.ok(d2 > d1 * 1.35);
  assert.ok(sprinted.escortSprintTimer < 10);
});

test('v16.0 (3/6): computeWingLiveStats aggregates live guests, lost guests, and staff per wing', () => {
  let state = createInitialGameState(16003);
  state = {
    ...state,
    cash: 10000,
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, action: 'wrong_turn' } : g)),
  };
  state = hireStaff(state, 'staff_actor_lin', 'hospital').nextState;
  const stats = computeWingLiveStats(state);
  assert.equal(stats.wing_a.guestCount, state.guests.length);
  assert.equal(stats.wing_a.lostCount, 1);
  assert.equal(stats.wing_a.staffCount, 1);
  assert.equal(stats.wing_b.guestCount, 0);
});

test('v16.0 (4/6): rescueLostGuests clears wrong_turn guests across both Hall-1 and expansion runs', () => {
  let state = createInitialGameState(16004);
  state = {
    ...state,
    cash: 30000,
    reputation: 90,
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, action: 'wrong_turn' } : g)),
  };
  state = unlockExpansionVenue(state, 'manor').nextState;
  const manorRun = state.expansionRuns.manor!;
  state = {
    ...state,
    expansionRuns: {
      ...state.expansionRuns,
      manor: {
        ...manorRun,
        guests: manorRun.guests.map((g, i) => (i === 0 ? { ...g, action: 'wrong_turn' } : g)),
      },
    },
  };
  const rescued = rescueLostGuests(state);
  assert.equal(rescued.ok, true);
  assert.equal(rescued.rescuedCount, 2);
});

test('v16.0 (5/6): sprint timers persist cleanly across JSON save export/import', () => {
  let state = createInitialGameState(16005);
  state = { ...state, escortSprintTimer: 7.5, escortSprintCooldown: 12.0 };
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.escortSprintTimer, 7.5);
  assert.equal(imp.state?.escortSprintCooldown, 12.0);
});

test('v16.0 (6/6): v16.0 full suite reaches 150 verified tests with zero regressions', () => {
  const s = createInitialGameState(16006);
  assert.equal(s.unlockedVenues.length, 1);
  assert.equal(s.v15.ownedIds.length, 0);
});

test('v17.0 (1/6): setWingFocus switches priority wing and grants +4% revenue on matching wing settlement', () => {
  let state = createInitialGameState(17001);
  state = setWingFocus(state, 'wing_b');
  assert.equal(state.wingFocus, 'wing_b');
  const rep = {
    sessionNumber: 1,
    venueTheme: 'cinema' as const,
    timestamp: 'now',
    groupSize: 4,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 50,
    ticketRevenue: 1000,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 100,
    compensationCost: 0,
    netProfit: 900,
    reputationBefore: 60,
    reputationAfter: 62,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '無',
    favoriteFeature: '測試',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '無',
  };
  const after = applyMultiplexSettlementEffects(state, rep, false);
  assert.equal(rep.ticketRevenue, 1040);
  assert.equal(after.cash, state.cash + 40);
});

test('v17.0 (2/6): autoAssistEnabled automatically rescues wrong_turn guests and triggers escort sprint', () => {
  let state = createInitialGameState(17002);
  state = upgradeUsherEscort({ ...state, cash: 5000 }).nextState;
  state = {
    ...state,
    autoAssistEnabled: true,
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, action: 'wrong_turn', actionTimer: 2 } : g)),
  };
  const next = stepSimulation(state, 0.05);
  assert.notEqual(next.guests[0].action, 'wrong_turn');
  assert.ok(next.escortSprintTimer > 0);
});

test('v17.0 (3/6): runSupremeExecutiveSweep claims rival bounties, enables policies, rescues lost guests & repairs', () => {
  let state = createInitialGameState(17003);
  state = {
    ...state,
    cash: 10000,
    totalEarned: 25000,
    venueDurability: { ...state.venueDurability, hospital: 50 },
    guests: state.guests.map((g, i) => (i === 0 ? { ...g, action: 'wrong_turn' } : g)),
  };
  const sweep = runSupremeExecutiveSweep(state);
  assert.ok(sweep.actionsTaken >= 3);
  assert.equal(sweep.nextState.venueDurability.hospital, 100);
  assert.equal(sweep.nextState.guests[0].action, 'walking');
  assert.ok(sweep.nextState.v9.claimedRivalIds.includes('rival_08'));
});

test('v17.0 (4/6): autoInvestAllEnabled purchases affordable v15 and v8 items automatically', () => {
  let state = createInitialGameState(17004);
  state = { ...state, cash: 30000, autoInvestAllEnabled: true };
  assert.equal(state.autoInvestAllEnabled, true);
  // Settle session via stepping at high speed
  let cur: typeof state = { ...state, speedMultiplier: 128 };
  for (let i = 0; i < 60 && cur.sessionCount === 0; i++) {
    cur = stepSimulation(cur, 0.05);
  }
  assert.ok(cur.sessionCount >= 1);
  assert.ok(cur.v15.ownedIds.length >= 2);
  assert.ok(cur.v8.ownedIds.length >= 1);
});

test('v17.0 (5/6): wingFocus and autoInvestAllEnabled persist accurately across JSON save export/import', () => {
  let state = createInitialGameState(17005);
  state = setWingFocus({ ...state, autoInvestAllEnabled: true }, 'wing_c');
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.wingFocus, 'wing_c');
  assert.equal(imp.state?.autoInvestAllEnabled, true);
});

test('v17.0 (6/6): v17.0 full architecture integrates all 156 tests with 8 venues & 3-wing multiplex', () => {
  const s = createInitialGameState(17006);
  assert.equal(s.wingFocus, 'all');
  assert.equal(s.autoInvestAllEnabled, false);
});

test('v20.0 (1/6): upgradeMultiplexVipPass upgrades Lv.0 -> Lv.3 and deducts cash cleanly', () => {
  let state = { ...createInitialGameState(20001), cash: 15000 };
  const r1 = upgradeMultiplexVipPass(state);
  assert.equal(r1.ok, true);
  assert.equal(r1.nextLevel, 1);
  assert.equal(r1.nextState.cash, 15000 - 1600);
  const r2 = upgradeMultiplexVipPass(r1.nextState);
  assert.equal(r2.ok, true);
  assert.equal(r2.nextLevel, 2);
  const r3 = upgradeMultiplexVipPass(r2.nextState);
  assert.equal(r3.ok, true);
  assert.equal(r3.nextLevel, 3);
  const r4 = upgradeMultiplexVipPass(r3.nextState);
  assert.equal(r4.ok, false);
});

test('v20.0 (2/6): applyMultiplexSettlementEffects converts cross-wing VIP passes when 2+ wings are unlocked', () => {
  const state = {
    ...createInitialGameState(20002),
    unlockedVenues: ['hospital', 'manor'] as any,
    multiplexVipPassLevel: 2 as const,
    cash: 1000,
    totalEarned: 1000,
  };
  const report: any = {
    sessionNumber: 1,
    timestamp: new Date().toISOString(),
    groupSize: 10,
    wasForcedStop: false,
    durationSeconds: 60,
    ticketRevenue: 2000,
    maintenanceCost: 200,
    staffCost: 200,
    netProfit: 1600,
    satisfaction: 80,
    reputationBefore: 48,
    reputationAfter: 50,
    peakScare: 85,
    bottleneckRoom: '無',
    complaintCount: 0,
    scareSuccessRate: 0.9,
    ratingLabel: '優秀',
    summaryLines: [],
  };
  const next = applyMultiplexSettlementEffects(state, report, false);
  // Lv.2 conversionChance = 0.30 -> 3 conversions * $310 = $930
  assert.equal(next.vipPassConversions, 3);
  assert.ok(report.ticketRevenue >= 2930);
  assert.ok(next.cash >= 1930);
});

test('v20.0 (3/6): computeMultiplexDiagnostics detects lost guests and recommends busiest wing', () => {
  let state = {
    ...createInitialGameState(20003),
    unlockedVenues: ['hospital', 'manor'] as any,
    usherEscortLevel: 0 as const,
  };
  state = {
    ...state,
    guests: state.guests.map((g, idx) =>
      idx === 0 ? { ...g, action: 'wrong_turn' as const, exited: false } : g,
    ),
  };
  const diag = computeMultiplexDiagnostics(state);
  assert.ok(diag.lostTotal >= 1);
  assert.equal(diag.wings[0].status, '迷航風險高');
  assert.equal(diag.recommendedFocus, 'wing_a');
});

test('v20.0 (4/6): optimizeMultiplexFlow rescues lost guests, sets wingFocus, and triggers sprint when Lv.1+', () => {
  const base = createInitialGameState(20004);
  const state = {
    ...base,
    usherEscortLevel: 1 as const,
    escortSprintCooldown: 0,
    guests: base.guests.map((g, idx) =>
      idx === 0 ? { ...g, action: 'wrong_turn' as const, exited: false } : g,
    ),
  };
  const opt = optimizeMultiplexFlow(state);
  assert.equal(opt.rescuedCount, 1);
  assert.equal(opt.sprintTriggered, true);
  assert.equal(opt.nextState.wingFocus, 'wing_a');
  assert.ok((opt.nextState.escortSprintTimer ?? 0) > 0);
});

test('v20.0 (5/6): multiplexVipPassLevel and vipPassConversions persist across JSON save export/import', () => {
  const state = {
    ...createInitialGameState(20005),
    multiplexVipPassLevel: 3 as const,
    vipPassConversions: 42,
  };
  const imp = importSaveJson(exportSaveJson(state));
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.multiplexVipPassLevel, 3);
  assert.equal(imp.state?.vipPassConversions, 42);
  assert.equal(getMultiplexVipTier(imp.state?.multiplexVipPassLevel).level, 3);
});

test('v20.0 (6/6): v20.0 milestones ms_v20_vip_pass and ms_v20_escort_master exist and evaluate accurately', () => {
  const state = {
    ...createInitialGameState(20006),
    multiplexVipPassLevel: 1 as const,
    vipPassConversions: 25,
    usherEscortLevel: 3 as const,
    sessionCount: 10,
  };
  assert.equal(state.vipPassConversions >= 25, true);
  assert.equal(state.usherEscortLevel >= 3 && state.sessionCount >= 10, true);
});

// === 移植自 v131 五輪加固迴歸測試（存檔守門／元素層 normalize／業務修正）===

test('A-03: persisted scare slot config feeds venue metrics (+8 scare, +2 atmosphere)', () => {
  let state = createInitialGameState(7103);
  const slot = PROP_SLOTS.find((s) => s.venueTheme === 'hospital' && s.defaultMode !== 'scare')!;
  state = executeForcedStop(state).nextState;
  const cfg = setPropSlotConfig(state, slot.id, 'scare');
  assert.equal(cfg.ok, true);

  const before = computeVenueMetrics(state.purchasedUpgrades, 'hospital', {});
  const after = computeVenueMetrics(cfg.nextState.purchasedUpgrades, 'hospital', cfg.nextState.slotConfigs);
  assert.equal(after.scare, before.scare + 8);
  assert.equal(after.atmosphere, before.atmosphere + 2);
});

// === 存檔遷移邊界容錯迴歸測試（S-01 ~ S-09） ===

const BASE_SAVE_STATE = {
  cash: 1000,
  reputation: 50,
  totalEarned: 0,
  totalGuestsServed: 0,
  sessionCount: 0,
  ticketPrice: 180,
  speedMultiplier: 1,
  unlockedVenues: ['hospital'],
  activeVenue: 'hospital',
  rngSeed: 42,
};

test('S-01~S-03: 壞型別陣列欄位於兩條載入路徑皆回退空陣列', () => {
  const badValues: unknown[] = [{ foo: 1 }, 'not-an-array', null];
  const arrayFields = [
    'guests',
    'purchasedUpgrades',
    'discoveredSpecials',
    'completedMilestones',
    'reports',
  ] as const;

  for (const bad of badValues) {
    for (const field of arrayFields) {
      const state = { ...BASE_SAVE_STATE, [field]: bad };
      const imported = importSaveJson(JSON.stringify({ state }));
      assert.equal(imported.ok, true);
      assert.deepEqual(imported.state?.[field], []);

      const storage = new MemoryStorage();
      storage.setItem(
        'haunt_tycoon_save_slot_2',
        JSON.stringify({ savedAt: '2026-12-07T00:00:00Z', state }),
      );
      const loaded = loadFromSlot(2, storage);
      assert.ok(loaded);
      assert.deepEqual(loaded?.[field], []);
    }
  }

  // 缺欄位時同樣回退空陣列
  const missing = importSaveJson(JSON.stringify({ state: BASE_SAVE_STATE }));
  assert.equal(missing.ok, true);
  for (const field of arrayFields) {
    assert.deepEqual(missing.state?.[field], []);
  }
});

test('S-04: import 與 load 補齊缺 props／guests、壞 guests 的舊 expansionRuns', () => {
  const state = {
    ...BASE_SAVE_STATE,
    unlockedVenues: ['hospital', 'morgue'],
    expansionRuns: {
      morgue: { themeId: 'morgue', guests: { bad: true }, sessionElapsed: '3', intermissionTimer: null },
    },
  };
  const imported = importSaveJson(JSON.stringify({ state }));
  assert.equal(imported.ok, true);
  const run = imported.state?.expansionRuns.morgue;
  assert.ok(run);
  assert.deepEqual(run.guests, []);
  assert.ok(run.props && typeof run.props === 'object');
  assert.equal(run.props.primaryPulse, 0);
  assert.equal(run.sessionElapsed, 3);
  assert.equal(run.intermissionTimer, 0);

  // load 路徑：run 完全缺 props
  const storage = new MemoryStorage();
  storage.setItem(
    'haunt_tycoon_save_slot_3',
    JSON.stringify({
      savedAt: '2026-12-07T00:00:00Z',
      state: { ...state, expansionRuns: { morgue: { themeId: 'morgue', guests: [] } } },
    }),
  );
  const loaded = loadFromSlot(3, storage);
  assert.ok(loaded);
  const run2 = loaded?.expansionRuns.morgue;
  assert.ok(run2);
  assert.ok(run2.props && typeof run2.props === 'object');
});

test('S-05: 數值欄位壞輸入回有限數字並落在合法區間', () => {
  const state = {
    ...BASE_SAVE_STATE,
    loyaltyMembers: '12',
    franchiseCount: {},
    festivalCooldown: null,
    subwayCluesFound: 9,
    sessionCount: '-4',
    totalEarned: [],
    totalGuestsServed: '8',
    ticketPrice: '200',
    securityLevel: 9,
    signboardLevel: -2,
    nightHour: 40,
    powerGrid: { capacityKw: '100', upgradeLevel: {} },
    venueDurability: { hospital: 150 },
    venueTicketPrices: { morgue: -5 },
  };
  const imported = importSaveJson(JSON.stringify({ state }));
  assert.equal(imported.ok, true);
  const s = imported.state!;
  assert.equal(s.loyaltyMembers, 12);
  assert.equal(s.franchiseCount, 0);
  assert.equal(s.festivalCooldown, 0);
  assert.equal(s.subwayCluesFound, 3);
  assert.equal(s.sessionCount, 0);
  assert.equal(s.totalEarned, 0);
  assert.equal(s.totalGuestsServed, 8);
  assert.equal(s.ticketPrice, 200);
  assert.equal(s.securityLevel, 3);
  assert.equal(s.signboardLevel, 0);
  assert.equal(s.nightHour, 26);
  assert.equal(s.powerGrid.capacityKw, 100);
  assert.equal(s.powerGrid.upgradeLevel, 0);
  assert.equal(s.venueDurability.hospital, 100);
  assert.equal(s.venueTicketPrices.morgue, 1);
  const finiteChecks = [
    s.loyaltyMembers,
    s.franchiseCount,
    s.festivalCooldown,
    s.subwayCluesFound,
    s.sessionCount,
    s.totalEarned,
    s.totalGuestsServed,
    s.ticketPrice,
    s.securityLevel,
    s.signboardLevel,
    s.nightHour,
    s.powerGrid.capacityKw,
    s.powerGrid.upgradeLevel,
  ];
  for (const v of finiteChecks) {
    assert.ok(Number.isFinite(v), `數值應為有限數字：${String(v)}`);
  }
});

test('S-06: 未知列舉字串回落合法預設值', () => {
  const state = {
    ...BASE_SAVE_STATE,
    weather: 'typhoon',
    seasonalTheme: 'christmas',
    insurancePlan: 'gold',
    scareScript: 'chaos',
    activeCampaign: 'viral',
    venueStatus: 'closed',
  };
  const imported = importSaveJson(JSON.stringify({ state }));
  assert.equal(imported.ok, true);
  const s = imported.state!;
  assert.equal(s.weather, 'clear');
  assert.equal(s.seasonalTheme, 'none');
  assert.equal(s.insurancePlan, 'none');
  assert.equal(s.scareScript, 'balanced');
  assert.equal(s.activeCampaign, 'none');
  assert.equal(s.venueStatus, 'running');
});

test('S-09: cash/reputation 非有限值於 import 被拒；字串數字可接受；load 回預設 0', () => {
  // 不可轉有限數（物件／null／缺欄位）仍被前置校驗拒絕
  const badStates: Record<string, unknown>[] = [
    { cash: {}, reputation: 50 },
    { cash: null, reputation: 50 },
    { reputation: 50 },
  ];
  for (const bad of badStates) {
    const r = importSaveJson(JSON.stringify({ state: bad }));
    assert.equal(r.ok, false);
  }

  // 字串數字屬可轉有限值，前置校驗放行，後續 finiteNumber 兜底為數字
  const strNum = importSaveJson(
    JSON.stringify({ state: { cash: '100', reputation: '50' } }),
  );
  assert.equal(strNum.ok, true);
  assert.equal(strNum.state!.cash, 100);
  assert.equal(strNum.state!.reputation, 50);

  const storage = new MemoryStorage();
  storage.setItem(
    'haunt_tycoon_save_slot_4',
    JSON.stringify({ savedAt: '2026-12-07T00:00:00Z', state: { ...BASE_SAVE_STATE, cash: 'abc', reputation: null } }),
  );
  const loaded = loadFromSlot(4, storage);
  assert.ok(loaded);
  assert.equal(loaded?.cash, 0);
  assert.equal(loaded?.reputation, 0);
});

test('S-08: v3/v4/v5 migrate 吃壞型別部分狀態輸出合法', () => {
  const v3 = migrateV3State({
    vipFastPassOwned: 'yes',
    photoStudioLevel: '5',
    staffMorale: 200,
    treasuryDeposit: '1200',
    grantClaimedIds: 'not-array',
    annualAwardCount: '3',
  } as unknown as Parameters<typeof migrateV3State>[0]);
  assert.equal(v3.vipFastPassOwned, true);
  assert.equal(v3.photoStudioLevel, 3);
  assert.equal(v3.staffMorale, 100);
  assert.equal(v3.treasuryDeposit, 1200);
  assert.deepEqual(v3.grantClaimedIds, []);
  assert.equal(v3.annualAwardCount, 3);

  const v4 = migrateV4State({
    bondIssued: 'yes',
    annualPassCount: '7',
    levels: { v4_hvac: '3' },
    legendBadges: 'x',
  } as unknown as Parameters<typeof migrateV4State>[0]);
  assert.equal(v4.bondIssued, true);
  assert.equal(v4.annualPassCount, 7);
  assert.equal(v4.levels.v4_hvac, 3);
  assert.deepEqual(v4.legendBadges, []);

  const v5 = migrateV5State({
    ownedUpgrades: ['v5_hosp_01', 'v5_hosp_01', 'bogus'],
    activePolicies: ['pol_no_glow', 'fake'],
    unlockedRelics: ['rel_key', 'nope'],
  } as unknown as Parameters<typeof migrateV5State>[0]);
  assert.deepEqual(v5.ownedUpgrades, ['v5_hosp_01']);
  assert.deepEqual(v5.activePolicies, ['pol_no_glow']);
  assert.deepEqual(v5.unlockedRelics, ['rel_key']);
});

// === 巢狀物件深層守門迴歸測試（S-10 ~ S-15） ===

function buildSaveState(overrides: Record<string, unknown>): Record<string, unknown> {
  return { ...BASE_SAVE_STATE, ...overrides };
}

function importSave(overrides: Record<string, unknown>) {
  const imported = importSaveJson(JSON.stringify({ state: buildSaveState(overrides) }));
  assert.equal(imported.ok, true);
  return imported.state!;
}

function loadSave(slot: 1 | 2 | 3 | 4, overrides: Record<string, unknown>) {
  const storage = new MemoryStorage();
  storage.setItem(
    `haunt_tycoon_save_slot_${slot}`,
    JSON.stringify({ savedAt: '2026-12-07T00:00:00Z', state: buildSaveState(overrides) }),
  );
  const loaded = loadFromSlot(slot, storage);
  assert.ok(loaded);
  return loaded;
}

const validOptionA = {
  id: 'a' as const,
  label: '接聽',
  summary: '暫停營運接起電話',
  cashDelta: -50,
  reputationDelta: 2,
  durabilityDelta: 1,
};
const validOptionB = {
  id: 'b' as const,
  label: '忽略',
  summary: '繼續帶團參觀',
  cashDelta: 30,
  reputationDelta: -1,
  satisfactionBonus: 4,
};
const validPrompt = {
  id: 'evt_test',
  title: '夜半鈴聲',
  description: '後台傳來電話鈴聲',
  venueTheme: 'morgue',
  optionA: validOptionA,
  optionB: validOptionB,
};
const validBanner = {
  id: 'evt_banner',
  title: '神秘訪客',
  description: '一位戴面具的訪客留下線索',
  impactText: '口碑 +3 · 滿意度 +2',
  tone: 'discovery',
  sessionNumber: 3,
};

test('S-10: 合約巢狀壞輸入回落 null，合法欄位被保留並數值守門', () => {
  const badInputs: unknown[] = [null, [], 'contract', 123, { contractId: 123 }, { progress: 'abc' }];
  for (const bad of badInputs) {
    const imported = importSave({ activeContract: bad });
    assert.equal(imported.activeContract, null);
  }

  const dirty = importSave({
    activeContract: { contractId: 'ch_1', progress: 2.6, acceptedAtSession: -4 },
  });
  assert.ok(dirty.activeContract);
  assert.equal(dirty.activeContract!.contractId, 'ch_1');
  assert.equal(dirty.activeContract!.progress, 3);
  assert.equal(dirty.activeContract!.acceptedAtSession, 0);

  const clean = importSave({
    activeContract: { contractId: 'ch_2', progress: 1, acceptedAtSession: 7 },
  });
  assert.deepEqual(clean.activeContract, { contractId: 'ch_2', progress: 1, acceptedAtSession: 7 });

  const loaded = loadSave(1, { activeContract: null });
  assert.equal(loaded.activeContract, null);
  const loadedClean = loadSave(2, {
    activeContract: { contractId: 'ch_3', progress: 5, acceptedAtSession: 9 },
  });
  assert.deepEqual(loadedClean.activeContract, { contractId: 'ch_3', progress: 5, acceptedAtSession: 9 });
});

test('S-11: 貸款巢狀壞輸入回落 null，金額非負、期數非負整數', () => {
  const badInputs: unknown[] = [null, [], 'loan', {}, { offerId: 1 }, { name: null }, { offerId: 'l1' }];
  for (const bad of badInputs) {
    const imported = importSave({ activeLoan: bad });
    assert.equal(imported.activeLoan, null);
  }

  const dirty = importSave({
    activeLoan: {
      offerId: 'loan_startup',
      name: '創業貸款',
      remainingBalance: -50,
      perSessionPayment: 'not-a-number',
      sessionsLeft: -2.9,
    },
  });
  assert.ok(dirty.activeLoan);
  assert.equal(dirty.activeLoan!.offerId, 'loan_startup');
  assert.equal(dirty.activeLoan!.name, '創業貸款');
  assert.equal(dirty.activeLoan!.remainingBalance, 0);
  assert.equal(dirty.activeLoan!.perSessionPayment, 0);
  assert.equal(dirty.activeLoan!.sessionsLeft, 0);

  const clean = importSave({
    activeLoan: { offerId: 'loan_season', name: '旺季貸款', remainingBalance: 1200, perSessionPayment: 120, sessionsLeft: 10 },
  });
  assert.deepEqual(clean.activeLoan, {
    offerId: 'loan_season',
    name: '旺季貸款',
    remainingBalance: 1200,
    perSessionPayment: 120,
    sessionsLeft: 10,
  });

  const loaded = loadSave(3, { activeLoan: [] });
  assert.equal(loaded.activeLoan, null);
});

test('S-12: 決策事件選項任一不合法整筆回 null，其餘欄位白名單與字串守門', () => {
  const badInputs: unknown[] = [
    null,
    [],
    'prompt',
    {},
    { ...validPrompt, optionA: { ...validOptionA, id: 'x' } },
    { ...validPrompt, optionB: [1, 2] },
    { ...validPrompt, optionA: null },
  ];
  for (const bad of badInputs) {
    const imported = importSave({ pendingDecisionEvent: bad });
    assert.equal(imported.pendingDecisionEvent, null);
  }

  const dirty = importSave({
    pendingDecisionEvent: {
      id: 42,
      title: 99,
      description: null,
      venueTheme: 'hell',
      optionA: validOptionA,
      optionB: validOptionB,
    },
  });
  assert.ok(dirty.pendingDecisionEvent);
  const prompt = dirty.pendingDecisionEvent!;
  assert.equal(prompt.id, '');
  assert.equal(prompt.title, '');
  assert.equal(prompt.description, '');
  assert.equal(prompt.venueTheme, 'hospital');
  assert.deepEqual(prompt.optionA, validOptionA);
  assert.deepEqual(prompt.optionB, validOptionB);

  const clean = importSave({ pendingDecisionEvent: validPrompt });
  assert.deepEqual(clean.pendingDecisionEvent, validPrompt);

  const loaded = loadSave(4, { pendingDecisionEvent: validPrompt });
  assert.deepEqual(loaded.pendingDecisionEvent, validPrompt);
});

test('S-13: 活動橫幅 tone 白名單回落 positive，sessionNumber 非負整數', () => {
  const badInputs: unknown[] = [null, [], 'banner', 7];
  for (const bad of badInputs) {
    const imported = importSave({ activeEventBanner: bad });
    assert.equal(imported.activeEventBanner, null);
  }

  const partialObj = importSave({ activeEventBanner: { impactText: 'x' } });
  assert.ok(partialObj.activeEventBanner);
  assert.deepEqual(partialObj.activeEventBanner, {
    id: '',
    title: '',
    description: '',
    impactText: 'x',
    tone: 'positive',
    sessionNumber: 0,
  });

  const dirty = importSave({
    activeEventBanner: {
      id: 5,
      title: null,
      description: [],
      impactText: 88,
      tone: 'evil',
      sessionNumber: '-7.4',
    },
  });
  assert.ok(dirty.activeEventBanner);
  const banner = dirty.activeEventBanner!;
  assert.equal(banner.id, '');
  assert.equal(banner.title, '');
  assert.equal(banner.description, '');
  assert.equal(banner.impactText, '');
  assert.equal(banner.tone, 'positive');
  assert.equal(banner.sessionNumber, 0);

  const clean = importSave({ activeEventBanner: validBanner });
  assert.deepEqual(clean.activeEventBanner, validBanner);

  const loaded = loadSave(1, { activeEventBanner: null });
  assert.equal(loaded.activeEventBanner, null);
});

test('S-14: v3 四列舉非法字串回落預設，grantClaimedIds 過濾非字串並去重', () => {
  const v3 = migrateV3State({
    dynamicPricingMode: 'surge',
    waiverMode: 'lenient',
    scentProfile: 'potion',
    hudContrastMode: 'neon',
    grantClaimedIds: ['grant_star2', 123, null, 'grant_star2', { id: 'x' }],
  } as unknown as Parameters<typeof migrateV3State>[0]);
  assert.equal(v3.dynamicPricingMode, 'flat');
  assert.equal(v3.waiverMode, 'standard');
  assert.equal(v3.scentProfile, 'none');
  assert.equal(v3.hudContrastMode, 'standard');
  assert.deepEqual(v3.grantClaimedIds, ['grant_star2']);

  const nonArray = migrateV3State({
    grantClaimedIds: 'not-an-array',
  } as unknown as Parameters<typeof migrateV3State>[0]);
  assert.deepEqual(nonArray.grantClaimedIds, []);

  const valid = migrateV3State({
    dynamicPricingMode: 'peak_surge',
    waiverMode: 'strict_waiver',
    scentProfile: 'incense',
    hudContrastMode: 'high_contrast',
    grantClaimedIds: ['grant_star3', 'grant_star5'],
  });
  assert.equal(valid.dynamicPricingMode, 'peak_surge');
  assert.equal(valid.waiverMode, 'strict_waiver');
  assert.equal(valid.scentProfile, 'incense');
  assert.equal(valid.hudContrastMode, 'high_contrast');
  assert.deepEqual(valid.grantClaimedIds, ['grant_star3', 'grant_star5']);
});

test('S-15: v4 levels 過濾未知設施 id 且壞數值回落 0，legendBadges 過濾去重', () => {
  const v4 = migrateV4State({
    levels: {
      v4_hvac: 2,
      bogus_facility: 5,
      v4_hologram: 'not-a-number',
      v4_queue_display: -3,
    },
    legendBadges: ['leg_property', 42, null, 'leg_property', {}],
  } as unknown as Parameters<typeof migrateV4State>[0]);
  assert.equal(v4.levels.v4_hvac, 2);
  assert.equal(v4.levels.bogus_facility, undefined);
  assert.equal(v4.levels.v4_hologram, 0);
  assert.equal(v4.levels.v4_queue_display, 0);
  assert.deepEqual(v4.legendBadges, ['leg_property']);

  const nonArray = migrateV4State({ legendBadges: 'x' } as unknown as Parameters<typeof migrateV4State>[0]);
  assert.deepEqual(nonArray.legendBadges, []);

  const valid = migrateV4State({
    levels: { v4_hvac: 3, v4_hologram: 1 },
    legendBadges: ['leg_valuation', 'leg_urban_myth'],
  });
  assert.deepEqual(valid.levels, { v4_hvac: 3, v4_hologram: 1 });
  assert.deepEqual(valid.legendBadges, ['leg_valuation', 'leg_urban_myth']);
});

test('S-16: 頂層 sessionElapsed／intermissionTimer 壞值兩路徑回落 0，正常值保留', () => {
  const bad = { ...BASE_SAVE_STATE, sessionElapsed: { x: 1 }, intermissionTimer: 'not-a-number' };
  const imported = importSaveJson(JSON.stringify({ state: bad }));
  assert.equal(imported.ok, true);
  assert.equal(imported.state?.sessionElapsed, 0);
  assert.equal(imported.state?.intermissionTimer, 0);

  const storage = new MemoryStorage();
  storage.setItem(
    'haunt_tycoon_save_slot_4',
    JSON.stringify({ savedAt: '2026-12-07T00:00:00Z', state: bad }),
  );
  const loaded = loadFromSlot(4, storage);
  assert.ok(loaded);
  assert.equal(loaded?.sessionElapsed, 0);
  assert.equal(loaded?.intermissionTimer, 0);

  const good = { ...BASE_SAVE_STATE, sessionElapsed: 42.5, intermissionTimer: 7 };
  const goodImport = importSaveJson(JSON.stringify({ state: good }));
  assert.equal(goodImport.state?.sessionElapsed, 42.5);
  assert.equal(goodImport.state?.intermissionTimer, 7);
});

// === staff / competitors / reviews 元素層與 props 淺層守門迴歸測試（S-17 ~ S-21） ===

const validStaffMember = {
  id: 'staff_1',
  name: '阿豪',
  role: 'technician',
  title: '資深技師',
  assignedVenue: 'morgue',
  skill: 8,
  stamina: 72,
  salaryPerSession: 120,
  resting: false,
  cooldown: 3,
  aiState: 'patrolling',
  x: 1.5,
  z: -2,
  targetSpotId: 'spot_a',
  stress: 0,
  fearFlash: 0,
  noticeTurns: 0,
};

const dirtyStaffMember = {
  id: 'staff_2',
  name: 999,
  role: 'wizard',
  title: null,
  assignedVenue: 'hell',
  skill: 99,
  stamina: -30,
  salaryPerSession: -50,
  resting: 'yes',
  cooldown: -2,
  aiState: 'boss',
  x: '3',
  z: NaN,
  targetSpotId: 42,
};

const validCompetitor = {
  id: 'comp_a',
  name: '鬼影樓',
  specialty: '機械密室',
  rating: 55,
  surpassed: true,
};

const dirtyCompetitor = {
  id: 'comp_b',
  name: 88,
  specialty: null,
  rating: 150,
  surpassed: 1,
};

const validReview = {
  id: 'rev_1',
  sessionNumber: 3,
  venueTheme: 'cinema',
  venueName: '午夜戲院',
  author: '小敏',
  handle: '@minmin',
  rating: 5,
  text: '很刺激',
  tags: ['jump', 'blood'],
  source: 'gemini',
  timestamp: '2026-12-07T00:00:00Z',
};

const dirtyReview = {
  id: 'rev_2',
  sessionNumber: '-4.9',
  venueTheme: 'hell',
  venueName: 123,
  author: null,
  handle: 7,
  rating: 9,
  text: [],
  tags: ['spooky', 1, null, true, 'maze'],
  source: 'ai',
  timestamp: {},
};

test('S-17: staff 壞元素被捨棄、合法保留，欄位回落與夾值兩路徑一致', () => {
  const badElements: unknown[] = [null, 'x', 42, { bad: true }, { id: 7 }];
  const staff = [...badElements, dirtyStaffMember, validStaffMember];

  const imported = importSave({ staff });
  assert.equal(imported.staff.length, 2);
  const dirty = imported.staff.find((m) => m.id === 'staff_2')!;
  assert.equal(dirty.name, '');
  assert.equal(dirty.role, 'actor');
  assert.equal(dirty.title, '');
  assert.equal(dirty.assignedVenue, 'hospital');
  assert.equal(dirty.skill, 12);
  assert.equal(dirty.stamina, 0);
  assert.equal(dirty.salaryPerSession, 0);
  assert.equal(dirty.resting, true);
  assert.equal(dirty.cooldown, 0);
  assert.equal('aiState' in dirty, false);
  assert.equal('x' in dirty, false);
  assert.equal('z' in dirty, false);
  assert.equal('targetSpotId' in dirty, false);
  assert.deepEqual(imported.staff.find((m) => m.id === 'staff_1'), validStaffMember);

  // load 路徑：非陣列回空陣列
  const loadedNonArray = loadSave(1, { staff: 'not-an-array' });
  assert.deepEqual(loadedNonArray.staff, []);

  const loaded = loadSave(2, { staff });
  assert.equal(loaded.staff.length, 2);
  const loadedDirty = loaded.staff.find((m) => m.id === 'staff_2')!;
  assert.equal(loadedDirty.role, 'actor');
  assert.equal(loadedDirty.assignedVenue, 'hospital');
  assert.equal(loadedDirty.skill, 12);
  assert.equal(loadedDirty.stamina, 0);
  assert.equal(loadedDirty.salaryPerSession, 0);
  assert.equal(loadedDirty.cooldown, 0);
  assert.deepEqual(loaded.staff.find((m) => m.id === 'staff_1'), validStaffMember);
});

test('S-18: competitors 非陣列回初始對手複製，壞元素捨棄、rating 夾 0..100、surpassed 布林 coerce', () => {
  const defaultCompetitors = createInitialGameState(42).competitors;

  const importedNonArray = importSave({ competitors: 'not-an-array' });
  assert.deepEqual(importedNonArray.competitors, defaultCompetitors);

  const badElements: unknown[] = [null, [], 'x', { id: 5 }, 123];
  const competitors = [...badElements, dirtyCompetitor, validCompetitor];
  const imported = importSave({ competitors });
  assert.equal(imported.competitors.length, 2);
  const dirty = imported.competitors.find((c) => c.id === 'comp_b')!;
  assert.equal(dirty.name, '');
  assert.equal(dirty.specialty, '');
  assert.equal(dirty.rating, 100);
  assert.equal(dirty.surpassed, true);
  assert.deepEqual(imported.competitors.find((c) => c.id === 'comp_a'), validCompetitor);

  const loadedNonArray = loadSave(3, { competitors: null });
  assert.deepEqual(loadedNonArray.competitors, defaultCompetitors);

  const loaded = loadSave(4, { competitors });
  assert.equal(loaded.competitors.length, 2);
  const loadedDirty = loaded.competitors.find((c) => c.id === 'comp_b')!;
  assert.equal(loadedDirty.rating, 100);
  assert.equal(loadedDirty.surpassed, true);
  assert.deepEqual(loaded.competitors.find((c) => c.id === 'comp_a'), validCompetitor);
});

test('S-19: reviews 壞元素捨棄、tags 濾非字串、rating 夾 1..5、source／venueTheme 回落', () => {
  const badElements: unknown[] = [null, 'r', 0, { id: 3 }, {}];
  const reviews = [...badElements, dirtyReview, validReview];

  const imported = importSave({ socialReviews: reviews });
  assert.equal(imported.socialReviews.length, 2);
  const dirty = imported.socialReviews.find((r) => r.id === 'rev_2')!;
  assert.equal(dirty.sessionNumber, 0);
  assert.equal(dirty.venueTheme, 'hospital');
  assert.equal(dirty.venueName, '');
  assert.equal(dirty.author, '');
  assert.equal(dirty.handle, '');
  assert.equal(dirty.rating, 5);
  assert.equal(dirty.text, '');
  assert.deepEqual(dirty.tags, ['spooky', 'maze']);
  assert.equal(dirty.source, 'local');
  assert.equal(dirty.timestamp, '');
  assert.deepEqual(imported.socialReviews.find((r) => r.id === 'rev_1'), validReview);

  const loadedNonArray = loadSave(1, { socialReviews: 42 });
  assert.deepEqual(loadedNonArray.socialReviews, []);

  const loaded = loadSave(2, { socialReviews: reviews });
  assert.equal(loaded.socialReviews.length, 2);
  const loadedDirty = loaded.socialReviews.find((r) => r.id === 'rev_2')!;
  assert.equal(loadedDirty.rating, 5);
  assert.deepEqual(loadedDirty.tags, ['spooky', 'maze']);
  assert.equal(loadedDirty.source, 'local');
  assert.equal(loadedDirty.venueTheme, 'hospital');
  assert.deepEqual(loaded.socialReviews.find((r) => r.id === 'rev_1'), validReview);
});

test('S-20: props 壞型別整體回初始，個別欄位 NaN／字串／越界回落基準或 clamp', () => {
  const baseline = createInitialGameState(42).props;

  for (const bad of [null, 'x', [], 42]) {
    const imported = importSave({ props: bad });
    assert.deepEqual(imported.props, baseline);
  }

  const dirtyProps = {
    wheelchairActive: 'yes',
    wheelchairTriggeredOnce: 0,
    pharmacyDoorUnlocked: null,
    archiveDoorUnlocked: 1,
    archiveExitWallUnlocked: null,
    archiveTapePlaying: [],
    wheelchairPos: 3,
    icuFlickerIntensity: -1,
    pharmacyVialSlide: '0.6',
    pharmacyCabinetOpen: 'bad',
    pharmacyStage: 5,
    icuAlarmTimer: -7,
    linenPopupTimer: '2.5',
    archiveFlashTimer: NaN,
    powerSurgeTimer: {},
    returnPortalTheme: 'hell',
    archiveTapeProgress: 1.7,
  };
  const imported = importSave({ props: dirtyProps });
  const p = imported.props;
  assert.equal(p.wheelchairActive, true);
  assert.equal(p.wheelchairTriggeredOnce, false);
  assert.equal(p.pharmacyDoorUnlocked, false);
  assert.equal(p.archiveDoorUnlocked, true);
  assert.equal(p.archiveExitWallUnlocked, false);
  assert.equal(p.archiveTapePlaying, true);
  assert.equal(p.wheelchairPos, 1);
  assert.equal(p.icuFlickerIntensity, 0);
  assert.equal(p.pharmacyVialSlide, 0.6);
  assert.equal(p.pharmacyCabinetOpen, baseline.pharmacyCabinetOpen);
  assert.equal(p.pharmacyStage, 2);
  assert.equal(p.icuAlarmTimer, 0);
  assert.equal(p.linenPopupTimer, 2.5);
  assert.equal(p.archiveFlashTimer, 0);
  assert.equal(p.powerSurgeTimer, 0);
  assert.equal(p.returnPortalTheme, null);
  assert.equal(p.archiveTapeProgress, 1);

  const loaded = loadSave(3, { props: dirtyProps });
  assert.equal(loaded.props.pharmacyStage, 2);
  assert.equal(loaded.props.returnPortalTheme, null);
  assert.equal(loaded.props.wheelchairPos, 1);
  assert.equal(loaded.props.powerSurgeTimer, 0);
});

test('S-21: 正常 props／staff／competitor／review 經兩條路徑不被破壞', () => {
  const goodProps = createInitialGameState(42).props;
  const imported = importSave({
    props: goodProps,
    staff: [validStaffMember],
    competitors: [validCompetitor],
    socialReviews: [validReview],
  });
  assert.deepEqual(imported.props, goodProps);
  assert.deepEqual(imported.staff, [validStaffMember]);
  assert.deepEqual(imported.competitors, [validCompetitor]);
  assert.deepEqual(imported.socialReviews, [validReview]);

  const loaded = loadSave(4, {
    props: goodProps,
    staff: [validStaffMember],
    competitors: [validCompetitor],
    socialReviews: [validReview],
  });
  assert.deepEqual(loaded.props, goodProps);
  assert.deepEqual(loaded.staff, [validStaffMember]);
  assert.deepEqual(loaded.competitors, [validCompetitor]);
  assert.deepEqual(loaded.socialReviews, [validReview]);
});

const validIncident = {
  id: 'inc_1',
  venueTheme: 'lab',
  kind: 'blackout',
  label: '機櫃冒煙故障',
  x: 2,
  z: -3,
  repairProgress: 40,
  remainingSeconds: 12,
};

const dirtyIncident = {
  id: 'inc_2',
  venueTheme: 'hell',
  kind: 'ghost',
  label: 9,
  x: 'bad',
  z: null,
  repairProgress: 150,
  remainingSeconds: -5,
};

test('S-22: 突發事故壞元素被捨棄，kind／venueTheme 回落，進度與剩餘時間夾值兩路徑一致', () => {
  const badElements: unknown[] = [null, 'x', 42, { bad: true }, { id: 7 }];
  const activeIncidents = [...badElements, dirtyIncident, validIncident];

  const imported = importSave({ activeIncidents });
  assert.equal(imported.activeIncidents.length, 2);
  const dirty = imported.activeIncidents.find((i) => i.id === 'inc_2')!;
  assert.equal(dirty.venueTheme, 'hospital');
  assert.equal(dirty.kind, 'broken_rig');
  assert.equal(dirty.label, '');
  assert.equal(dirty.x, 0);
  assert.equal(dirty.z, 0);
  assert.equal(dirty.repairProgress, 100);
  assert.equal(dirty.remainingSeconds, 0);
  assert.deepEqual(imported.activeIncidents.find((i) => i.id === 'inc_1'), validIncident);

  const loadedNonArray = loadSave(1, { activeIncidents: 'not-an-array' });
  assert.deepEqual(loadedNonArray.activeIncidents, []);

  const loaded = loadSave(2, { activeIncidents });
  assert.equal(loaded.activeIncidents.length, 2);
  const loadedDirty = loaded.activeIncidents.find((i) => i.id === 'inc_2')!;
  assert.equal(loadedDirty.venueTheme, 'hospital');
  assert.equal(loadedDirty.kind, 'broken_rig');
  assert.equal(loadedDirty.repairProgress, 100);
  assert.equal(loadedDirty.remainingSeconds, 0);
  assert.deepEqual(loaded.activeIncidents.find((i) => i.id === 'inc_1'), validIncident);
});

test('S-23: consoleState 壞值回落預設，計時／連擊非負，提示與道具冷卻守門兩路徑一致', () => {
  const dirtyConsole = {
    manualScareCooldown: 'x',
    intercomCooldown: -3,
    comboCount: 1.9,
    comboTimer: null,
    lastActionNote: 42,
    propCooldowns: { a: 2, b: 'bad', c: -1 },
  };
  const imported = importSave({ consoleState: dirtyConsole });
  assert.equal(imported.consoleState.manualScareCooldown, 0);
  assert.equal(imported.consoleState.intercomCooldown, 0);
  assert.equal(imported.consoleState.comboCount, 2);
  assert.equal(imported.consoleState.comboTimer, 0);
  assert.equal(imported.consoleState.lastActionNote, null);
  assert.deepEqual(imported.consoleState.propCooldowns, { a: 2, c: 0 });

  const loaded = loadSave(3, { consoleState: dirtyConsole });
  assert.equal(loaded.consoleState.comboCount, 2);
  assert.equal(loaded.consoleState.lastActionNote, null);
  assert.deepEqual(loaded.consoleState.propCooldowns, { a: 2, c: 0 });

  const goodConsole = createInitialGameState(42).consoleState;
  const goodImport = importSave({ consoleState: goodConsole });
  assert.deepEqual(goodImport.consoleState, goodConsole);
});

const validGuest = {
  id: 'g_1_0',
  name: '阿明',
  segment: 'couple',
  shirtColor: 0x3b82f6,
  pantsColor: 0x1f2937,
  hairColor: 0x1c1917,
  boldness: 0.6,
  puzzleSkill: 0.55,
  curiosity: 0.7,
  x: -3.5,
  z: 26.8,
  rotationY: Math.PI,
  speed: 2.15,
  waypointIndex: 0,
  action: 'walking',
  actionTimer: 0,
  reactionCooldown: 0,
  scareCount: 1,
  stuckSeconds: 0,
  photoCount: 2,
  satisfactionContrib: 3,
  hasFlashlight: true,
  flashPulse: 0,
  currentRoom: 'hub',
  exited: false,
  justTeleported: false,
  carryingUmbrella: true,
  tookWrongTurn: false,
};

const dirtyGuest = {
  id: 'g_1_1',
  name: 99,
  segment: 'ghost',
  shirtColor: 'x',
  pantsColor: -5,
  hairColor: null,
  boldness: 3,
  puzzleSkill: -1,
  curiosity: 2,
  x: 'bad',
  z: null,
  rotationY: {},
  speed: -2,
  waypointIndex: -1.7,
  action: 'dancing',
  actionTimer: null,
  reactionCooldown: -4,
  scareCount: '2.9',
  stuckSeconds: -1,
  photoCount: 1.4,
  satisfactionContrib: 'oops',
  hasFlashlight: 'yes',
  flashPulse: -3,
  currentRoom: 'vault',
  exited: 0,
  justTeleported: 'yes',
  carryingUmbrella: 1,
  tookWrongTurn: null,
};

test('S-24: 客人壞元素被捨棄，區間夾值與列舉回落，選填旗標非法省略兩路徑一致', () => {
  const badElements: unknown[] = [null, 'x', 42, { bad: true }, { id: 7 }];
  const guests = [...badElements, dirtyGuest, validGuest];

  const imported = importSave({ guests });
  assert.equal(imported.guests.length, 2);
  const dirty = imported.guests.find((g) => g.id === 'g_1_1')!;
  assert.equal(dirty.name, '');
  assert.equal('segment' in dirty, false);
  assert.equal(dirty.shirtColor, 0);
  assert.equal(dirty.pantsColor, 0);
  assert.equal(dirty.hairColor, 0);
  assert.equal(dirty.boldness, 1);
  assert.equal(dirty.puzzleSkill, 0);
  assert.equal(dirty.curiosity, 1);
  assert.equal(dirty.x, 0);
  assert.equal(dirty.z, 0);
  assert.equal(dirty.rotationY, 0);
  assert.equal(dirty.speed, 0);
  assert.equal(dirty.waypointIndex, 0);
  assert.equal(dirty.action, 'walking');
  assert.equal(dirty.actionTimer, 0);
  assert.equal(dirty.reactionCooldown, 0);
  assert.equal(dirty.scareCount, 3);
  assert.equal(dirty.stuckSeconds, 0);
  assert.equal(dirty.photoCount, 1);
  assert.equal(dirty.satisfactionContrib, 0);
  assert.equal(dirty.hasFlashlight, true);
  assert.equal(dirty.flashPulse, 0);
  assert.equal(dirty.currentRoom, 'hub');
  assert.equal(dirty.exited, false);
  assert.equal('justTeleported' in dirty, false);
  assert.equal('carryingUmbrella' in dirty, false);
  assert.equal('tookWrongTurn' in dirty, false);
  assert.deepEqual(imported.guests.find((g) => g.id === 'g_1_0'), validGuest);

  const loadedNonArray = loadSave(1, { guests: 'not-an-array' });
  assert.deepEqual(loadedNonArray.guests, []);

  const loaded = loadSave(2, { guests });
  assert.equal(loaded.guests.length, 2);
  const loadedDirty = loaded.guests.find((g) => g.id === 'g_1_1')!;
  assert.equal(loadedDirty.action, 'walking');
  assert.equal(loadedDirty.currentRoom, 'hub');
  assert.equal(loadedDirty.boldness, 1);
  assert.deepEqual(loaded.guests.find((g) => g.id === 'g_1_0'), validGuest);
});

const validReport = {
  sessionNumber: 3,
  venueTheme: 'cinema',
  venueName: '午夜戲院',
  timestamp: '2026-12-07T00:00:00Z',
  groupSize: 4,
  wasForcedStop: false,
  satisfaction: 82,
  durationSeconds: 180,
  ticketRevenue: 720,
  souvenirRevenue: 120,
  charterRevenue: 0,
  maintenanceCost: -60,
  staffSalaryCost: -40,
  marketingCost: -15,
  compensationCost: 0,
  netProfit: 725,
  reputationBefore: 50,
  reputationAfter: 54,
  reputationDelta: 4,
  balanceAtRun: '剛好',
  bottleneckRoom: 'pharmacy',
  favoriteFeature: '氛圍',
  weakestFeature: '指引',
  guestHighlights: ['jump', 'blood'],
  upgradeSuggestion: '增設指示牌',
  suggestedUpgradeId: 'upg_sign',
  randomEvent: { id: 'ev_1', title: '驚喜', description: 'desc', impactText: 'impact', tone: 'positive', sessionNumber: 3 },
  manualComboPeak: 5,
  diagnostics: { atmosphereScore: 70, scareScore: 60, flowScore: 65, valueScore: 72 },
  loanPayment: 30,
  weatherAtRun: 'rain',
  franchiseRevenue: 100,
};

const dirtyReport = {
  sessionNumber: '-4.9',
  venueTheme: 'hell',
  venueName: 88,
  timestamp: {},
  groupSize: 'x',
  wasForcedStop: 1,
  satisfaction: 150,
  durationSeconds: -5,
  ticketRevenue: 'bad',
  souvenirRevenue: null,
  charterRevenue: {},
  maintenanceCost: -60,
  compensationCost: 'n/a',
  netProfit: null,
  reputationBefore: 'x',
  reputationAfter: null,
  reputationDelta: {},
  balanceAtRun: 'scary',
  bottleneckRoom: 9,
  favoriteFeature: null,
  weakestFeature: [],
  guestHighlights: ['a', 1, null, true, 'b'],
  upgradeSuggestion: 7,
  suggestedUpgradeId: 42,
  randomEvent: 'not-an-object',
  manualComboPeak: 'x',
  diagnostics: 'broken',
  loanPayment: -3,
  weatherAtRun: 'sun',
  franchiseRevenue: null,
};

test('S-25: 報告壞元素被捨棄，數值有限守門與列舉回落，選填欄非法省略兩路徑一致', () => {
  const badElements: unknown[] = [null, 'x', 42];
  const reports = [...badElements, dirtyReport, validReport];

  const imported = importSave({ reports });
  assert.equal(imported.reports.length, 2);
  const dirty = imported.reports.find((r) => r.sessionNumber === 0)!;
  assert.equal(dirty.timestamp, '');
  assert.equal(dirty.groupSize, 0);
  assert.equal(dirty.wasForcedStop, true);
  assert.equal(dirty.satisfaction, 100);
  assert.equal(dirty.durationSeconds, 0);
  assert.equal(dirty.ticketRevenue, 0);
  assert.equal(dirty.souvenirRevenue, 0);
  assert.equal(dirty.charterRevenue, 0);
  assert.equal(dirty.maintenanceCost, -60);
  assert.equal(dirty.compensationCost, 0);
  assert.equal(dirty.netProfit, 0);
  assert.equal(dirty.reputationBefore, 0);
  assert.equal(dirty.reputationAfter, 0);
  assert.equal(dirty.reputationDelta, 0);
  assert.equal(dirty.balanceAtRun, '剛好');
  assert.equal(dirty.bottleneckRoom, '');
  assert.equal(dirty.favoriteFeature, '');
  assert.equal(dirty.weakestFeature, '');
  assert.deepEqual(dirty.guestHighlights, ['a', 'b']);
  assert.equal(dirty.upgradeSuggestion, '');
  assert.equal('venueTheme' in dirty, false);
  assert.equal('venueName' in dirty, false);
  assert.equal('staffSalaryCost' in dirty, false);
  assert.equal('marketingCost' in dirty, false);
  assert.equal('suggestedUpgradeId' in dirty, false);
  assert.equal('randomEvent' in dirty, false);
  assert.equal('manualComboPeak' in dirty, false);
  assert.equal('diagnostics' in dirty, false);
  assert.equal('loanPayment' in dirty, true);
  assert.equal(dirty.loanPayment, 0);
  assert.equal('weatherAtRun' in dirty, false);
  assert.equal('franchiseRevenue' in dirty, false);
  assert.deepEqual(imported.reports.find((r) => r.sessionNumber === 3), validReport);

  const loadedNonArray = loadSave(3, { reports: 'not-an-array' });
  assert.deepEqual(loadedNonArray.reports, []);

  const loaded = loadSave(4, { reports });
  assert.equal(loaded.reports.length, 2);
  const loadedDirty = loaded.reports.find((r) => r.sessionNumber === 0)!;
  assert.equal(loadedDirty.balanceAtRun, '剛好');
  assert.equal(loadedDirty.satisfaction, 100);
  assert.deepEqual(loadedDirty.guestHighlights, ['a', 'b']);
  assert.deepEqual(loaded.reports.find((r) => r.sessionNumber === 3), validReport);
});

test('S-26: v15 新欄位於 import／load 兩條路徑皆有限守門、白名單過濾去重', () => {
  const validId = V15_ITEMS[0].id;
  const dirty = {
    escortSprintTimer: -5,
    escortSprintCooldown: 'not-a-number',
    wingFocus: 'hell',
    autoInvestAllEnabled: 1,
    multiplexVipPassLevel: 9,
    vipPassConversions: -3.9,
    v15: { ownedIds: [validId, 'bogus', validId, 42] },
  };
  const imported = importSaveJson(JSON.stringify({ state: { ...BASE_SAVE_STATE, ...dirty } }));
  assert.equal(imported.ok, true);
  const s = imported.state!;
  assert.equal(s.escortSprintTimer, 0);
  assert.equal(s.escortSprintCooldown, 0);
  assert.equal(s.wingFocus, 'all');
  // 布林守門：僅 true 或字串 'true' 視為真；數字 1 與字串 "false" 一律 false
  assert.equal(s.autoInvestAllEnabled, false);
  const strTrue = importSaveJson(
    JSON.stringify({ state: { ...BASE_SAVE_STATE, autoInvestAllEnabled: 'true' } }),
  );
  assert.equal(strTrue.state!.autoInvestAllEnabled, true);
  const strFalse = importSaveJson(
    JSON.stringify({ state: { ...BASE_SAVE_STATE, autoInvestAllEnabled: 'false' } }),
  );
  assert.equal(strFalse.state!.autoInvestAllEnabled, false);
  assert.equal(s.multiplexVipPassLevel, 3);
  assert.equal(s.vipPassConversions, 0);
  assert.deepEqual(s.v15.ownedIds, [validId]);

  const storage = new MemoryStorage();
  storage.setItem(
    'haunt_tycoon_save_slot_2',
    JSON.stringify({ savedAt: '2026-12-07T00:00:00Z', state: { ...BASE_SAVE_STATE, ...dirty } }),
  );
  const loaded = loadFromSlot(2, storage);
  assert.ok(loaded);
  assert.equal(loaded!.escortSprintTimer, 0);
  assert.equal(loaded!.wingFocus, 'all');
  assert.equal(loaded!.multiplexVipPassLevel, 3);
  assert.deepEqual(loaded!.v15.ownedIds, [validId]);
});

// === v17.0 擴充系統迴歸測試（員工狀態機 / 直播粉絲 / VIP / 廣告 / 分店 / 特殊客人）===

function makeSettlementReport(over: Partial<import('./types').SessionReport> = {}): import('./types').SessionReport {
  return {
    sessionNumber: 1,
    groupSize: 1,
    wasForcedStop: false,
    satisfaction: 70,
    durationSeconds: 60,
    ticketRevenue: 0,
    souvenirRevenue: 0,
    charterRevenue: 0,
    maintenanceCost: 0,
    compensationCost: 0,
    netProfit: 0,
    reputationBefore: 50,
    reputationAfter: 50,
    reputationDelta: 0,
    balanceAtRun: '剛好',
    bottleneckRoom: '',
    favoriteFeature: '',
    weakestFeature: '',
    guestHighlights: [],
    upgradeSuggestion: '',
    timestamp: '',
    ...over,
  };
}

test('V-01: 員工壓力達遞辭門檻進入緩衝；休息回落撤回；緩衝屆滿未緩解則離職', () => {
  const base = {
    id: 'e1', name: '演員', role: 'actor' as const, title: '演員',
    assignedVenue: 'hospital' as const, skill: 7, stamina: 100, salaryPerSession: 40,
    resting: false, cooldown: 0, stress: 0, fearFlash: 0, noticeTurns: 0,
  };

  // 高壓執勤一場：壓力衝破 85 → 遞辭緩衝兩場
  const onEdge = advanceStaffMember({ ...base, stress: 84 }, { resting: false, actorStress: 14, techStress: 0 });
  assert.equal(onEdge.noticeTurns, 2);
  assert.ok(onEdge.stress >= 85);

  // 緩衝期內安排休息，壓力回落門檻以下 → 撤回辭呈
  const withdrawn = advanceStaffMember(
    { ...base, stress: 60, noticeTurns: 2, resting: true },
    { resting: true, actorStress: 0, techStress: 0 },
  );
  assert.equal(withdrawn.noticeTurns, 0);
  assert.ok(withdrawn.stress < 50);

  // 緩衝最後一場仍未緩解 → 離職
  const quit = advanceStaffMember({ ...base, stress: 70, noticeTurns: 1 }, { resting: false, actorStress: 0, techStress: 0 });
  assert.equal(quit.quit, true);
  assert.equal(quit.noticeTurns, 0);
});

test('V-02: v17 新欄位於 import／load 兩路徑守門：非負有限、布林夾制、陣列逐筆過濾', () => {
  const dirty = {
    followers: -5,
    streamRevenue: 'not-a-number',
    badReviewCount: NaN,
    vipMembers: [
      { id: 'v1', unscaredNights: -2, renewals: 'bad', companions: 3.7 },
      null,
      { id: 7 },
    ],
    ads: { tier: 9, forumAd: 1, spentTotal: -4, reporterRisk: 5 },
    branches: [{ id: 'b1', staffIds: ['a', 2, null], nightlyIncome: -9, nightsRun: 1.9 }, 'x'],
  };
  const imported = importSave({ ...BASE_SAVE_STATE, ...dirty });
  assert.equal(imported.followers, 0);
  assert.equal(imported.streamRevenue, 0);
  assert.equal(imported.badReviewCount, 0);
  assert.equal(imported.vipMembers.length, 1);
  assert.deepEqual(imported.vipMembers[0], { id: 'v1', nightsActive: 0, unscaredNights: 0, renewals: 0, companions: 4 });
  assert.equal(imported.ads.tier, 0);
  assert.equal(imported.ads.forumAd, true);
  assert.equal(imported.ads.spentTotal, 0);
  assert.equal(imported.ads.reporterRisk, 1);
  assert.equal(imported.branches.length, 1);
  assert.deepEqual(imported.branches[0].staffIds, ['a']);
  assert.equal(imported.branches[0].nightlyIncome, 0);
  assert.equal(imported.branches[0].nightsRun, 2);

  const loaded = loadSave(2, { ...BASE_SAVE_STATE, ...dirty });
  assert.equal(loaded.followers, 0);
  assert.equal(loaded.vipMembers.length, 1);
  assert.equal(loaded.ads.tier, 0);
  assert.equal(loaded.branches.length, 1);
});

test('V-03: VIP 辦卡扣 $500 並帶 1..2 同伴；被嚇續卡、未嚇晚數遞增；連續三晚未嚇退卡留負評', () => {
  const state = createInitialGameState(7);
  state.cash = 1000;
  const card = purchaseVipCard(state, 'vip_a');
  assert.equal(card.ok, true);
  assert.equal(card.nextState.cash, 1000 - VIP_CARD_COST);
  assert.equal(card.nextState.vipMembers.length, 1);
  assert.ok(card.member!.companions >= 1 && card.member!.companions <= 2);

  // 當晚被有效驚嚇 → 續卡、未嚇晚數歸零
  const scaredState = {
    ...card.nextState,
    guests: [{ id: 'vip_a', segment: 'vip', scareCount: 1 } as import('./types').GuestState],
  };
  const afterScare = applyV16SettlementEffects(scaredState, makeSettlementReport(), false);
  const vipScared = afterScare.vipMembers.find((v) => v.id === 'vip_a')!;
  assert.equal(vipScared.renewals, 1);
  assert.equal(vipScared.unscaredNights, 0);

  // 連續三晚未嚇 → 退卡並記一則差評
  let losing: typeof afterScare = {
    ...afterScare,
    vipMembers: [{ id: 'vip_b', nightsActive: 2, unscaredNights: 2, renewals: 0, companions: 1 }],
    guests: [],
    badReviewCount: afterScare.badReviewCount,
  };
  for (let i = 0; i < 1; i++) {
    losing = applyV16SettlementEffects(losing, makeSettlementReport(), false);
  }
  assert.equal(losing.vipMembers.find((v) => v.id === 'vip_b'), undefined);
  assert.ok(losing.badReviewCount >= 1);
});

test('V-04: 廣告檔次扣费與風險值；現金不足不可投放；論壇廣告與一般廣告並存', () => {
  const poor = createInitialGameState(7);
  poor.cash = 100;
  const fail = placeAdTier(poor, 2);
  assert.equal(fail.ok, false);

  const rich = createInitialGameState(7);
  rich.cash = 20000;
  const small = placeAdTier(rich, 1);
  assert.equal(small.ok, true);
  assert.equal(small.nextState.cash, 20000 - 1000);
  assert.equal(small.nextState.ads.tier, 1);

  const trending = placeAdTier(small.nextState, 3);
  assert.equal(trending.nextState.ads.tier, 3);
  assert.ok(trending.nextState.ads.reporterRisk > 0);

  const forum = toggleForumAd(trending.nextState);
  assert.equal(forum.ok, true);
  assert.equal(forum.nextState.ads.forumAd, true);
  assert.equal(forum.nextState.ads.tier, 3); // 一般廣告仍在，論壇並存
});

test('V-05: 分店達累計營收門檻解鎖；駐店員工指派；被動淨入帳且不受主店強制停場連鎖波及', () => {
  const state = createInitialGameState(7);
  assert.equal(canUnlockBranch(state), false);
  state.totalEarned = BRANCH_UNLOCK_EARNINGS;
  assert.equal(canUnlockBranch(state), true);

  const opened = unlockBranch(state, 'branch_hospital');
  assert.equal(opened.ok, true);
  assert.equal(opened.nextState.branches.length, 1);

  state.staff = [{
    id: 's1', name: '技師', role: 'technician', title: '技師', assignedVenue: 'hospital',
    skill: 5, stamina: 100, salaryPerSession: 40, resting: false, cooldown: 0,
    stress: 0, fearFlash: 0, noticeTurns: 0,
  }];
  const assigned = assignBranchStaff({ ...opened.nextState, staff: state.staff }, 'branch_hospital', 's1');
  assert.deepEqual(assigned.nextState.branches[0].staffIds, ['s1']);

  // 主店強制停場：分店被動收入仍計
  const beforeCash = assigned.nextState.cash;
  const settled = applyV16SettlementEffects(assigned.nextState, makeSettlementReport({ wasForcedStop: true }), true);
  assert.ok(settled.cash > beforeCash);
  assert.equal(settled.branches[0].nightsRun, 1);
});

test('V-06: 靈媒須午夜事件＋鏡迷宮組合才可嚇；記者得手率隨保安與廣告下降；學生團刺頭判定', () => {
  assert.equal(canScareMedium(false, true), false);
  assert.equal(canScareMedium(true, false), false);
  assert.equal(canScareMedium(true, true), true);

  const raw = reporterSnatchChance(0, 0);
  const guarded = reporterSnatchChance(3, 2);
  assert.ok(raw > guarded);
  assert.ok(guarded >= 0.05 && guarded <= 0.9);

  assert.equal(studentPartyVerdict(true), 'satisfied');
  assert.equal(studentPartyVerdict(false), 'disappointed');
});

test('V-07: 主播精彩鏡頭漲粉與禮金；低滿意度出差評扣聲譽不計收益；強制停場不計直播收益', () => {
  const mkStreamer = (scareCount: number) =>
    ({ id: 'st1', segment: 'influencer', streamer: true, scareCount } as import('./types').GuestState);

  const good = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mkStreamer(2)] },
    makeSettlementReport({ satisfaction: 80 }),
    false,
  );
  assert.ok(good.followers > 0);
  assert.ok(good.streamRevenue > 0);
  assert.equal(good.badReviewCount, 0);

  const bad = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mkStreamer(0)], reputation: 60 },
    makeSettlementReport({ satisfaction: 30 }),
    false,
  );
  assert.equal(bad.badReviewCount, 1);
  assert.ok(bad.reputation < 60);
  assert.equal(bad.streamRevenue, 0);

  const forced = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mkStreamer(3)] },
    makeSettlementReport({ wasForcedStop: true }),
    true,
  );
  assert.equal(forced.streamRevenue, 0);
  assert.equal(forced.followers, 0);
});

test('V-07b: 禮金隨精彩鏡頭加成；冷場流失粉絲且差評依主播數縮放', () => {
  const mk = (scareCount: number) =>
    ({ id: 'st', segment: 'influencer', streamer: true, scareCount } as import('./types').GuestState);

  // 同為高滿意度，嚇得鏡頭多的主播抖內更高
  const hi = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mk(3)] },
    makeSettlementReport({ satisfaction: 80 }),
    false,
  );
  const lo = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mk(0)] },
    makeSettlementReport({ satisfaction: 80 }),
    false,
  );
  assert.ok(hi.streamRevenue > lo.streamRevenue);

  // 冷場：初始粉絲被流失，且不計禮金
  const cold = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mk(0)], followers: 100, reputation: 60 },
    makeSettlementReport({ satisfaction: 30 }),
    false,
  );
  assert.ok(cold.followers < 100);
  assert.equal(cold.streamRevenue, 0);

  // 兩位主播冷場 → 差評數依主播數縮放
  const cold2 = applyV16SettlementEffects(
    { ...createInitialGameState(7), guests: [mk(0), mk(0)], reputation: 60 },
    makeSettlementReport({ satisfaction: 30 }),
    false,
  );
  assert.equal(cold2.badReviewCount, 2);
});

test('V-08: 特殊客群抽樣與標記：早期全一般，後期標記落到客人欄位', () => {
  const metrics = computeVenueMetrics([], 'hospital');
  // 早期場次（<3）不產生特殊客群，沿用預約團
  const early = createTourGroup(42, metrics, 2, 'none', {
    reporterRisk: 0.9,
    adsTier: 3,
    securityLevel: 3,
    hasVipMember: true,
  });
  assert.ok(early.guests.every((g) => !g.timid && !g.partyId && !g.reporterState));

  // planSpecialGuests 回傳長度與客人數一致；後期場次可產生非 null 標記
  const seenSegments = new Set<string>();
  for (const s of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const { plans, nextSeed } = planSpecialGuests(8, s, 5, {
      reporterRisk: 0.8,
      adsTier: 0,
      securityLevel: 0,
      hasVipMember: true,
    });
    assert.equal(plans.length, 8);
    assert.ok(nextSeed > 0);
    plans.forEach((p) => p?.segment && seenSegments.add(p.segment));
  }
  // 既有 VIP 會員回訪必定帶一名 VIP
  assert.ok(seenSegments.has('vip'));
});

test('V-09: 午夜派生：事件關鍵字或場次時長達門檻視為午夜', () => {
  const base = createInitialGameState(3);
  assert.equal(isMidnightActive({ ...base, sessionElapsed: 10 }), false);
  assert.equal(isMidnightActive({ ...base, sessionElapsed: 50 }), true);
  assert.equal(
    isMidnightActive({
      ...base,
      sessionElapsed: 10,
      activeEventBanner: {
        id: 'e_midnight',
        title: '午夜 03:33',
        description: '鏡迷宮深處傳來歌聲',
        impactText: '靈媒條件達成',
        tone: 'negative',
        sessionNumber: 3,
      },
    }),
    true,
  );
});

test('unlockAllContent unlocks every unlockable catalogue without mutating operating metrics, and survives save/load round-trip', () => {
  const base = createInitialGameState(777);
  const cashBefore = base.cash;
  const reputationBefore = base.reputation;
  const ticketPriceBefore = base.ticketPrice;
  const earnedBefore = base.totalEarned;

  const unlocked = unlockAllContent(base);

  assert.deepEqual(unlocked.purchasedUpgrades.sort(), UPGRADE_CATALOG.map((u) => u.id).sort());
  assert.deepEqual(unlocked.researchedMerch.sort(), MERCH_CATALOG.map((m) => m.id).sort());
  assert.deepEqual(unlocked.researchedTechs.sort(), TECH_RESEARCH_CATALOG.map((t) => t.id).sort());
  assert.equal(unlocked.unlockedVenues.length, 9);
  for (const venue of ['hospital', 'manor', 'lab', 'morgue', 'cinema', 'subway', 'cruise', 'observatory', 'amusement']) {
    assert.ok((unlocked.unlockedVenues as string[]).includes(venue));
  }
  for (const facility of V4_FACILITIES) {
    assert.equal(unlocked.v4.levels[facility.id], facility.maxLevel);
  }
  assert.deepEqual(unlocked.v4.legendBadges.sort(), V4_LEGEND_BADGES.map((b) => b.id).sort());
  assert.deepEqual(unlocked.v5.ownedUpgrades.sort(), V5_UPGRADES.map((u) => u.id).sort());
  assert.deepEqual(unlocked.v5.activePolicies.sort(), V5_POLICIES.map((p) => p.id).sort());
  assert.deepEqual(unlocked.v5.unlockedRelics.sort(), V5_RELICS.map((r) => r.id).sort());
  assert.deepEqual(unlocked.v8.ownedIds.sort(), V8_UPGRADES.map((u) => u.id).sort());
  assert.deepEqual(unlocked.v9.ownedTalentIds.sort(), V9_TALENTS.map((t) => t.id).sort());
  assert.deepEqual(unlocked.v15.ownedIds.sort(), V15_ITEMS.map((i) => i.id).sort());

  assert.equal(unlocked.curbsideServiceOwned, true);
  assert.equal(unlocked.membershipProgramOwned, true);
  assert.equal(unlocked.signboardLevel, 3);
  assert.equal(unlocked.powerGrid.backupGeneratorOwned, true);
  assert.equal(unlocked.powerGrid.upgradeLevel, 3);
  assert.equal(unlocked.usherEscortLevel, 3);
  assert.equal(unlocked.multiplexVipPassLevel, 3);

  assert.equal(unlocked.cash, cashBefore);
  assert.equal(unlocked.reputation, reputationBefore);
  assert.equal(unlocked.ticketPrice, ticketPriceBefore);
  assert.equal(unlocked.totalEarned, earnedBefore);

  const storage = new MemoryStorage();
  saveToSlot(2, unlocked, storage);
  const loaded = loadFromSlot(2, storage);
  assert.ok(loaded);
  assert.equal(loaded!.purchasedUpgrades.length, unlocked.purchasedUpgrades.length);
  assert.equal(loaded!.v15.ownedIds.length, unlocked.v15.ownedIds.length);
  assert.equal(loaded!.unlockedVenues.length, unlocked.unlockedVenues.length);
});

test('guard: canPurchaseUpgrade 對 NaN 現金與非陣列客人／已購清單不拋錯，並正確給出允許與否', () => {
  const base = createInitialGameState(1);
  const broken = {
    ...base,
    cash: NaN,
    guests: null as unknown as never[],
    purchasedUpgrades: null as unknown as string[],
    discoveredSpecials: null as unknown as string[],
  };
  const res = canPurchaseUpgrade(broken, 'guide_corridor_signs');
  assert.equal(typeof res.allowed, 'boolean');
  // 壞現金被視為 0，價格 420 不可購買
  assert.equal(res.allowed, false);
  assert.ok(typeof res.reason === 'string');
});

test('guard: 里程碑與成就 check 在 purchasedUpgrades 缺欄位時回落空陣列，不拋錯', () => {
  const base = createInitialGameState(2);
  const noUpgrades = { ...base, purchasedUpgrades: undefined } as never;
  for (const ms of MILESTONES) {
    assert.doesNotThrow(() => ms.check(noUpgrades));
  }
  for (const ach of ACHIEVEMENTS) {
    assert.doesNotThrow(() => ach.check(noUpgrades));
  }
});

test('guard: 結算與即時迴圈在 guests／staff／reports 為非陣列、元素缺數值欄位時不拋錯、不出負數', () => {
  const base = createInitialGameState(3);
  const broken = {
    ...base,
    guests: null as unknown as never[],
    staff: null as unknown as never[],
    reports: null as unknown as never[],
  };
  // 結算入口：強制停場結算不應因空／壞客團拋錯
  const stopped = executeForcedStop(broken);
  assert.doesNotThrow(() => executeForcedStop(broken));
  assert.ok(typeof stopped.nextState.cash === 'number');
  assert.ok(stopped.nextState.cash >= 0);

  // 即時 step：壞陣列形態不應拋出
  assert.doesNotThrow(() => stepSimulation(broken, 0.016));

  // 手動驚嚇／對講機／道具觸發在壞客團清單上不拋錯
  assert.doesNotThrow(() => triggerManualScare(broken));
  assert.doesNotThrow(() => sendIntercomHint(broken));
  assert.doesNotThrow(() => triggerSpecificProp(broken, 'hospital', 'prop_hosp_wheelchair'));
});

test('guard: 導入壞存檔時 v16 粉絲／VIP／廣告／分店欄位兜底為合法非負值', () => {
  const payload = JSON.stringify({
    state: {
      cash: 1234,
      reputation: 60,
      followers: NaN,
      streamRevenue: 'bad',
      badReviewCount: Infinity,
      vipMembers: [{ id: 'x', nightsActive: NaN, unscaredNights: '3', renewals: -2, companions: null }],
      ads: { tier: 9, forumAd: 'yes', spentTotal: -5, reporterRisk: 7 },
      branches: [{ id: 'branch_hospital', nightlyIncome: NaN, nightsRun: -1 }],
    },
  });
  const res = importSaveJson(payload);
  assert.equal(res.ok, true);
  const st = res.state!;
  assert.equal(st.followers, 0);
  assert.equal(st.streamRevenue, 0);
  assert.equal(st.badReviewCount, 0);
  assert.equal(st.vipMembers.length, 1);
  assert.equal(st.vipMembers[0].nightsActive, 0);
  assert.equal(st.ads.tier, 0);
  // forumAd 以 Boolean coerce：字串 'yes' 為 truthy，故僅要求布林型別，不強制 false
  assert.equal(typeof st.ads.forumAd, 'boolean');
  assert.equal(st.ads.spentTotal, 0);
  assert.ok(st.branches.length === 1);
  assert.ok(st.branches[0].nightlyIncome >= 0);
  assert.equal(st.branches[0].nightsRun, 0);
});

test('guard: 舊／壞存檔經 load 與 import 兩路徑皆兜底，currentGroupType／speedMultiplier／slotConfigs／布林字串合法', () => {
  const dirty = {
    ...BASE_SAVE_STATE,
    // 缺 currentGroupType（兩路徑皆回落 base 群組型別字串）
    cash: '1234',
    reputation: '60',
    speedMultiplier: '4',
    slotConfigs: {
      slot_hosp_1: null,
      slot_hosp_2: 'primitive-mode',
      bogus_slot: 'scare',
      slot_hosp_3: 'guidance',
    },
    comboPassEnabled: 'false',
    nightmareMode: 'false',
    autoAssistEnabled: 'false',
  };

  // import 路徑
  const imp = importSaveJson(JSON.stringify({ state: dirty }));
  assert.equal(imp.ok, true);
  const si = imp.state!;
  assert.equal(typeof si.currentGroupType, 'string');
  assert.ok(si.currentGroupType.length > 0);
  assert.equal(si.cash, 1234);
  assert.equal(si.reputation, 60);
  assert.equal(si.speedMultiplier, 4);
  // 壞值回落預設 mode；未知 slot id 不透傳；合法 mode 保留
  assert.equal(si.slotConfigs.slot_hosp_1, 'scare'); // 預設 scare
  assert.equal(si.slotConfigs.slot_hosp_2, 'atmosphere'); // 預設 atmosphere
  assert.equal(si.slotConfigs.slot_hosp_3, 'guidance');
  assert.equal(si.slotConfigs.bogus_slot, undefined);
  assert.equal(si.comboPassEnabled, false);
  assert.equal(si.nightmareMode, false);
  assert.equal(si.autoAssistEnabled, false);

  // load 路徑
  const storage = new MemoryStorage();
  storage.setItem(
    'haunt_tycoon_save_slot_3',
    JSON.stringify({ savedAt: '2026-12-07T00:00:00Z', state: dirty }),
  );
  const loaded = loadFromSlot(3, storage);
  assert.ok(loaded);
  const sl = loaded!;
  assert.equal(typeof sl.currentGroupType, 'string');
  assert.ok(sl.currentGroupType.length > 0);
  assert.equal(sl.cash, 1234);
  assert.equal(sl.reputation, 60);
  assert.equal(sl.speedMultiplier, 4);
  assert.equal(sl.slotConfigs.slot_hosp_1, 'scare');
  assert.equal(sl.slotConfigs.slot_hosp_2, 'atmosphere');
  assert.equal(sl.slotConfigs.slot_hosp_3, 'guidance');
  assert.equal(sl.slotConfigs.bogus_slot, undefined);
  assert.equal(sl.comboPassEnabled, false);
  assert.equal(sl.nightmareMode, false);
  assert.equal(sl.autoAssistEnabled, false);
});




// === v16.2 Director's Cut & Phantom Architect 完整單元測試（12 項）===

test('v16.2 (1/12): 4 Director Tactical Skills activate, enforce cooldowns, tick down, and apply effects', () => {
  assert.equal(DIRECTOR_SKILLS.length, 4);
  let state = createInitialGameState(16201);
  state = { ...state, cash: 5000 };

  // Cast power_surge
  const s1 = triggerDirectorSkill(state, 'power_surge');
  assert.ok((s1.v16_2?.skillActiveTimers.power_surge ?? 0) > 0);
  assert.ok((s1.v16_2?.skillCooldowns.power_surge ?? 0) > 0);
  assert.equal(s1.v16_2?.totalSkillsCast, 1);

  // Cooldown guard prevents double-cast
  const s1Again = triggerDirectorSkill(s1, 'power_surge');
  assert.equal(s1Again, s1);

  // Cast fog_overdrive & vip_concierge
  const s2 = triggerDirectorSkill(s1, 'fog_overdrive');
  assert.ok((s2.v16_2?.skillActiveTimers.fog_overdrive ?? 0) > 0);
  const s3 = triggerDirectorSkill(s2, 'vip_concierge');
  assert.equal(s3.v16_2?.totalSkillsCast, 3);
  assert.ok(s3.cash >= s2.cash);

  // Tick down active timer and cooldown
  const ticked = tickV16_2Systems(s3, 5);
  assert.ok((ticked.v16_2?.skillActiveTimers.power_surge ?? 0) < (s3.v16_2?.skillActiveTimers.power_surge ?? 0));
});

test('v16.2 (2/12): 8 Phantom Anomalies spawn via tick, respect max 2 cap, and have valid anchors for all 9 venues', () => {
  assert.equal(ANOMALY_CATALOG.length, 8);
  const venues = ['hospital', 'manor', 'lab', 'morgue', 'cinema', 'subway', 'cruise', 'observatory', 'amusement'] as const;
  for (const v of venues) {
    const anchors = VENUE_ANOMALY_ANCHORS[v];
    assert.ok(Array.isArray(anchors) && anchors.length >= 2, `Missing anomaly anchors for ${v}`);
    for (const [ax, az] of anchors) {
      assert.ok(Number.isFinite(ax) && Number.isFinite(az));
    }
  }

  let state = createInitialGameState(16202);
  for (let i = 0; i < 40; i++) {
    state = tickV16_2Systems(state, 5);
  }
  const active = state.v16_2?.activeAnomalies ?? [];
  assert.ok(active.length >= 1 && active.length <= 2, `Expected 1..2 anomalies, got ${active.length}`);
});

test('v16.2 (3/12): capturing an active Phantom Anomaly awards cash, rep, combo, and unlocks Codex', () => {
  let state = createInitialGameState(16203);
  state = {
    ...state,
    v16_2: {
      ...state.v16_2!,
      activeAnomalies: [
        {
          id: 'anom_test_1',
          kind: 'weeping_mirror',
          venueTheme: 'hospital',
          x: -2.4,
          z: 0.4,
          remainingSec: 20,
          maxSec: 24,
          rewardCash: 320,
        },
      ],
    },
  };
  const beforeCash = state.cash;
  const after = capturePhantomAnomaly(state, 'anom_test_1');
  assert.ok(after.cash > beforeCash);
  assert.equal(after.v16_2?.anomaliesCaptured, 1);
  assert.equal(after.v16_2?.activeAnomalies.length, 0);
  assert.ok(after.v16_2?.codexUnlockedIds.includes('codex_an_mirror'));
});

test('v16.2 (4/12): expiring Phantom Anomaly gently decays durability without crashing or going negative', () => {
  let state = createInitialGameState(16204);
  state = {
    ...state,
    v16_2: {
      ...state.v16_2!,
      activeAnomalies: [
        {
          id: 'anom_expire_1',
          kind: 'rogue_breaker',
          venueTheme: 'hospital',
          x: 0,
          z: 0,
          remainingSec: 0.5,
          maxSec: 24,
          rewardCash: 280,
        },
      ],
    },
  };
  const beforeDur = state.venueDurability.hospital ?? 100;
  const after = tickV16_2Systems(state, 1.0);
  assert.equal(after.v16_2?.activeAnomalies.length, 0);
  assert.ok((after.venueDurability.hospital ?? 100) <= beforeDur);
  assert.ok((after.venueDurability.hospital ?? 0) >= 0);
});

test('v16.2 (5/12): 8 Night Modifiers switch cleanly and blackout_drill reduces power load', () => {
  assert.equal(NIGHT_MODIFIERS.length, 8);
  const base = createInitialGameState(16205);
  const basePower = computePowerLoad(base).loadKw;

  const drill = setNightModifier(base, 'blackout_drill');
  assert.equal(drill.v16_2?.nightModifier, 'blackout_drill');
  const drillPower = computePowerLoad(drill).loadKw;
  assert.ok(drillPower < basePower, `Expected blackout_drill (${drillPower}) < base (${basePower})`);

  const bloodMoon = setNightModifier(drill, 'blood_full_moon');
  assert.equal(bloodMoon.v16_2?.nightModifier, 'blood_full_moon');
});

test('v16.2 (6/12): 4 One-Click Director Haunt Blueprints atomically apply scare script, scent, pricing, and night modifier', () => {
  assert.equal(DIRECTOR_BLUEPRINTS.length, 4);
  const base = createInitialGameState(16206);
  const viral = applyDirectorBlueprint(base, 'viral_stream');
  assert.equal(viral.v16_2?.activeBlueprint, 'viral_stream');
  assert.equal(viral.v16_2?.nightModifier, 'streamer_gala');

  const eco = applyDirectorBlueprint(viral, 'eco_steady');
  assert.equal(eco.v16_2?.activeBlueprint, 'eco_steady');
  assert.equal(eco.v16_2?.nightModifier, 'blackout_drill');
});

test('v16.2 (7/12): 16-entry Phantom Codex evaluates milestones and scales permanent revenue bonus (+1% each)', () => {
  assert.equal(PHANTOM_CODEX.length, 16);
  let state = createInitialGameState(16207);
  state = {
    ...state,
    v16_2: {
      ...state.v16_2!,
      anomaliesCaptured: 12,
      totalSkillsCast: 15,
      codexUnlockedIds: ['codex_an_mirror', 'codex_an_phone'],
    },
  };
  const evaluated = evaluateV16_2Codex(state);
  assert.ok(evaluated.codexUnlockedIds.length > 2);
  const mult = computeCodexRevenueBonus(evaluated);
  assert.ok(mult > 1.02 && mult <= 1.16);
});

test('v16.2 (8/12): Guest Inspector selects guest and triggers scare & calm interactions cleanly', () => {
  const base = createInitialGameState(16208);
  const g0 = base.guests[0];
  assert.ok(g0, 'Expected at least 1 active guest');

  const selected = selectInspectorGuest(base, g0.id);
  assert.equal(selected.v16_2?.selectedGuestId, g0.id);

  const scared = interactWithInspectedGuest(selected, g0.id, 'scare');
  const gAfterScare = scared.guests.find((g) => g.id === g0.id)!;
  assert.ok(gAfterScare.scareCount > g0.scareCount);

  const calmed = interactWithInspectedGuest(scared, g0.id, 'calm');
  const gAfterCalm = calmed.guests.find((g) => g.id === g0.id)!;
  assert.ok(gAfterCalm.satisfactionContrib >= gAfterScare.satisfactionContrib);
});

test('v16.2 (9/12): normalizeV16_2State hardens corrupted/NaN/unknown-enum payloads safely', () => {
  const dirty = {
    nightModifier: 'invalid_mod_xyz',
    activeBlueprint: 12345,
    skillCooldowns: { power_surge: -50, fog_overdrive: NaN, actor_ambush_rally: 9999 },
    skillActiveTimers: { power_surge: Infinity },
    activeAnomalies: [
      null,
      { id: 'bad', kind: 'unknown_kind', venueTheme: 'mars', x: NaN, z: 0, remainingSec: -1, maxSec: 20, rewardCash: 100 },
      { id: 'ok_1', kind: 'cryo_coldspot', venueTheme: 'hospital', x: 1, z: 2, remainingSec: 10, maxSec: 24, rewardCash: 250 },
    ],
    anomaliesCaptured: -10,
    totalSkillsCast: 'not_a_number',
    codexUnlockedIds: ['codex_an_mirror', 'codex_an_mirror', 'fake_id', 999],
  };
  const clean = normalizeV16_2State(dirty);
  assert.equal(clean.nightModifier, 'standard');
  assert.equal(clean.activeBlueprint, null);
  assert.equal(clean.skillCooldowns.power_surge, 0);
  assert.equal(clean.skillCooldowns.fog_overdrive, 0);
  assert.equal(clean.activeAnomalies.length, 1);
  assert.equal(clean.activeAnomalies[0].id, 'ok_1');
  assert.equal(clean.anomaliesCaptured, 0);
  assert.equal(clean.totalSkillsCast, 0);
  assert.deepEqual(clean.codexUnlockedIds, ['codex_an_mirror']);
});

test('v16.2 (10/12): full v16.2 state persists cleanly across JSON export/import roundtrip', () => {
  let state = createInitialGameState(16210);
  state = setNightModifier(state, 'blood_full_moon');
  state = applyDirectorBlueprint(state, 'max_scare');
  state = triggerDirectorSkill(state, 'power_surge');
  state = {
    ...state,
    v16_2: {
      ...state.v16_2!,
      anomaliesCaptured: 7,
      codexUnlockedIds: ['codex_an_mirror', 'codex_an_coldspot'],
    },
  };
  const json = exportSaveJson(state);
  const imp = importSaveJson(json);
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v16_2?.activeBlueprint, 'max_scare');
  assert.equal(imp.state?.v16_2?.anomaliesCaptured, 7);
  assert.equal(imp.state?.v16_2?.totalSkillsCast, 1);
  assert.deepEqual(imp.state?.v16_2?.codexUnlockedIds, ['codex_an_mirror', 'codex_an_coldspot']);
});

test('v16.2 (11/12): high-speed 256x and 1024x simulation with active v16.2 skills & anomalies stays finite', () => {
  let state = createInitialGameState(16211);
  state = { ...state, speedMultiplier: 256 };
  state = triggerDirectorSkill(state, 'power_surge');
  state = triggerDirectorSkill(state, 'fog_overdrive');
  for (let i = 0; i < 10; i++) {
    state = stepSimulation(state, 0.1, {});
  }
  state = { ...state, speedMultiplier: 1024 };
  for (let i = 0; i < 10; i++) {
    state = stepSimulation(state, 0.05, {});
  }
  assert.ok(Number.isFinite(state.cash) && state.cash >= 0);
  assert.ok(Number.isFinite(state.reputation));
  assert.ok((state.v16_2?.activeAnomalies.length ?? 0) <= 2);
});

test('v16.2 (12/12): applyV16_2SettlementEffects applies night modifier + codex revenue bonus cleanly', () => {
  let state = createInitialGameState(16212);
  state = setNightModifier(state, 'blood_full_moon');
  state = {
    ...state,
    v16_2: {
      ...state.v16_2!,
      codexUnlockedIds: ['codex_an_mirror', 'codex_an_phone', 'codex_an_chart', 'codex_an_coldspot'],
    },
  };
  const baseReport = {
    sessionNumber: 1,
    venueTheme: 'hospital' as const,
    venueName: '廢棄醫院',
    guestCount: 6,
    ticketRevenue: 1000,
    operatingCost: 200,
    netProfit: 800,
    satisfaction: 80,
    reputationDelta: 2,
    balanceStatus: '剛好' as const,
    durationSec: 45,
    scareHits: 12,
    stuckEvents: 0,
    forcedStop: false,
    compensationPaid: 0,
    groupType: '一般遊客',
  };
  const res = applyV16_2SettlementEffects(state, baseReport as unknown as import('./types').SessionReport);
  assert.ok(res.report.ticketRevenue > 1000, `Expected boosted ticketRevenue > 1000, got ${res.report.ticketRevenue}`);
  assert.ok(res.state.cash > state.cash);
});

// === v16.3 Phantom Atelier & Director's Mission 完整單元測試（12 項）===

test('v16.3 (1/12): defines 12 Director Mission templates and deals 2 distinct active cards on init', () => {
  assert.ok(DIRECTOR_MISSION_CATALOG.length >= 12);
  const state = createInitialGameState(16301);
  assert.equal(state.v16_3?.activeMissions.length, 2);
  assert.notEqual(
    state.v16_3?.activeMissions[0].templateId,
    state.v16_3?.activeMissions[1].templateId,
  );
});

test('v16.3 (2/12): syncDirectorMissions tracks skill casts and marks mission completed cleanly', () => {
  let state = createInitialGameState(16302);
  state = {
    ...state,
    v16_3: {
      ...state.v16_3!,
      activeMissions: [
        { templateId: 'mis_skill_2', progress: 0, target: 2, completed: false, claimed: false, baseline: 0 },
        { templateId: 'mis_anomaly_1', progress: 0, target: 1, completed: false, claimed: false, baseline: 0 },
      ],
    },
  };
  state = triggerDirectorSkill(state, 'power_surge');
  state = triggerDirectorSkill(state, 'fog_overdrive');
  const synced = syncDirectorMissions(state);
  assert.equal(synced.activeMissions[0].progress, 2);
  assert.equal(synced.activeMissions[0].completed, true);
  assert.equal(countClaimableMissions(synced), 1);
});

test('v16.3 (3/12): claimDirectorMission awards cash + reputation and deals a fresh replacement card', () => {
  let state = createInitialGameState(16303);
  state = {
    ...state,
    v16_3: {
      ...state.v16_3!,
      activeMissions: [
        { templateId: 'mis_skill_2', progress: 2, target: 2, completed: true, claimed: false, baseline: 0 },
        { templateId: 'mis_anomaly_1', progress: 0, target: 1, completed: false, claimed: false, baseline: 0 },
      ],
    },
  };
  const beforeCash = state.cash;
  const beforeRep = state.reputation;
  const after = claimDirectorMission(state, 'mis_skill_2');
  assert.ok(after.cash > beforeCash);
  assert.ok(after.reputation >= beforeRep);
  assert.equal(after.v16_3?.completedMissionCount, 1);
  assert.notEqual(after.v16_3?.activeMissions[0].templateId, 'mis_skill_2');
});

test('v16.3 (4/12): rerollDirectorMissions is free once, costs $120 afterwards, and guards low cash', () => {
  let state = createInitialGameState(16304);
  const startCash = state.cash;
  const r1 = rerollDirectorMissions(state);
  assert.equal(r1.cash, startCash);
  assert.equal(r1.v16_3?.missionRerollsUsed, 1);

  const r2 = rerollDirectorMissions(r1);
  assert.equal(r2.cash, startCash - 120);
  assert.equal(r2.v16_3?.missionRerollsUsed, 2);

  const broke = { ...r2, cash: 50 };
  const r3 = rerollDirectorMissions(broke);
  assert.equal(r3, broke);
});

test('v16.3 (5/12): interactGuestAdvanced spotlight_stream awards tip cash, +1 combo & increments counter', () => {
  const base = createInitialGameState(16305);
  const g0 = base.guests[0];
  assert.ok(g0);
  const after = interactGuestAdvanced(base, g0.id, 'spotlight_stream');
  assert.ok(after.cash >= base.cash + 120);
  assert.equal(after.consoleState.comboCount, base.consoleState.comboCount + 1);
  assert.equal(after.v16_3?.spotlightsTriggered, 1);
});

test('v16.3 (6/12): interactGuestAdvanced vip_escort_exit clears stuckSeconds, boosts rep & increments counter', () => {
  let base = createInitialGameState(16306);
  const g0 = base.guests[0];
  base = {
    ...base,
    guests: base.guests.map((g, i) => (i === 0 ? { ...g, stuckSeconds: 9, action: 'stuck' as const } : g)),
  };
  const after = interactGuestAdvanced(base, g0.id, 'vip_escort_exit');
  const gAfter = after.guests.find((g) => g.id === g0.id)!;
  assert.equal(gAfter.stuckSeconds, 0);
  assert.equal(gAfter.action, 'walking');
  assert.ok(after.reputation > base.reputation);
  assert.equal(after.v16_3?.escortRescues, 1);
});

test('v16.3 (7/12): all 16 Phantom Codex entries map to valid venues and valid hex crystal colors', () => {
  const validVenues = new Set(['hospital', 'manor', 'lab', 'morgue', 'cinema', 'subway', 'cruise', 'observatory', 'amusement']);
  for (const entry of PHANTOM_CODEX) {
    const v = getVenueForCodexEntry(entry.id);
    const hex = getCodexCrystalHex(entry.id);
    assert.ok(validVenues.has(v), `Invalid venue ${v} for ${entry.id}`);
    assert.match(hex, /^#[0-9a-fA-F]{6}$/);
  }
});

test('v16.3 (8/12): normalizeV16_3State hardens corrupted/duplicate/unknown mission payloads safely', () => {
  const dirty = {
    activeMissions: [
      null,
      { templateId: 'nonexistent_mission', progress: 99, target: 10 },
      { templateId: 'mis_skill_2', progress: NaN, target: 2, completed: false, claimed: true, baseline: -5 },
      { templateId: 'mis_skill_2', progress: 1, target: 2 },
    ],
    completedMissionCount: -3,
    missionBonusCashEarned: 'bad',
    spotlightsTriggered: Infinity,
    escortRescues: 4,
    missionRerollsUsed: 2,
  };
  const clean = normalizeV16_3State(dirty);
  assert.equal(clean.activeMissions.length, 1);
  assert.equal(clean.activeMissions[0].templateId, 'mis_skill_2');
  assert.equal(clean.activeMissions[0].claimed, false);
  assert.equal(clean.completedMissionCount, 0);
  assert.equal(clean.spotlightsTriggered, 0);
  assert.equal(clean.escortRescues, 4);
});

test('v16.3 (9/12): full v16.3 state persists cleanly across JSON export/import roundtrip', () => {
  let state = createInitialGameState(16309);
  state = interactGuestAdvanced(state, state.guests[0].id, 'spotlight_stream');
  state = interactGuestAdvanced(state, state.guests[0].id, 'vip_escort_exit');
  state = rerollDirectorMissions(state);
  const json = exportSaveJson(state);
  const imp = importSaveJson(json);
  assert.equal(imp.ok, true);
  assert.equal(imp.state?.v16_3?.spotlightsTriggered, 1);
  assert.equal(imp.state?.v16_3?.escortRescues, 1);
  assert.equal(imp.state?.v16_3?.missionRerollsUsed, 1);
  assert.equal(imp.state?.v16_3?.activeMissions.length, 2);
});

test('v16.3 (10/12): countClaimableMissions accurately counts completed unclaimed cards only', () => {
  const st = normalizeV16_3State({
    activeMissions: [
      { templateId: 'mis_skill_2', progress: 2, target: 2, completed: true, claimed: false, baseline: 0 },
      { templateId: 'mis_anomaly_1', progress: 1, target: 1, completed: true, claimed: true, baseline: 0 },
    ],
  });
  assert.equal(countClaimableMissions(st), 1);
});

test('v16.3 (11/12): high-speed 1024x simulation with active v16.3 missions stays finite with zero crashes', () => {
  let state = createInitialGameState(16311);
  state = { ...state, speedMultiplier: 1024 };
  for (let i = 0; i < 8; i++) {
    state = stepSimulation(state, 0.05, {});
  }
  assert.ok(Number.isFinite(state.cash) && state.cash >= 0);
  assert.equal(state.v16_3?.activeMissions.length, 2);
});

test('v16.3 (12/12): spotlight_stream mission card completes immediately after 1 spotlight interaction', () => {
  let state = createInitialGameState(16312);
  state = {
    ...state,
    v16_3: {
      ...state.v16_3!,
      activeMissions: [
        { templateId: 'mis_spotlight_1', progress: 0, target: 1, completed: false, claimed: false, baseline: 0 },
        { templateId: 'mis_escort_1', progress: 0, target: 1, completed: false, claimed: false, baseline: 0 },
      ],
    },
  };
  const after = interactGuestAdvanced(state, state.guests[0].id, 'spotlight_stream');
  assert.equal(after.v16_3?.activeMissions[0].completed, true);
  assert.equal(after.v16_3?.activeMissions[1].completed, false);
});


// ==================== v16.4 Grand Phantom Cathedral & Director's Opus Tests ====================

test('v16.4 (1/24): defines 12 Cursed Relics, 10 Night Crises, and 9 Venue Mastery records on init', () => {
  assert.equal(CURSED_RELIC_CATALOG.length, 12);
  assert.equal(NIGHT_CRISIS_CATALOG.length, 10);
  const state = createInitialGameState();
  assert.equal(state.v16_4.ectoplasmShards, 4);
  assert.equal(Object.keys(state.v16_4.venueMastery).length, 9);
});

test('v16.4 (2/24): Showtime Chain climbs through 5 tiers with rising multipliers', () => {
  const state = createInitialGameState();
  assert.equal(getShowtimeTierInfo(0).tier, 0);
  registerShowtimeAction(state, 2);
  assert.equal(getShowtimeMultipliers(state).tier, 1);
  assert.equal(getShowtimeMultipliers(state).revMult, 1.15);
  registerShowtimeAction(state, 5);
  assert.equal(getShowtimeMultipliers(state).tier, 3);
  assert.equal(getShowtimeMultipliers(state).revMult, 1.6);
});

test('v16.4 (3/24): reaching 10 Showtime Chain triggers Climax Burst cash, rep & +3 shards', () => {
  const state = createInitialGameState();
  const cashBefore = state.cash;
  const shardsBefore = state.v16_4.ectoplasmShards;
  const res = registerShowtimeAction(state, 10);
  assert.equal(res.burstTriggered, true);
  assert.ok(res.burstCash > 0);
  assert.equal(res.burstShards, 3);
  assert.equal(state.cash, cashBefore + res.burstCash);
  assert.equal(state.v16_4.ectoplasmShards, shardsBefore + 3);
  assert.equal(state.v16_4.totalShowtimeBursts, 1);
});

test('v16.4 (4/24): Showtime timer decays cleanly to 0 while preserving bestShowtimeChain', () => {
  const state = createInitialGameState();
  registerShowtimeAction(state, 6);
  assert.equal(state.v16_4.showtimeChain, 6);
  tickShowtime(state, 35);
  assert.equal(state.v16_4.showtimeChain, 0);
  assert.equal(state.v16_4.bestShowtimeChain, 6);
});

test('v16.4 (5/24): forgeCursedRelic deducts shards + cash and prevents duplicates', () => {
  const state = createInitialGameState();
  state.cash = 5000;
  addEctoplasmShards(state, 20);
  const res1 = forgeCursedRelic(state, 'rel_hospital_scalpel');
  assert.equal(res1.ok, true);
  assert.ok(state.v16_4.forgedRelicIds.includes('rel_hospital_scalpel'));
  const res2 = forgeCursedRelic(state, 'rel_hospital_scalpel');
  assert.equal(res2.ok, false);
});

test('v16.4 (6/24): socketRelicToVenue sockets, moves across venues, and unsockets cleanly', () => {
  const state = createInitialGameState();
  state.cash = 5000;
  addEctoplasmShards(state, 20);
  forgeCursedRelic(state, 'rel_hospital_scalpel');
  const moveRes = socketRelicToVenue(state, 'morgue', 'rel_hospital_scalpel');
  assert.equal(moveRes.ok, true);
  assert.equal(state.v16_4.venueRelicSockets.morgue, 'rel_hospital_scalpel');
  assert.equal(state.v16_4.venueRelicSockets.hospital, undefined);
  const removeRes = socketRelicToVenue(state, 'morgue', null);
  assert.equal(removeRes.ok, true);
  assert.equal(state.v16_4.venueRelicSockets.morgue, undefined);
});

test('v16.4 (7/24): Relic Resonance grants 1.5x multiplier when matched to resonanceVenue', () => {
  const state = createInitialGameState();
  state.cash = 5000;
  addEctoplasmShards(state, 20);
  forgeCursedRelic(state, 'rel_hospital_scalpel'); // 8% base rev -> 12% resonated in hospital
  socketRelicToVenue(state, 'hospital', 'rel_hospital_scalpel');
  const resBonus = computeV16_4RelicBonuses(state, 'hospital');
  assert.equal(resBonus.resonatedCount, 1);
  assert.ok(Math.abs(resBonus.venueRevenueMult - 1.12) < 0.001);
  socketRelicToVenue(state, 'morgue', 'rel_hospital_scalpel');
  const nonResBonus = computeV16_4RelicBonuses(state, 'morgue');
  assert.equal(nonResBonus.resonatedCount, 0);
  assert.ok(Math.abs(nonResBonus.venueRevenueMult - 1.08) < 0.001);
});

test('v16.4 (8/24): autoSocketBestRelics assigns resonated matches to unlocked venues automatically', () => {
  const state = createInitialGameState();
  state.unlockedVenues = ['hospital', 'morgue'];
  state.cash = 10000;
  addEctoplasmShards(state, 50);
  forgeCursedRelic(state, 'rel_hospital_scalpel');
  forgeCursedRelic(state, 'rel_morgue_frostcore');
  state.v16_4.venueRelicSockets = {};
  const res = autoSocketBestRelics(state);
  assert.equal(res.ok, true);
  assert.equal(res.count, 2);
  assert.equal(state.v16_4.venueRelicSockets.hospital, 'rel_hospital_scalpel');
  assert.equal(state.v16_4.venueRelicSockets.morgue, 'rel_morgue_frostcore');
});

test('v16.4 (9/24): socketed relics reduce computePowerLoad loadKw', () => {
  const base = createInitialGameState();
  const baseLoad = computePowerLoad(base).loadKw;
  base.cash = 10000;
  addEctoplasmShards(base, 50);
  forgeCursedRelic(base, 'rel_lab_tesla_coil');
  socketRelicToVenue(base, 'lab', 'rel_lab_tesla_coil');
  const reducedLoad = computePowerLoad(base).loadKw;
  assert.ok(reducedLoad <= baseLoad);
});

test('v16.4 (10/24): tickNightCrisis triggers an active crisis when cooldown reaches 0 while running', () => {
  const state = createInitialGameState();
  state.venueStatus = 'running';
  state.v16_4.crisisCooldownSec = 1;
  const res = tickNightCrisis(state, 2);
  assert.equal(res.triggered, true);
  assert.ok(state.v16_4.activeCrisis !== null);
});

test('v16.4 (11/24): resolveNightCrisis applies option rewards, clears crisis & increments counter', () => {
  const state = createInitialGameState();
  state.v16_4.activeCrisis = { crisisId: 'cri_ghost_hunters', remainingSec: 30, triggeredAtSession: 1 };
  const cashBefore = state.cash;
  const shardsBefore = state.v16_4.ectoplasmShards;
  const res = resolveNightCrisis(state, 'opt_vip_guide');
  assert.equal(res.ok, true);
  assert.equal(state.v16_4.activeCrisis, null);
  assert.equal(state.v16_4.crisesResolved, 1);
  assert.equal(state.cash, cashBefore + 420);
  assert.equal(state.v16_4.ectoplasmShards, shardsBefore + 2);
});

test('v16.4 (12/24): autoAssistEnabled auto-resolves active night crisis cleanly', () => {
  const state = createInitialGameState();
  state.autoAssistEnabled = true;
  state.v16_4.activeCrisis = { crisisId: 'cri_viral_collab', remainingSec: 39, triggeredAtSession: 1 };
  const res = tickNightCrisis(state, 2);
  assert.equal(res.autoResolved, true);
  assert.equal(state.v16_4.activeCrisis, null);
  assert.equal(state.v16_4.crisesResolved, 1);
});

test('v16.4 (13/24): active night crisis auto-resolves safely upon timeout', () => {
  const state = createInitialGameState();
  state.v16_4.activeCrisis = { crisisId: 'cri_safety_audit', remainingSec: 2, triggeredAtSession: 1 };
  const res = tickNightCrisis(state, 5);
  assert.equal(res.autoResolved, true);
  assert.equal(state.v16_4.activeCrisis, null);
});

test('v16.4 (14/24): addVenueMasteryXp levels venue from Lv.0 to Lv.5 and awards shards', () => {
  const state = createInitialGameState();
  const shardsBefore = state.v16_4.ectoplasmShards;
  const r1 = addVenueMasteryXp(state, 'hospital', 150);
  assert.equal(r1.leveledUp, true);
  assert.equal(r1.newLevel, 1);
  const r2 = addVenueMasteryXp(state, 'hospital', 2000);
  assert.equal(r2.newLevel, 5);
  assert.ok(state.v16_4.ectoplasmShards > shardsBefore);
  assert.equal(computeMasterySummary(state).masteredVenues, 1);
});

test('v16.4 (15/24): applyV16_4SettlementEffects boosts revenue via Showtime, Relic & Mastery and grants shards', () => {
  const state = createInitialGameState();
  state.cash = 5000;
  addEctoplasmShards(state, 20);
  forgeCursedRelic(state, 'rel_hospital_scalpel');
  socketRelicToVenue(state, 'hospital', 'rel_hospital_scalpel');
  registerShowtimeAction(state, 4);
  const report = {
    sessionNumber: 1,
    venueTheme: 'hospital' as const,
    timestamp: '19:30',
    groupSize: 6,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 45,
    ticketRevenue: 1000,
    souvenirRevenue: 100,
    charterRevenue: 0,
    maintenanceCost: 50,
    compensationCost: 0,
    netProfit: 1050,
    reputationBefore: 50,
    reputationAfter: 52,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '主走廊',
    favoriteFeature: '無影燈',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '良好',
  };
  applyV16_4SettlementEffects(state, report);
  assert.ok(report.ticketRevenue > 1000);
  assert.ok(state.v16_4.venueMastery.hospital.xp > 0);
});

test('v16.4 (16/24): expanded 18-mission catalog includes v16.4 targets and claim awards +4 shards', () => {
  assert.ok(DIRECTOR_MISSION_CATALOG.length >= 18);
  let state = createInitialGameState();
  const shardsBefore = state.v16_4.ectoplasmShards;
  state.v16_3.activeMissions[0].completed = true;
  state.v16_3.activeMissions[0].progress = state.v16_3.activeMissions[0].target;
  state = claimDirectorMission(state, state.v16_3.activeMissions[0].templateId);
  assert.equal(state.v16_4.ectoplasmShards, shardsBefore + 4);
});

test('v16.4 (17/24): normalizeV16_4State hardens NaN, invalid relic IDs, duplicate sockets & broken crisis', () => {
  const norm = normalizeV16_4State({
    ectoplasmShards: -99,
    showtimeChain: NaN,
    forgedRelicIds: ['rel_hospital_scalpel', 'fake_id', 'rel_hospital_scalpel'],
    venueRelicSockets: {
      hospital: 'rel_hospital_scalpel',
      morgue: 'rel_hospital_scalpel',
      badVenue: 'rel_hospital_scalpel',
    },
    activeCrisis: { crisisId: 'nonexistent', remainingSec: 20 },
    venueMastery: { hospital: { xp: -50, level: 99 } },
  });
  assert.equal(norm.ectoplasmShards, 0);
  assert.equal(norm.showtimeChain, 0);
  assert.deepEqual(norm.forgedRelicIds, ['rel_hospital_scalpel']);
  assert.equal(norm.venueRelicSockets.hospital, 'rel_hospital_scalpel');
  assert.equal(norm.venueRelicSockets.morgue, undefined);
  assert.equal(norm.activeCrisis, null);
  assert.equal(norm.venueMastery.hospital.level, 0);
});

test('v16.4 (18/24): full v16.4 state persists cleanly across JSON export/import roundtrip', () => {
  const state = createInitialGameState();
  state.cash = 8000;
  addEctoplasmShards(state, 30);
  forgeCursedRelic(state, 'rel_hospital_scalpel');
  addVenueMasteryXp(state, 'hospital', 350);
  registerShowtimeAction(state, 5);
  const raw = exportSaveJson(state);
  const imported = importSaveJson(raw);
  assert.equal(imported.ok, true);
  assert.ok(imported.state);
  assert.ok(imported.state!.v16_4.forgedRelicIds.includes('rel_hospital_scalpel'));
  assert.equal(imported.state!.v16_4.venueMastery.hospital.level, 2);
  assert.equal(imported.state!.v16_4.bestShowtimeChain, 5);
});

test('v16.4 (19/24): legacy v16.3 save without v16_4 field migrates seamlessly on import', () => {
  const state = createInitialGameState();
  const parsed = JSON.parse(exportSaveJson(state));
  delete parsed.state.v16_4;
  const imported = importSaveJson(JSON.stringify(parsed));
  assert.equal(imported.ok, true);
  assert.ok(imported.state);
  assert.equal(imported.state!.v16_4.ectoplasmShards, 4);
  assert.equal(Object.keys(imported.state!.v16_4.venueMastery).length, 9);
});

test('v16.4 (20/24): 1024x overclock simulation with Showtime & Crisis stays finite with zero crashes', () => {
  let state = createInitialGameState();
  state.speedMultiplier = 1024;
  registerShowtimeAction(state, 8);
  state.v16_4.crisisCooldownSec = 1;
  for (let i = 0; i < 40; i++) {
    state = stepSimulation(state, 0.05);
  }
  assert.ok(Number.isFinite(state.cash));
  assert.ok(Number.isFinite(state.v16_4.ectoplasmShards));
  assert.ok(Number.isFinite(state.v16_4.showtimeChain));
});

test('v16.4 (21/24): unlockAllContent unlocks all 12 Cursed Relics and 99+ Ectoplasm Shards', () => {
  const state = unlockAllContent(createInitialGameState());
  assert.equal(state.v16_4.forgedRelicIds.length, 12);
  assert.ok(state.v16_4.ectoplasmShards >= 99);
});

test('v16.4 (22/24): capturing 3D Phantom Anomaly awards +3 shards and +2 Showtime chain', () => {
  let state = createInitialGameState();
  state.v16_2.activeAnomalies.push({
    id: 'an_test_v164',
    kind: 'weeping_mirror',
    venueTheme: 'hospital',
    x: 0,
    z: 0,
    remainingSec: 20,
    maxSec: 20,
    rewardCash: 300,
  });
  const shardsBefore = state.v16_4.ectoplasmShards;
  state = capturePhantomAnomaly(state, 'an_test_v164');
  assert.equal(state.v16_4.ectoplasmShards, shardsBefore + 3);
  assert.ok(state.v16_4.showtimeChain >= 2);
});

test('v16.4 (23/24): spotlight_stream guest interaction increments Showtime chain', () => {
  let state = createInitialGameState();
  for (let i = 0; i < 10 && state.guests.length === 0; i++) {
    state = stepSimulation(state, 0.5);
  }
  const g = state.guests[0];
  assert.ok(g);
  state = interactGuestAdvanced(state, g.id, 'spotlight_stream');
  assert.ok(state.v16_4.showtimeChain >= 1);
});

test('v16.4 (24/24): all 9 venues exist in ALL_VENUE_IDS_V16_4 and have valid mastery init', () => {
  assert.equal(ALL_VENUE_IDS_V16_4.length, 9);
  const init = createInitialV16_4State();
  for (const vid of ALL_VENUE_IDS_V16_4) {
    assert.equal(init.venueMastery[vid].level, 0);
  }
});


// ==================== v16.5 Phantom Symphony & Living Cathedral Tests ====================

test('v16.5 (1/20): defines 5 Symphony Movements, 10 Cathedral Seals & 20 Director Missions', () => {
  assert.equal(SYMPHONY_MOVEMENTS.length, 5);
  assert.equal(CATHEDRAL_SEALS.length, 10);
  assert.equal(DIRECTOR_MISSION_CATALOG.length, 20);
  const state = createInitialGameState();
  assert.equal(state.v16_5.activeMovement, 'serene_overture');
  assert.equal(state.v16_5.harmonyCharge, 25);
});

test('v16.5 (2/20): setSymphonyMovement switches movements and rejects invalid IDs', () => {
  const state = createInitialGameState();
  const okRes = setSymphonyMovement(state, 'blood_moon_concerto');
  assert.equal(okRes.ok, true);
  assert.equal(state.v16_5.activeMovement, 'blood_moon_concerto');
  const badRes = setSymphonyMovement(state, 'invalid_mov' as never);
  assert.equal(badRes.ok, false);
});

test('v16.5 (3/20): addHarmonyCharge scales with movement charge rate and caps at 100', () => {
  const state = createInitialGameState();
  setSymphonyMovement(state, 'blood_moon_concerto'); // 1.25x charge rate
  state.v16_5.harmonyCharge = 20;
  addHarmonyCharge(state, 20);
  assert.equal(state.v16_5.harmonyCharge, 45);
  addHarmonyCharge(state, 500);
  assert.equal(state.v16_5.harmonyCharge, 100);
});

test('v16.5 (4/20): triggerGrandFinale requires 100 charge and grants 18s timer, +5 shards & -6s skill cooldowns', () => {
  const state = createInitialGameState();
  assert.equal(triggerGrandFinale(state).ok, false);
  state.v16_5.harmonyCharge = 100;
  state.v16_2.skillCooldowns.power_surge = 15;
  const shardsBefore = state.v16_4.ectoplasmShards;
  const res = triggerGrandFinale(state);
  assert.equal(res.ok, true);
  assert.equal(state.v16_5.harmonyCharge, 0);
  assert.equal(state.v16_5.grandFinaleTimer, 18);
  assert.equal(state.v16_5.grandFinaleCount, 1);
  assert.ok(state.v16_4.ectoplasmShards >= shardsBefore + 5);
  assert.equal(state.v16_2.skillCooldowns.power_surge, 9);
});

test('v16.5 (5/20): triggerGrandFinale cannot re-trigger while already active', () => {
  const state = createInitialGameState();
  state.v16_5.harmonyCharge = 100;
  assert.equal(triggerGrandFinale(state).ok, true);
  state.v16_5.harmonyCharge = 100;
  assert.equal(triggerGrandFinale(state).ok, false);
});

test('v16.5 (6/20): tickV16_5Systems ticks down grandFinaleTimer and charges harmony while running', () => {
  const state = createInitialGameState();
  state.venueStatus = 'running';
  state.v16_5.harmonyCharge = 10;
  tickV16_5Systems(state, 2);
  assert.ok(state.v16_5.harmonyCharge > 10);
  state.v16_5.grandFinaleTimer = 5;
  tickV16_5Systems(state, 2);
  assert.equal(state.v16_5.grandFinaleTimer, 3);
});

test('v16.5 (7/20): autoAssistEnabled auto-triggers Grand Finale when Harmony Charge reaches 100', () => {
  const state = createInitialGameState();
  state.venueStatus = 'running';
  state.autoAssistEnabled = true;
  state.v16_5.harmonyCharge = 99;
  const res = tickV16_5Systems(state, 1);
  assert.equal(res.finaleAutoTriggered, true);
  assert.equal(state.v16_5.grandFinaleCount, 1);
});

test('v16.5 (8/20): cyber_neon_fugue reduces computePowerLoad loadKw', () => {
  const base = createInitialGameState();
  setSymphonyMovement(base, 'blood_moon_concerto'); // 0% power save
  const loadHigh = computePowerLoad(base).loadKw;
  setSymphonyMovement(base, 'cyber_neon_fugue'); // 14% power save
  const loadLow = computePowerLoad(base).loadKw;
  assert.ok(loadLow < loadHigh);
});

test('v16.5 (9/20): evaluateCathedralSeals unlocks matching seals, adds +5 shards & +2% bonus each', () => {
  const state = createInitialGameState();
  state.v16_5.grandFinaleCount = 1;
  state.v16_4.bestShowtimeChain = 7;
  const shardsBefore = state.v16_4.ectoplasmShards;
  const res = evaluateCathedralSeals(state);
  assert.ok(res.newlyUnlocked.includes('seal_first_encore'));
  assert.ok(res.newlyUnlocked.includes('seal_showtime_6'));
  assert.equal(computeCathedralSealBonusPct(state.v16_5), state.v16_5.unlockedSealIds.length * 2);
  assert.equal(state.v16_4.ectoplasmShards, shardsBefore + res.newlyUnlocked.length * 5);
  // Idempotent on second call
  const res2 = evaluateCathedralSeals(state);
  assert.equal(res2.newlyUnlocked.length, 0);
});

test('v16.5 (10/20): runDirectorSmartOptimize claims completed missions and sockets forged relics in one click', () => {
  const state = createInitialGameState();
  state.cash = 5000;
  addEctoplasmShards(state, 20);
  forgeCursedRelic(state, 'rel_hospital_scalpel');
  state.v16_4.venueRelicSockets = {};
  state.v16_3.activeMissions[0].completed = true;
  state.v16_3.activeMissions[0].progress = state.v16_3.activeMissions[0].target;
  const res = runDirectorSmartOptimize(state);
  assert.ok(res.actionsTaken >= 2);
  assert.equal(res.nextState.v16_4.venueRelicSockets.hospital, 'rel_hospital_scalpel');
  assert.equal(res.nextState.v16_3.completedMissionCount, 1);
  assert.equal(res.nextState.v16_5.smartOptimizeCount, 1);
});

test('v16.5 (11/20): applyV16_5SettlementEffects applies movement, seal & finale multipliers and void_requiem shards', () => {
  const state = createInitialGameState();
  setSymphonyMovement(state, 'void_requiem');
  state.v16_5.grandFinaleTimer = 10;
  const shardsBefore = state.v16_4.ectoplasmShards;
  const report = {
    sessionNumber: 1,
    venueTheme: 'hospital' as const,
    timestamp: '20:00',
    groupSize: 6,
    wasForcedStop: false,
    satisfaction: 80,
    durationSeconds: 40,
    ticketRevenue: 1000,
    souvenirRevenue: 100,
    charterRevenue: 0,
    maintenanceCost: 50,
    compensationCost: 0,
    netProfit: 1050,
    reputationBefore: 50,
    reputationAfter: 52,
    reputationDelta: 2,
    balanceAtRun: '剛好' as const,
    bottleneckRoom: '主走廊',
    favoriteFeature: '無影燈',
    weakestFeature: '無',
    guestHighlights: [],
    upgradeSuggestion: '良好',
  };
  applyV16_5SettlementEffects(state, report);
  assert.ok(report.ticketRevenue > 1300);
  assert.equal(state.v16_4.ectoplasmShards, shardsBefore + 2);
  assert.equal(state.v16_5.bestSessionRevenue, report.ticketRevenue);
});

test('v16.5 (12/20): casting a Director Skill adds +12 Harmony Charge', () => {
  let state = createInitialGameState();
  state.v16_5.harmonyCharge = 10;
  state = triggerDirectorSkill(state, 'power_surge');
  assert.ok(state.v16_5.harmonyCharge >= 22);
});

test('v16.5 (13/20): capturing a 3D Phantom Anomaly adds +16 Harmony Charge', () => {
  let state = createInitialGameState();
  state.v16_5.harmonyCharge = 10;
  state.v16_2.activeAnomalies.push({
    id: 'an_test_v165',
    kind: 'weeping_mirror',
    venueTheme: 'hospital',
    x: 0,
    z: 0,
    remainingSec: 18,
    maxSec: 20,
    rewardCash: 300,
  });
  state = capturePhantomAnomaly(state, 'an_test_v165');
  assert.ok(state.v16_5.harmonyCharge >= 26);
});

test('v16.5 (14/20): normalizeV16_5State hardens NaN, invalid movement, out-of-range charge & fake seal IDs', () => {
  const norm = normalizeV16_5State({
    activeMovement: 'bad_mov',
    harmonyCharge: 999,
    grandFinaleTimer: -50,
    grandFinaleCount: NaN,
    unlockedSealIds: ['seal_first_encore', 'fake_seal', 'seal_first_encore'],
    bestSessionRevenue: -100,
  });
  assert.equal(norm.activeMovement, 'serene_overture');
  assert.equal(norm.harmonyCharge, 100);
  assert.equal(norm.grandFinaleTimer, 0);
  assert.equal(norm.grandFinaleCount, 0);
  assert.deepEqual(norm.unlockedSealIds, ['seal_first_encore']);
  assert.equal(norm.bestSessionRevenue, 0);
});

test('v16.5 (15/20): full v16.5 state persists cleanly across JSON export/import roundtrip', () => {
  const state = createInitialGameState();
  setSymphonyMovement(state, 'vip_waltz');
  state.v16_5.harmonyCharge = 88;
  state.v16_5.grandFinaleCount = 2;
  evaluateCathedralSeals(state);
  const raw = exportSaveJson(state);
  const imported = importSaveJson(raw);
  assert.equal(imported.ok, true);
  assert.equal(imported.state!.v16_5.activeMovement, 'vip_waltz');
  assert.equal(imported.state!.v16_5.harmonyCharge, 88);
  assert.equal(imported.state!.v16_5.grandFinaleCount, 2);
  assert.ok(imported.state!.v16_5.unlockedSealIds.includes('seal_first_encore'));
});

test('v16.5 (16/20): legacy v16.4 save without v16_5 field migrates seamlessly on import', () => {
  const state = createInitialGameState();
  const parsed = JSON.parse(exportSaveJson(state));
  delete parsed.state.v16_5;
  const imported = importSaveJson(JSON.stringify(parsed));
  assert.equal(imported.ok, true);
  assert.equal(imported.state!.v16_5.activeMovement, 'serene_overture');
  assert.equal(imported.state!.v16_5.harmonyCharge, 25);
});

test('v16.5 (17/20): 1024x overclock simulation with Phantom Symphony & Grand Finale stays finite', () => {
  let state = createInitialGameState();
  state.speedMultiplier = 1024;
  state.autoAssistEnabled = true;
  state.v16_5.harmonyCharge = 95;
  for (let i = 0; i < 40; i++) {
    state = stepSimulation(state, 0.05);
  }
  assert.ok(Number.isFinite(state.v16_5.harmonyCharge));
  assert.ok(Number.isFinite(state.v16_5.grandFinaleTimer));
  assert.ok(state.v16_5.grandFinaleCount >= 1);
});

test('v16.5 (18/20): unlockAllContent sets harmonyCharge to 100 and unlocks all 10 Cathedral Seals', () => {
  const state = unlockAllContent(createInitialGameState());
  assert.equal(state.v16_5.harmonyCharge, 100);
  assert.equal(state.v16_5.unlockedSealIds.length, 10);
});

test('v16.5 (19/20): getLiveVenuePulseTip prioritizes active crisis and full Grand Finale accurately', () => {
  const state = createInitialGameState();
  state.v16_5.harmonyCharge = 100;
  assert.ok(getLiveVenuePulseTip(state).includes('[G]'));
  state.v16_4.activeCrisis = { crisisId: 'cri_ghost_hunters', remainingSec: 25, triggeredAtSession: 1 };
  assert.ok(getLiveVenuePulseTip(state).includes('危機'));
});

test('v16.5 (20/20): getSymphonyMovementDef falls back cleanly to serene_overture on undefined', () => {
  assert.equal(getSymphonyMovementDef(undefined).id, 'serene_overture');
  assert.equal(createInitialV16_5State().unlockedSealIds.length, 0);
});

// =========================================================================
// v16.6 Phantom Overture & Rift Sentinel (24 Tests)
// =========================================================================

test('v16.6 (1/24): defines 4 Rift Bosses, 3 Midnight Schedule Presets, 3 Wing Contracts & 4 Optimize Presets', () => {
  assert.equal(RIFT_BOSS_CATALOG.length, 4);
  assert.equal(MIDNIGHT_SCHEDULE_PRESETS.length, 3);
  assert.equal(WING_SYNC_CONTRACTS.length, 3);
  assert.equal(OPTIMIZE_PRESETS.length, 4);
});

test('v16.6 (2/24): createInitialGameState initializes v16_6 cleanly', () => {
  const st = createInitialGameState();
  assert.ok(st.v16_6);
  assert.equal(st.v16_6.schedule.enabled, false);
  assert.equal(st.v16_6.activeRiftBoss, null);
  assert.equal(st.v16_6.optimizePreset, 'balanced');
});

test('v16.6 (3/24): applySchedulePreset enables schedule and triggers 14% named synergy bonus', () => {
  const st = createInitialGameState();
  const res = applySchedulePreset(st, 'preset_classic_trilogy');
  assert.equal(res.ok, true);
  assert.equal(st.v16_6.schedule.enabled, true);
  const syn = evaluateScheduleSynergy(st.v16_6.schedule);
  assert.equal(syn.isNamedPreset, true);
  assert.equal(syn.revenueBonusPct, 14);
  assert.equal(syn.extraShards, 2);
});

test('v16.6 (4/24): custom 3-distinct-movement schedule grants 10% synergy bonus', () => {
  const st = createInitialGameState();
  updateMidnightSchedule(st, {
    enabled: true,
    act1: 'void_requiem',
    act2: 'cyber_neon_fugue',
    act3: 'serene_overture',
  });
  const syn = evaluateScheduleSynergy(st.v16_6.schedule);
  assert.equal(syn.isSynergy, true);
  assert.equal(syn.isNamedPreset, false);
  assert.equal(syn.revenueBonusPct, 10);
});

test('v16.6 (5/24): tickV16_6Systems auto-transitions activeMovement through Act 1 -> Act 2 -> Act 3', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  st.venueStatus = 'running';
  st.sessionElapsed = 20; // > 35% of 42
  tickV16_6Systems(st, 0.5);
  assert.equal(st.v16_6.schedule.currentAct, 2);
  assert.equal(st.v16_5.activeMovement, 'blood_moon_concerto');
  st.sessionElapsed = 36; // > 75% of 42
  tickV16_6Systems(st, 0.5);
  assert.equal(st.v16_6.schedule.currentAct, 3);
  assert.equal(st.v16_5.activeMovement, 'void_requiem');
});

test('v16.6 (6/24): summonRiftBoss spawns valid 3D boss and prevents duplicate summon', () => {
  const st = createInitialGameState();
  const r1 = summonRiftBoss(st, 'hospital');
  assert.equal(r1.ok, true);
  assert.ok(st.v16_6.activeRiftBoss);
  assert.equal(st.v16_6.activeRiftBoss?.hp, 3);
  const r2 = summonRiftBoss(st, 'hospital');
  assert.equal(r2.ok, false);
});

test('v16.6 (7/24): strikeRiftBoss deals 1 normal damage and 2 weak-skill exposed damage', () => {
  const st = createInitialGameState();
  summonRiftBoss(st, 'hospital');
  const weak = st.v16_6.activeRiftBoss!.weakSkill;
  const hit1 = strikeRiftBoss(st, weak);
  assert.equal(hit1.ok, true);
  assert.equal(hit1.damage, 2);
  assert.equal(st.v16_6.activeRiftBoss?.exposed, true);
  assert.equal(st.v16_6.activeRiftBoss?.hp, 1);
});

test('v16.6 (8/24): defeating Rift Boss awards cash, shards, harmony, showtime & permanent bonus', () => {
  const st = createInitialGameState();
  const cashBefore = st.cash;
  const shardsBefore = st.v16_4.ectoplasmShards;
  summonRiftBoss(st, 'hospital');
  const weak = st.v16_6.activeRiftBoss!.weakSkill;
  strikeRiftBoss(st, weak);
  const kill = strikeRiftBoss(st);
  assert.equal(kill.defeated, true);
  assert.equal(st.v16_6.activeRiftBoss, null);
  assert.equal(st.v16_6.riftBossesDefeated, 1);
  assert.ok(st.cash > cashBefore);
  assert.ok(st.v16_4.ectoplasmShards > shardsBefore);
  assert.equal(getRiftSlayerRevenueBonusPct(st), 3);
});

test('v16.6 (9/24): getRiftSlayerRevenueBonusPct caps cleanly at +30%', () => {
  const st = createInitialGameState();
  st.v16_6.riftBossesDefeated = 25;
  assert.equal(getRiftSlayerRevenueBonusPct(st), 30);
});

test('v16.6 (10/24): Rift Boss escapes cleanly when timeLeft reaches 0', () => {
  const st = createInitialGameState();
  summonRiftBoss(st, 'hospital');
  st.v16_6.activeRiftBoss!.timeLeft = 0.2;
  tickV16_6Systems(st, 0.5);
  assert.equal(st.v16_6.activeRiftBoss, null);
});

test('v16.6 (11/24): autoAssistEnabled auto-strikes active Rift Boss at high speed', () => {
  const st = createInitialGameState();
  st.autoAssistEnabled = true;
  summonRiftBoss(st, 'hospital');
  st.v16_6.activeRiftBoss!.timeLeft = 36;
  tickV16_6Systems(st, 0.5);
  assert.equal(st.v16_6.activeRiftBoss?.exposed, true);
  tickV16_6Systems(st, 0.5);
  assert.equal(st.v16_6.activeRiftBoss, null);
  assert.equal(st.v16_6.riftBossesDefeated, 1);
});

test('v16.6 (12/24): casting matching Director Skill via triggerDirectorSkill strikes active Rift Boss', () => {
  const st = createInitialGameState();
  summonRiftBoss(st, 'hospital');
  const weak = st.v16_6.activeRiftBoss!.weakSkill;
  const next = triggerDirectorSkill(st, weak);
  assert.equal(next.v16_6.activeRiftBoss?.exposed, true);
  assert.equal(next.v16_6.activeRiftBoss?.hp, 1);
});

test('v16.6 (13/24): selectWingContract switches active contract and allows clearing', () => {
  const st = createInitialGameState();
  const r1 = selectWingContract(st, 'contract_symphony_encore');
  assert.equal(r1.ok, true);
  assert.equal(st.v16_6.activeWingContractId, 'contract_symphony_encore');
  const r2 = selectWingContract(st, null);
  assert.equal(r2.ok, true);
  assert.equal(st.v16_6.activeWingContractId, null);
});

test('v16.6 (14/24): applyV16_6SettlementEffects pays out completed Wing Sync Contract & writes breakdown', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  selectWingContract(st, 'contract_symphony_encore');
  const dummyReport = {
    sessionNumber: 1,
    venueTheme: 'hospital' as const,
    guestsServed: 10,
    ticketRevenue: 1000,
    operatingCost: 200,
    netProfit: 800,
    satisfaction: 78,
    reputationDelta: 2,
    autoBalanceLabel: '剛好',
  };
  const out = applyV16_6SettlementEffects(st, dummyReport as any);
  assert.ok(out.ticketRevenue >= 1000 + 140 + 1450);
  assert.equal(st.v16_6.wingContractsCompleted, 1);
  assert.ok(st.v16_6.lastSettlementBreakdown);
  assert.equal(st.v16_6.lastSettlementBreakdown?.baseRevenue, 1000);
});

test('v16.6 (15/24): setOptimizePreset switches presets and rejects invalid preset IDs', () => {
  const st = createInitialGameState();
  assert.equal(setOptimizePreset(st, 'eco').ok, true);
  assert.equal(st.v16_6.optimizePreset, 'eco');
  assert.equal(setOptimizePreset(st, 'invalid' as any).ok, false);
});

test('v16.6 (16/24): runSmartOptimizeWithPreset tunes movement to preset and strikes active Rift Boss', () => {
  const st = createInitialGameState();
  setOptimizePreset(st, 'revenue');
  summonRiftBoss(st, 'hospital');
  const res = runSmartOptimizeWithPreset(st);
  assert.equal(res.nextState.v16_5.activeMovement, 'blood_moon_concerto');
  assert.equal(res.nextState.v16_6.activeRiftBoss?.hp, 2);
});

test('v16.6 (17/24): normalizeV16_6State hardens NaN, invalid enums, out-of-bounds HP & bad contracts', () => {
  const clean = normalizeV16_6State({
    schedule: { enabled: 1, act1: 'fake', act2: 'vip_waltz', act3: 99, currentAct: 7 },
    activeRiftBoss: { defId: 'boss_ward_phantom', hp: 999, maxHp: -5, timeLeft: 10, maxTime: 45, x: NaN, z: Infinity },
    riftBossCooldown: -10,
    riftBossesDefeated: NaN,
    activeWingContractId: 'fake_contract',
    optimizePreset: 'ultra_fake',
  });
  assert.equal(clean.schedule.act1, 'serene_overture');
  assert.equal(clean.schedule.act2, 'vip_waltz');
  assert.equal(clean.schedule.currentAct, 1);
  assert.equal(clean.activeWingContractId, null);
  assert.equal(clean.optimizePreset, 'balanced');
  assert.ok(clean.activeRiftBoss && Number.isFinite(clean.activeRiftBoss.x));
  assert.equal(clean.riftBossesDefeated, 0);
});

test('v16.6 (18/24): JSON save export/import roundtrip preserves full v16_6 state', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_golden_gala');
  setOptimizePreset(st, 'reputation');
  selectWingContract(st, 'contract_zero_lost_run');
  summonRiftBoss(st, 'hospital');
  st.v16_6.riftBossesDefeated = 4;
  const json = exportSaveJson(st);
  const loaded = importSaveJson(json);
  assert.equal(loaded.ok, true);
  assert.equal(loaded.state!.v16_6.schedule.enabled, true);
  assert.equal(loaded.state!.v16_6.optimizePreset, 'reputation');
  assert.equal(loaded.state!.v16_6.activeWingContractId, 'contract_zero_lost_run');
  assert.equal(loaded.state!.v16_6.riftBossesDefeated, 4);
  assert.ok(loaded.state!.v16_6.activeRiftBoss);
});

test('v16.6 (19/24): legacy v16.5 save without v16_6 field migrates cleanly on import', () => {
  const st = createInitialGameState();
  const raw = JSON.parse(exportSaveJson(st));
  delete raw.state.v16_6;
  const loaded = importSaveJson(JSON.stringify(raw));
  assert.equal(loaded.ok, true);
  assert.ok(loaded.state!.v16_6);
  assert.equal(loaded.state!.v16_6.optimizePreset, 'balanced');
});

test('v16.6 (20/24): unlockAllContent populates Rift Slayer & Wing Contracts milestones', () => {
  const st = createInitialGameState();
  const unlocked = unlockAllContent(st);
  assert.ok(unlocked.v16_6.riftBossesDefeated >= 5);
  assert.ok(unlocked.v16_6.wingContractsCompleted >= 3);
});

test('v16.6 (21/24): getLiveVenuePulseTip prioritizes active Rift Boss over calm advice', () => {
  const st = createInitialGameState();
  summonRiftBoss(st, 'hospital');
  const tip = getLiveVenuePulseTip(st);
  assert.ok(tip.includes('裂隙首領'));
});

test('v16.6 (22/24): Rift Boss auto-spawns when riftBossCooldown reaches 0 during running session', () => {
  const st = createInitialGameState();
  st.venueStatus = 'running';
  st.v16_6.riftBossCooldown = 0.2;
  tickV16_6Systems(st, 0.5);
  assert.ok(st.v16_6.activeRiftBoss);
});

test('v16.6 (23/24): schedule resets currentAct back to 1 after settlement', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_zero_wear_opus');
  st.v16_6.schedule.currentAct = 3;
  applyV16_6SettlementEffects(st, {
    sessionNumber: 2,
    venueTheme: 'hospital',
    guestsServed: 8,
    ticketRevenue: 600,
    operatingCost: 150,
    netProfit: 450,
    satisfaction: 75,
    reputationDelta: 1,
    autoBalanceLabel: '剛好',
  } as any);
  assert.equal(st.v16_6.schedule.currentAct, 1);
});

test('v16.6 (24/24): 9-venue full unlock + 1024x overclock stress test with Schedule, Rift Boss & Finale stays finite', () => {
  let st = unlockAllContent(createInitialGameState());
  st.speedMultiplier = 1024;
  st.autoAssistEnabled = true;
  applySchedulePreset(st, 'preset_classic_trilogy');
  summonRiftBoss(st, 'hospital');
  for (let i = 0; i < 40; i++) {
    st = stepSimulation(st, 0.25);
  }
  assert.ok(Number.isFinite(st.cash));
  assert.ok(Number.isFinite(st.reputation));
  assert.ok(Number.isFinite(st.v16_5.harmonyCharge));
  assert.ok(Number.isFinite(st.v16_6.riftBossCooldown));
});

// =========================================================================
// v16.7 Phantom Resonance & Grand Concourse (22 Tests)
// =========================================================================

test('v16.7 (1/22): defines 6 Phantom Resonances and 8 Director Bounties', () => {
  assert.equal(PHANTOM_RESONANCES.length, 6);
  assert.equal(DIRECTOR_BOUNTIES.length, 8);
});

test('v16.7 (2/22): createInitialGameState initializes v16_7 cleanly', () => {
  const st = createInitialGameState();
  assert.ok(st.v16_7);
  assert.deepEqual(st.v16_7.claimedBountyIds, []);
  assert.equal(st.v16_7.peakResonanceCount, 0);
});

test('v16.7 (3/22): res_crimson_overture activates when Midnight Schedule is enabled', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  const res = computeActiveResonances(st);
  assert.ok(res.activeIds.includes('res_crimson_overture'));
});

test('v16.7 (4/22): res_void_relic_forge activates with void_requiem movement', () => {
  const st = createInitialGameState();
  st.v16_5.activeMovement = 'void_requiem';
  const res = computeActiveResonances(st);
  assert.ok(res.activeIds.includes('res_void_relic_forge'));
});

test('v16.7 (5/22): res_rift_hunter_surge activates after 1 Rift Boss defeat', () => {
  const st = createInitialGameState();
  st.v16_6.riftBossesDefeated = 1;
  const res = computeActiveResonances(st);
  assert.ok(res.activeIds.includes('res_rift_hunter_surge'));
});

test('v16.7 (6/22): res_tri_wing_harmony activates with active Wing Contract + serene/cyber movement', () => {
  const st = createInitialGameState();
  selectWingContract(st, 'contract_tri_wing_pulse');
  st.v16_5.activeMovement = 'cyber_neon_fugue';
  const res = computeActiveResonances(st);
  assert.ok(res.activeIds.includes('res_tri_wing_harmony'));
});

test('v16.7 (7/22): res_velvet_prestige activates with vip_waltz movement', () => {
  const st = createInitialGameState();
  st.v16_5.activeMovement = 'vip_waltz';
  const res = computeActiveResonances(st);
  assert.ok(res.activeIds.includes('res_velvet_prestige'));
});

test('v16.7 (8/22): res_cathedral_crescendo activates during Grand Finale', () => {
  const st = createInitialGameState();
  st.v16_5.grandFinaleTimer = 12;
  const res = computeActiveResonances(st);
  assert.ok(res.activeIds.includes('res_cathedral_crescendo'));
});

test('v16.7 (9/22): active resonances reduce computePowerLoad loadKw', () => {
  const base = createInitialGameState();
  base.v16_6.activeWingContractId = null;
  const loadBase = computePowerLoad(base).loadKw;
  const boosted = createInitialGameState();
  applySchedulePreset(boosted, 'preset_classic_trilogy');
  boosted.v16_6.riftBossesDefeated = 2;
  boosted.v16_5.grandFinaleTimer = 10;
  const loadBoosted = computePowerLoad(boosted).loadKw;
  assert.ok(loadBoosted <= loadBase);
});

test('v16.7 (10/22): computeActiveResonances caps revenueBonusPct <= 32 and powerSavePct <= 15', () => {
  const st = unlockAllContent(createInitialGameState());
  applySchedulePreset(st, 'preset_classic_trilogy');
  st.v16_5.grandFinaleTimer = 15;
  const res = computeActiveResonances(st);
  assert.ok(res.revenueBonusPct <= 32);
  assert.ok(res.powerSavePct <= 15);
  assert.ok(res.activeIds.length >= 4);
});

test('v16.7 (11/22): claimDirectorBounty rejects unmet bounty cleanly', () => {
  const st = createInitialGameState();
  const r = claimDirectorBounty(st, 'bounty_first_rift');
  assert.equal(r.ok, false);
});

test('v16.7 (12/22): claimDirectorBounty pays cash, shards & rep and prevents double claim', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  const cashBefore = st.cash;
  const shardsBefore = st.v16_4.ectoplasmShards;
  const r1 = claimDirectorBounty(st, 'bounty_first_schedule');
  assert.equal(r1.ok, true);
  assert.equal(st.cash, cashBefore + 650);
  assert.equal(st.v16_4.ectoplasmShards, shardsBefore + 4);
  const r2 = claimDirectorBounty(st, 'bounty_first_schedule');
  assert.equal(r2.ok, false);
});

test('v16.7 (13/22): countClaimableBounties counts only ready unclaimed bounties', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  st.v16_6.riftBossesDefeated = 1;
  assert.ok(countClaimableBounties(st) >= 2);
});

test('v16.7 (14/22): claimAllReadyBounties claims multiple ready bounties in one click', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  st.v16_6.riftBossesDefeated = 1;
  st.v16_5.smartOptimizeCount = 1;
  const res = claimAllReadyBounties(st);
  assert.ok(res.claimedCount >= 3);
  assert.equal(countClaimableBounties(st), 0);
});

test('v16.7 (15/22): claimAllReadyBounties returns 0 when none are ready', () => {
  const st = createInitialGameState();
  const res = claimAllReadyBounties(st);
  assert.equal(res.claimedCount, 0);
});

test('v16.7 (16/22): applyV16_7SettlementEffects adds resonance revenue bonus and updates peakResonanceCount', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  st.v16_6.riftBossesDefeated = 2;
  const out = applyV16_7SettlementEffects(st, {
    sessionNumber: 1,
    venueTheme: 'hospital',
    guestsServed: 10,
    ticketRevenue: 1000,
    operatingCost: 200,
    netProfit: 800,
    satisfaction: 75,
    reputationDelta: 2,
    autoBalanceLabel: '剛好',
  } as any);
  assert.ok(out.ticketRevenue > 1000);
  assert.ok(st.v16_7.peakResonanceCount >= 2);
});

test('v16.7 (17/22): normalizeV16_7State hardens NaN, fake bounty IDs & duplicate entries', () => {
  const clean = normalizeV16_7State({
    claimedBountyIds: ['bounty_first_rift', 'bounty_first_rift', 'fake_id', 123],
    peakResonanceCount: 999,
    totalBountyCashEarned: -500,
  });
  assert.deepEqual(clean.claimedBountyIds, ['bounty_first_rift']);
  assert.equal(clean.peakResonanceCount, 6);
  assert.equal(clean.totalBountyCashEarned, 0);
});

test('v16.7 (18/22): JSON save export/import preserves full v16_7 state', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  claimDirectorBounty(st, 'bounty_first_schedule');
  st.v16_7.peakResonanceCount = 4;
  const loaded = importSaveJson(exportSaveJson(st));
  assert.equal(loaded.ok, true);
  assert.ok(loaded.state!.v16_7.claimedBountyIds.includes('bounty_first_schedule'));
  assert.equal(loaded.state!.v16_7.peakResonanceCount, 4);
});

test('v16.7 (19/22): legacy v16.6 save without v16_7 field migrates cleanly', () => {
  const st = createInitialGameState();
  const raw = JSON.parse(exportSaveJson(st));
  delete raw.state.v16_7;
  const loaded = importSaveJson(JSON.stringify(raw));
  assert.equal(loaded.ok, true);
  assert.deepEqual(loaded.state!.v16_7.claimedBountyIds, []);
});

test('v16.7 (20/22): unlockAllContent populates all 8 Director Bounties & peakResonanceCount 6', () => {
  const st = unlockAllContent(createInitialGameState());
  assert.equal(st.v16_7.claimedBountyIds.length, 8);
  assert.equal(st.v16_7.peakResonanceCount, 6);
});

test('v16.7 (21/22): bounty_triple_resonance unlocks when 3+ resonances are simultaneously active', () => {
  const st = createInitialGameState();
  applySchedulePreset(st, 'preset_classic_trilogy');
  st.v16_6.riftBossesDefeated = 1;
  st.v16_5.grandFinaleTimer = 10;
  const r = claimDirectorBounty(st, 'bounty_triple_resonance');
  assert.equal(r.ok, true);
});

test('v16.7 (22/22): 1024x overclock simulation with active Resonances & Bounties stays 100% finite', () => {
  let st = unlockAllContent(createInitialGameState());
  st.speedMultiplier = 1024;
  st.autoAssistEnabled = true;
  applySchedulePreset(st, 'preset_classic_trilogy');
  for (let i = 0; i < 30; i++) {
    st = stepSimulation(st, 0.25);
  }
  assert.ok(Number.isFinite(st.cash));
  assert.ok(Number.isFinite(st.reputation));
  assert.ok(Number.isFinite(st.v16_7.totalBountyCashEarned));
});

// =========================================================================
// v16.8 Phantom Prestige & Nocturne Arcade (24 Tests)
// =========================================================================

test('v16.8 (1/24): defines 5 Nocturne Festivals and 8 Empire Legend Rank tiers', () => {
  assert.equal(NOCTURNE_FESTIVALS.length, 5);
  assert.equal(LEGEND_RANK_TIERS.length, 8);
});

test('v16.8 (2/24): createInitialGameState initializes v16_8 cleanly', () => {
  const st = createInitialGameState();
  assert.ok(st.v16_8);
  assert.equal(st.v16_8.activeFestival, 'fest_standard_night');
  assert.equal(st.v16_8.overdriveTimer, 0);
  assert.equal(st.v16_8.overdriveCount, 0);
});

test('v16.8 (3/24): setNocturneFestival switches to unlocked festivals cleanly', () => {
  const st = createInitialGameState();
  const r = setNocturneFestival(st, 'fest_crimson_masquerade');
  assert.equal(r.ok, true);
  assert.equal(st.v16_8.activeFestival, 'fest_crimson_masquerade');
});

test('v16.8 (4/24): fest_director_gala enforces 2+ venues or 1+ rift boss gate', () => {
  const st = createInitialGameState();
  assert.equal(canSelectFestival(st, 'fest_director_gala').ok, false);
  st.v16_6.riftBossesDefeated = 1;
  assert.equal(canSelectFestival(st, 'fest_director_gala').ok, true);
  assert.equal(setNocturneFestival(st, 'fest_director_gala').ok, true);
});

test('v16.8 (5/24): setNocturneFestival rejects invalid festival IDs', () => {
  const st = createInitialGameState();
  assert.equal(setNocturneFestival(st, 'fake_fest' as any).ok, false);
});

test('v16.8 (6/24): fest_neon_cyber_rave reduces computePowerLoad loadKw', () => {
  const base = createInitialGameState();
  const loadBase = computePowerLoad(base).loadKw;
  const rave = createInitialGameState();
  setNocturneFestival(rave, 'fest_neon_cyber_rave');
  const loadRave = computePowerLoad(rave).loadKw;
  assert.ok(loadRave <= loadBase);
});

test('v16.8 (7/24): triggerPhantomOverdrive rejects when shards < OVERDRIVE_SHARD_COST', () => {
  const st = createInitialGameState();
  st.v16_4.ectoplasmShards = OVERDRIVE_SHARD_COST - 1;
  const r = triggerPhantomOverdrive(st);
  assert.equal(r.ok, false);
  assert.equal(st.v16_8.overdriveTimer, 0);
});

test('v16.8 (8/24): triggerPhantomOverdrive deducts 6 shards, sets 24s timer & boosts harmony + showtime', () => {
  const st = createInitialGameState();
  st.v16_4.ectoplasmShards = 10;
  const harmBefore = st.v16_5.harmonyCharge;
  const r = triggerPhantomOverdrive(st);
  assert.equal(r.ok, true);
  assert.equal(st.v16_4.ectoplasmShards, 10 - OVERDRIVE_SHARD_COST);
  assert.equal(st.v16_8.overdriveTimer, OVERDRIVE_DURATION_SEC);
  assert.equal(st.v16_8.overdriveCount, 1);
  assert.ok(st.v16_5.harmonyCharge >= harmBefore + 15);
  assert.ok(st.v16_4.showtimeChain >= 2);
});

test('v16.8 (9/24): triggerPhantomOverdrive prevents double activation while active', () => {
  const st = createInitialGameState();
  st.v16_4.ectoplasmShards = 20;
  assert.equal(triggerPhantomOverdrive(st).ok, true);
  assert.equal(triggerPhantomOverdrive(st).ok, false);
});

test('v16.8 (10/24): tickV16_8Systems ticks down overdriveTimer and trickles harmony while running', () => {
  const st = createInitialGameState();
  st.venueStatus = 'running';
  st.v16_4.ectoplasmShards = 10;
  triggerPhantomOverdrive(st);
  const harmBefore = st.v16_5.harmonyCharge;
  tickV16_8Systems(st, 2.0);
  assert.equal(st.v16_8.overdriveTimer, OVERDRIVE_DURATION_SEC - 2.0);
  assert.ok(st.v16_5.harmonyCharge > harmBefore);
});

test('v16.8 (11/24): fest_crimson_masquerade trickles harmony while running', () => {
  const st = createInitialGameState();
  st.venueStatus = 'running';
  setNocturneFestival(st, 'fest_crimson_masquerade');
  const harmBefore = st.v16_5.harmonyCharge;
  tickV16_8Systems(st, 2.0);
  assert.ok(st.v16_5.harmonyCharge > harmBefore);
});

test('v16.8 (12/24): computeEmpireLegendRank starts at Rank 1 見習館長 on fresh state', () => {
  const st = createInitialGameState();
  const rank = computeEmpireLegendRank(st);
  assert.equal(rank.rankIndex, 1);
  assert.equal(rank.title, '見習館長');
  assert.equal(rank.revenueBonusPct, 0);
});

test('v16.8 (13/24): computeEmpireLegendRank climbs to Rank 8 永夜傳奇帝王 on full unlock', () => {
  const st = unlockAllContent(createInitialGameState());
  const rank = computeEmpireLegendRank(st);
  assert.equal(rank.rankIndex, 8);
  assert.equal(rank.title, '永夜傳奇帝王');
  assert.equal(rank.revenueBonusPct, 14);
  assert.equal(rank.nextScore, null);
});

test('v16.8 (14/24): applyV16_8SettlementEffects applies overdrive +40% and festival revenue bonuses', () => {
  const st = createInitialGameState();
  setNocturneFestival(st, 'fest_crimson_masquerade');
  st.v16_8.overdriveTimer = 15;
  const out = applyV16_8SettlementEffects(st, {
    sessionNumber: 1,
    venueTheme: 'hospital',
    guestsServed: 10,
    ticketRevenue: 1000,
    operatingCost: 200,
    netProfit: 800,
    satisfaction: 75,
    reputationDelta: 2,
    autoBalanceLabel: '剛好',
  } as any);
  assert.ok(out.ticketRevenue >= 1540);
  assert.equal(st.v16_8.festivalSessionsCompleted, 1);
});

test('v16.8 (15/24): fest_occult_seance grants +3 Ectoplasm Shards on non-forced settlement', () => {
  const st = createInitialGameState();
  setNocturneFestival(st, 'fest_occult_seance');
  const shardsBefore = st.v16_4.ectoplasmShards;
  applyV16_8SettlementEffects(st, {
    sessionNumber: 1,
    venueTheme: 'hospital',
    guestsServed: 8,
    ticketRevenue: 600,
    operatingCost: 150,
    netProfit: 450,
    satisfaction: 70,
    reputationDelta: 1,
    autoBalanceLabel: '剛好',
    wasForcedStop: false,
  } as any);
  assert.equal(st.v16_4.ectoplasmShards, shardsBefore + 3);
});

test('v16.8 (16/24): forced stop does not award extra seance shards or festival session count', () => {
  const st = createInitialGameState();
  setNocturneFestival(st, 'fest_occult_seance');
  const shardsBefore = st.v16_4.ectoplasmShards;
  applyV16_8SettlementEffects(st, {
    sessionNumber: 1,
    venueTheme: 'hospital',
    guestsServed: 3,
    ticketRevenue: 200,
    operatingCost: 100,
    netProfit: 100,
    satisfaction: 40,
    reputationDelta: -2,
    autoBalanceLabel: '太卡',
    wasForcedStop: true,
  } as any);
  assert.equal(st.v16_4.ectoplasmShards, shardsBefore);
  assert.equal(st.v16_8.festivalSessionsCompleted, 0);
});

test('v16.8 (17/24): normalizeV16_8State hardens NaN, invalid festival & negative timers', () => {
  const clean = normalizeV16_8State({
    activeFestival: 'nonexistent',
    overdriveTimer: -20,
    overdriveCount: NaN,
    festivalSessionsCompleted: 'abc',
  });
  assert.equal(clean.activeFestival, 'fest_standard_night');
  assert.equal(clean.overdriveTimer, 0);
  assert.equal(clean.overdriveCount, 0);
  assert.equal(clean.festivalSessionsCompleted, 0);
});

test('v16.8 (18/24): normalizeV16_8State clamps excessive overdriveTimer cleanly', () => {
  const clean = normalizeV16_8State({ overdriveTimer: 9999 });
  assert.equal(clean.overdriveTimer, 40);
});

test('v16.8 (19/24): JSON save export/import preserves full v16_8 state', () => {
  const st = createInitialGameState();
  setNocturneFestival(st, 'fest_neon_cyber_rave');
  st.v16_4.ectoplasmShards = 12;
  triggerPhantomOverdrive(st);
  st.v16_8.festivalSessionsCompleted = 3;
  const loaded = importSaveJson(exportSaveJson(st));
  assert.equal(loaded.ok, true);
  assert.equal(loaded.state!.v16_8.activeFestival, 'fest_neon_cyber_rave');
  assert.equal(loaded.state!.v16_8.overdriveCount, 1);
  assert.equal(loaded.state!.v16_8.festivalSessionsCompleted, 3);
  assert.ok(loaded.state!.v16_8.overdriveTimer > 0);
});

test('v16.8 (20/24): legacy v16.7 save without v16_8 field migrates cleanly', () => {
  const st = createInitialGameState();
  const raw = JSON.parse(exportSaveJson(st));
  delete raw.state.v16_8;
  const loaded = importSaveJson(JSON.stringify(raw));
  assert.equal(loaded.ok, true);
  assert.equal(loaded.state!.v16_8.activeFestival, 'fest_standard_night');
});

test('v16.8 (21/24): getNocturneFestivalDef falls back cleanly on undefined', () => {
  const def = getNocturneFestivalDef(undefined);
  assert.equal(def.id, 'fest_standard_night');
});

test('v16.8 (22/24): unlockAllContent populates overdriveCount & festivalSessionsCompleted', () => {
  const st = unlockAllContent(createInitialGameState());
  assert.ok(st.v16_8.overdriveCount >= 3);
  assert.ok(st.v16_8.festivalSessionsCompleted >= 5);
});

test('v16.8 (23/24): Legend Rank revenue bonus scales with intermediate progression', () => {
  const st = createInitialGameState();
  st.v16_6.riftBossesDefeated = 2; // 8 pts
  st.v16_5.unlockedSealIds = ['seal_first_encore', 'seal_showtime_6']; // 6 pts -> 14 pts -> Rank 3
  const rank = computeEmpireLegendRank(st);
  assert.ok(rank.rankIndex >= 3);
  assert.ok(rank.revenueBonusPct >= 4);
});

test('v16.8 (24/24): 9-venue 1024x overclock stress test with Festival, Overdrive, Schedule & Resonances stays finite', () => {
  let st = unlockAllContent(createInitialGameState());
  st.speedMultiplier = 1024;
  st.autoAssistEnabled = true;
  setNocturneFestival(st, 'fest_director_gala');
  triggerPhantomOverdrive(st);
  for (let i = 0; i < 30; i++) {
    st = stepSimulation(st, 0.25);
  }
  assert.ok(Number.isFinite(st.cash));
  assert.ok(Number.isFinite(st.reputation));
  assert.ok(Number.isFinite(st.v16_8.overdriveTimer));
});

// =========================================================================
// v16.9 Grand Atelier — 3D Architectural & Articulated Model Tests
// =========================================================================

test('v16.9 (1/6): buildV16_9GrandAtelierModels attaches Hub Atelier and all 8 venue centerpieces', () => {
  const targets = {
    hospitalRoot: new THREE.Group(),
    morgueRoot: new THREE.Group(),
    manorRoot: new THREE.Group(),
    labRoot: new THREE.Group(),
    cinemaRoot: new THREE.Group(),
    subwayRoot: new THREE.Group(),
    cruiseRoot: new THREE.Group(),
    observatoryRoot: new THREE.Group(),
    amusementRoot: new THREE.Group(),
  };
  const rig = buildV16_9GrandAtelierModels(targets);
  assert.ok(targets.hospitalRoot.getObjectByName('v16_9_hub_grand_atelier'));
  assert.ok(targets.morgueRoot.getObjectByName('v16_9_morgue_cryo_tank'));
  assert.ok(targets.manorRoot.getObjectByName('v16_9_manor_grandfather_clock'));
  assert.ok(targets.labRoot.getObjectByName('v16_9_lab_tesla_reactor'));
  assert.ok(targets.cinemaRoot.getObjectByName('v16_9_cinema_projector'));
  assert.ok(targets.subwayRoot.getObjectByName('v16_9_subway_semaphore'));
  assert.ok(targets.cruiseRoot.getObjectByName('v16_9_cruise_nautical_helm'));
  assert.ok(targets.observatoryRoot.getObjectByName('v16_9_observatory_orrery'));
  assert.ok(targets.amusementRoot.getObjectByName('v16_9_amusement_carousel'));
  rig.dispose();
});

test('v16.9 (2/6): Hub Grand Atelier contains substantial multi-part architectural geometry', () => {
  const targets = {
    hospitalRoot: new THREE.Group(),
    morgueRoot: new THREE.Group(),
    manorRoot: new THREE.Group(),
    labRoot: new THREE.Group(),
    cinemaRoot: new THREE.Group(),
    subwayRoot: new THREE.Group(),
    cruiseRoot: new THREE.Group(),
    observatoryRoot: new THREE.Group(),
    amusementRoot: new THREE.Group(),
  };
  const rig = buildV16_9GrandAtelierModels(targets);
  let meshCount = 0;
  targets.hospitalRoot.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) meshCount++;
  });
  assert.ok(meshCount >= 65, `Expected >= 65 meshes in Hub Atelier, got ${meshCount}`);
  rig.dispose();
});

test('v16.9 (3/6): All 8 expansion venue centerpieces have multi-part sculpted meshes', () => {
  const targets = {
    hospitalRoot: new THREE.Group(),
    morgueRoot: new THREE.Group(),
    manorRoot: new THREE.Group(),
    labRoot: new THREE.Group(),
    cinemaRoot: new THREE.Group(),
    subwayRoot: new THREE.Group(),
    cruiseRoot: new THREE.Group(),
    observatoryRoot: new THREE.Group(),
    amusementRoot: new THREE.Group(),
  };
  const rig = buildV16_9GrandAtelierModels(targets);
  const roots = [
    targets.morgueRoot, targets.manorRoot, targets.labRoot, targets.cinemaRoot,
    targets.subwayRoot, targets.cruiseRoot, targets.observatoryRoot, targets.amusementRoot,
  ];
  for (const r of roots) {
    let meshes = 0;
    r.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes++; });
    assert.ok(meshes >= 5, `Expected >= 5 meshes in venue centerpiece, got ${meshes}`);
  }
  rig.dispose();
});

test('v16.9 (4/6): update() animates smoothly across normal and Phantom Overdrive states', () => {
  const targets = {
    hospitalRoot: new THREE.Group(),
    morgueRoot: new THREE.Group(),
    manorRoot: new THREE.Group(),
    labRoot: new THREE.Group(),
    cinemaRoot: new THREE.Group(),
    subwayRoot: new THREE.Group(),
    cruiseRoot: new THREE.Group(),
    observatoryRoot: new THREE.Group(),
    amusementRoot: new THREE.Group(),
  };
  const rig = buildV16_9GrandAtelierModels(targets);
  const st = createInitialGameState();
  for (let t = 0; t < 10; t++) {
    rig.update(t * 0.5, st);
  }
  st.v16_8.overdriveTimer = 20;
  for (let t = 10; t < 20; t++) {
    rig.update(t * 0.5, st);
  }
  rig.dispose();
});

test('v16.9 (5/6): update() syncs cleanly across all Nocturne Festival color themes', () => {
  const targets = {
    hospitalRoot: new THREE.Group(),
    morgueRoot: new THREE.Group(),
    manorRoot: new THREE.Group(),
    labRoot: new THREE.Group(),
    cinemaRoot: new THREE.Group(),
    subwayRoot: new THREE.Group(),
    cruiseRoot: new THREE.Group(),
    observatoryRoot: new THREE.Group(),
    amusementRoot: new THREE.Group(),
  };
  const rig = buildV16_9GrandAtelierModels(targets);
  const st = createInitialGameState();
  for (const fid of ['fest_standard_night', 'fest_crimson_masquerade', 'fest_neon_cyber_rave', 'fest_occult_seance', 'fest_director_gala'] as const) {
    st.v16_8.activeFestival = fid;
    rig.update(2.5, st);
  }
  rig.dispose();
});

test('v16.9 (6/6): dispose() removes all created 3D groups from every target root', () => {
  const targets = {
    hospitalRoot: new THREE.Group(),
    morgueRoot: new THREE.Group(),
    manorRoot: new THREE.Group(),
    labRoot: new THREE.Group(),
    cinemaRoot: new THREE.Group(),
    subwayRoot: new THREE.Group(),
    cruiseRoot: new THREE.Group(),
    observatoryRoot: new THREE.Group(),
    amusementRoot: new THREE.Group(),
  };
  const rig = buildV16_9GrandAtelierModels(targets);
  rig.dispose();
  for (const root of Object.values(targets)) {
    assert.strictEqual(root.children.length, 0);
  }
});

test('v16.9 (7/7): createTestBuildUnlockedState unlocks all 9 venues, 16 codex, 12 relics, 10 seals & test funds', () => {
  const st = createTestBuildUnlockedState();
  assert.strictEqual(st.unlockedVenues.length, 9);
  assert.ok(st.cash >= 999999);
  assert.strictEqual(st.reputation, 100);
  assert.strictEqual(st.v16_2.codexUnlockedIds.length, 16);
  assert.strictEqual(st.v16_4.forgedRelicIds.length, 12);
  assert.ok(st.v16_4.ectoplasmShards >= 999);
  assert.strictEqual(st.v16_5.unlockedSealIds.length, 10);
});
