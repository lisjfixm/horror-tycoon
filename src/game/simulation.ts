import {
  ACTIVE_VENUE_THEME,
  buildExpansionWaypoints,
  buildTourWaypoints,
  EXPANSION_BLUEPRINTS,
  GUEST_NAMES,
  GUEST_PANTS_PALETTE,
  GUEST_SHIRT_PALETTE,
  MILESTONES,
  UPGRADE_CATALOG,
} from './catalog';
import type {
  BalanceState,
  ExpansionVenueDef,
  ExpansionVenueRunState,
  GameState,
  GuestState,
  PropTriggerState,
  RandomEventNotice,
  SaveSlotMeta,
  SessionReport,
  UpgradeDef,
  VenueMetrics,
  VenueThemeId,
} from './types';
import {
  getCollisionWalls,
  GUEST_COLLISION_RADIUS,
  resolveWallCollisions,
} from './walls';

export const SAVE_STORAGE_PREFIX = 'haunt_tycoon_save_slot_';

/** Deterministic PRNG (Mulberry32) so tests & runs are reproducible when seeded */
export function nextRand(seed: number): { value: number; nextSeed: number } {
  let t = (seed + 0x6d2b79f5) | 0;
  const nextSeed = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextSeed };
}

export function createInitialPropsState(): PropTriggerState {
  return {
    wheelchairPos: 0,
    wheelchairActive: false,
    wheelchairTriggeredOnce: false,
    icuFlickerIntensity: 0.2,
    icuAlarmTimer: 0,
    pharmacyVialSlide: 0,
    pharmacyCabinetOpen: 0.2,
    pharmacyStage: 0,
    pharmacyDoorUnlocked: false,
    pharmacyDoorOpen: 0,
    archiveDoorUnlocked: false,
    archiveDoorOpen: 0,
    archiveExitWallUnlocked: false,
    archiveExitWallOpen: 0,
    returnPortalTheme: null,
    returnPortalCharge: 0,
    exitPortalPulse: 0,
    linenPopupHeight: 0,
    linenPopupTimer: 0,
    archiveTapePlaying: false,
    archiveTapeProgress: 0,
    archiveFlashTimer: 0,
    powerSurgeTimer: 0,
  };
}

/**
 * Computes auto-balanced venue metrics strictly from purchased upgrades.
 * No manual terror/hint sliders exist — system translates facility mix into 剛好 / 太嚇 / 太卡.
 */
export function computeVenueMetrics(purchasedUpgrades: string[]): VenueMetrics {
  let atmosphere = 22;
  let scare = 20;
  let guidance = 24;
  let fogLevel = 0;
  let capacityBonus = 0;
  let linenUnlocked = false;
  let hiddenRoomUnlocked = false;
  let souvenirUnlocked = false;
  let charterUnlocked = false;

  const set = new Set(purchasedUpgrades);
  for (const up of UPGRADE_CATALOG) {
    if (!set.has(up.id)) continue;
    atmosphere += up.atmosphereDelta;
    scare += up.scareDelta;
    guidance += up.guidanceDelta;
    if (up.fogDelta) fogLevel += up.fogDelta;
    if (up.capacityBonus) capacityBonus += up.capacityBonus;
    if (up.unlocksRoom === 'linen') linenUnlocked = true;
    if (up.unlocksRoom === 'hidden') hiddenRoomUnlocked = true;
    if (up.unlocksSouvenir) souvenirUnlocked = true;
    if (up.unlocksCharter) charterUnlocked = true;
  }

  // Clamp fogLevel 0..3
  fogLevel = Math.min(3, Math.max(0, fogLevel));

  // Auto-balance judgment: 剛好 / 太嚇 / 太卡
  let balanceStatus: BalanceState = '剛好';
  let balanceNote = '恐怖張力與解謎引導節奏均衡，多數遊客能流暢完成全場。';

  // If scare outpaces atmosphere + guidance heavily -> 太嚇
  if (scare - atmosphere > 18 && scare > 38) {
    balanceStatus = '太嚇';
    balanceNote = '驚嚇強度高於氛圍鋪陳，部分遊客容易被嚇跑而錯過線索，建議補齊氛圍或引導升級。';
  } else if (guidance < 26 || (linenUnlocked && guidance < 36) || (scare + atmosphere) / 2 - guidance > 24) {
    balanceStatus = '太卡';
    balanceNote = '藥劑室謎題與走廊指引偏弱，遊客容易在配藥環節卡關，建議升級指示牌或處方提示。';
  }

  const minGroupSize = Math.min(4, 2 + Math.floor(capacityBonus / 2));
  const maxGroupSize = Math.min(5, 3 + capacityBonus);

  // Recommended ticket price scales with facility richness
  const richness = atmosphere + scare + guidance;
  const recommendedTicketPrice = Math.round((120 + richness * 1.15) / 10) * 10;

  // Maintenance cost scales gently by phase (hardware upkeep)
  const maintenancePerSession = 25 + purchasedUpgrades.length * 14 + (charterUnlocked ? 45 : 0);

  return {
    atmosphere,
    scare,
    guidance,
    fogLevel,
    balanceStatus,
    balanceNote,
    minGroupSize,
    maxGroupSize,
    recommendedTicketPrice,
    linenUnlocked,
    hiddenRoomUnlocked,
    souvenirUnlocked,
    charterUnlocked,
    maintenancePerSession,
  };
}

export function canPurchaseUpgrade(
  state: GameState,
  upgradeId: string,
): { allowed: boolean; reason?: string } {
  const def = UPGRADE_CATALOG.find((u) => u.id === upgradeId);
  if (!def) return { allowed: false, reason: '找不到升級項目' };

  if (state.purchasedUpgrades.includes(upgradeId)) {
    return { allowed: false, reason: '已完成安裝' };
  }

  // Running lock rule: upgrades locked while venue is running or stopping with guests inside
  if (state.venueStatus !== 'construction' && state.venueStatus !== 'intermission') {
    return { allowed: false, reason: '場次運行中鎖定硬體改裝，請先停工施工' };
  }
  if (state.guests.some((g) => !g.exited)) {
    return { allowed: false, reason: '場內仍有遊客，請待離場或強制停工後再施工' };
  }

  if (def.isSpecial && !state.discoveredSpecials.includes(upgradeId)) {
    return { allowed: false, reason: '尚未透過事件或彩蛋解鎖此特殊槽位' };
  }

  for (const req of def.requires) {
    if (!state.purchasedUpgrades.includes(req)) {
      const reqDef = UPGRADE_CATALOG.find((u) => u.id === req);
      return {
        allowed: false,
        reason: `需先解鎖前置項目：${reqDef ? reqDef.name : req}`,
      };
    }
  }

  if (state.cash < def.cost) {
    return { allowed: false, reason: `資金不足（尚缺 $${def.cost - state.cash}）` };
  }

  return { allowed: true };
}

export function createTourGroup(
  seedInput: number,
  metrics: VenueMetrics,
  sessionNumber: number,
): { guests: GuestState[]; groupType: string; nextSeed: number } {
  let seed = seedInput;
  const rSize = nextRand(seed);
  seed = rSize.nextSeed;
  const span = Math.max(1, metrics.maxGroupSize - metrics.minGroupSize + 1);
  const groupSize = metrics.minGroupSize + Math.floor(rSize.value * span);

  // Early stage: generic group; later sessions hint at emerging group types
  const groupTypes =
    sessionNumber < 4
      ? ['一般預約散客團']
      : ['一般預約散客團', '大學生探險團', '情侶雙人小團', '膽大拍照同好團'];
  const rType = nextRand(seed);
  seed = rType.nextSeed;
  const groupType = groupTypes[Math.floor(rType.value * groupTypes.length)];

  const guests: GuestState[] = [];
  for (let i = 0; i < groupSize; i++) {
    const r1 = nextRand(seed);
    seed = r1.nextSeed;
    const r2 = nextRand(seed);
    seed = r2.nextSeed;
    const r3 = nextRand(seed);
    seed = r3.nextSeed;

    const nameIdx = (sessionNumber * 3 + i * 5 + Math.floor(r1.value * 4)) % GUEST_NAMES.length;
    const shirtColor = GUEST_SHIRT_PALETTE[(sessionNumber + i) % GUEST_SHIRT_PALETTE.length];
    const pantsColor = GUEST_PANTS_PALETTE[(sessionNumber + i * 2) % GUEST_PANTS_PALETTE.length];

    guests.push({
      id: `g_${sessionNumber}_${i}`,
      name: GUEST_NAMES[nameIdx],
      shirtColor,
      pantsColor,
      hairColor: i % 2 === 0 ? 0x1c1917 : 0x3a2c22,
      boldness: 0.25 + r1.value * 0.72,
      puzzleSkill: 0.35 + r2.value * 0.62,
      curiosity: 0.3 + r3.value * 0.68,
      x: -3.8 + (i % 2) * 0.85,
      z: 24.1 - Math.floor(i / 2) * 0.45,
      rotationY: Math.PI,
      speed: 2.15 + (i % 3) * 0.14,
      waypointIndex: 0,
      action: 'walking',
      actionTimer: 0,
      reactionCooldown: 0,
      scareCount: 0,
      stuckSeconds: 0,
      photoCount: 0,
      satisfactionContrib: 0,
      hasFlashlight: i === 0 || r3.value > 0.45,
      flashPulse: 0,
      currentRoom: 'hub',
      exited: false,
    });
  }

  return { guests, groupType, nextSeed: seed };
}

export function createInitialGameState(seed = 20261129): GameState {
  const initialUpgrades: string[] = [];
  const metrics = computeVenueMetrics(initialUpgrades);
  const { guests, groupType, nextSeed } = createTourGroup(seed, metrics, 1);

  return {
    cash: 1100,
    totalEarned: 0,
    reputation: 46,
    ticketPrice: 180,
    sessionCount: 0,
    totalGuestsServed: 0,
    venueStatus: 'running',
    speedMultiplier: 1,
    purchasedUpgrades: initialUpgrades,
    unlockedVenues: ['hospital'],
    activeVenue: 'hospital',
    expansionRuns: {},
    discoveredSpecials: [],
    completedMilestones: [],
    intermissionTimer: 0,
    sessionElapsed: 0,
    currentGroupType: groupType,
    guests,
    props: createInitialPropsState(),
    reports: [],
    activeEventBanner: null,
    pendingSettlementModal: null,
    rngSeed: nextSeed,
  };
}

/** Creates a live background tour group & runtime state for an unlocked expansion venue */
export function createExpansionVenueRun(
  themeId: Exclude<VenueThemeId, 'hospital'>,
  seedInput: number,
  sessionNumber = 1,
): { run: ExpansionVenueRunState; nextSeed: number } {
  let seed = seedInput;
  const rSize = nextRand(seed);
  seed = rSize.nextSeed;
  const groupSize = 2 + Math.floor(rSize.value * 2); // 2-3 guests per expansion tour group
  const guests: GuestState[] = [];

  const themeOffset = themeId === 'manor' ? 2 : themeId === 'lab' ? 5 : 8;
  for (let i = 0; i < groupSize; i++) {
    const r1 = nextRand(seed);
    seed = r1.nextSeed;
    const r2 = nextRand(seed);
    seed = r2.nextSeed;
    const r3 = nextRand(seed);
    seed = r3.nextSeed;

    const nameIdx = (sessionNumber * 3 + themeOffset + i * 5) % GUEST_NAMES.length;
    const shirtColor = GUEST_SHIRT_PALETTE[(sessionNumber + themeOffset + i) % GUEST_SHIRT_PALETTE.length];
    const pantsColor = GUEST_PANTS_PALETTE[(sessionNumber + themeOffset + i * 2) % GUEST_PANTS_PALETTE.length];

    guests.push({
      id: `g_${themeId}_${sessionNumber}_${i}`,
      name: GUEST_NAMES[nameIdx],
      shirtColor,
      pantsColor,
      hairColor: (i + themeOffset) % 2 === 0 ? 0x1c1917 : 0x3a2c22,
      boldness: 0.3 + r1.value * 0.65,
      puzzleSkill: 0.4 + r2.value * 0.55,
      curiosity: 0.35 + r3.value * 0.6,
      x: -3.6 + (i % 2) * 0.72,
      z: 24.0 - Math.floor(i / 2) * 0.45,
      rotationY: Math.PI,
      speed: 2.25 + (i % 3) * 0.14,
      waypointIndex: 0,
      action: 'walking',
      actionTimer: 0,
      reactionCooldown: 0,
      scareCount: 0,
      stuckSeconds: 0,
      photoCount: 0,
      satisfactionContrib: 0,
      hasFlashlight: i === 0 || r3.value > 0.4,
      flashPulse: 0,
      currentRoom: 'hub',
      exited: false,
    });
  }

  return {
    run: {
      themeId,
      guests,
      sessionElapsed: 0,
      intermissionTimer: 0,
      status: 'running',
      sessionCount: sessionNumber - 1,
      returnPortalCharge: 0,
      exitPortalPulse: 0,
    },
    nextSeed: seed,
  };
}

/** Advances one unlocked expansion venue continuously in real time (even while player views another venue) */
function tickExpansionVenueRun(
  run: ExpansionVenueRunState,
  ticketPrice: number,
  dt: number,
  seedInput: number,
): {
  nextRun: ExpansionVenueRunState;
  earnedCash: number;
  servedGuests: number;
  completedSession: boolean;
  nextSeed: number;
} {
  let seed = seedInput;
  if (run.status === 'intermission') {
    const rem = run.intermissionTimer - dt;
    if (rem <= 0) {
      const created = createExpansionVenueRun(run.themeId, seed, run.sessionCount + 1);
      return {
        nextRun: {
          ...created.run,
          sessionCount: run.sessionCount,
        },
        earnedCash: 0,
        servedGuests: 0,
        completedSession: false,
        nextSeed: created.nextSeed,
      };
    }
    return {
      nextRun: {
        ...run,
        intermissionTimer: rem,
        returnPortalCharge: Math.max(0, run.returnPortalCharge - dt * 1.4),
        exitPortalPulse: Math.max(0, run.exitPortalPulse - dt * 1.4),
      },
      earnedCash: 0,
      servedGuests: 0,
      completedSession: false,
      nextSeed: seed,
    };
  }

  const waypoints = buildExpansionWaypoints(run.themeId);
  let allExited = true;

  const nextGuests = run.guests.map((guest, idx) => {
    if (guest.exited) return guest;
    allExited = false;
    const g: GuestState = { ...guest, justTeleported: false };
    if (g.flashPulse > 0) g.flashPulse = Math.max(0, g.flashPulse - dt * 2.5);

    const wp = waypoints[Math.min(g.waypointIndex, waypoints.length - 1)];
    g.currentRoom = wp.room;

    const angle = (idx / Math.max(1, run.guests.length)) * Math.PI * 2;
    const spread = wp.doorway ? 0.12 : 0.34;
    const targetX = wp.x + Math.cos(angle) * spread;
    const targetZ = wp.z + Math.sin(angle) * spread;
    const dx = targetX - g.x;
    const dz = targetZ - g.z;
    const dist = Math.hypot(dx, dz);

    if (g.actionTimer > 0) {
      g.actionTimer -= dt;
      if (g.actionTimer <= 0) {
        if (wp.actionHint === 'portal_enter') {
          const arriveWp = waypoints[Math.min(waypoints.length - 1, g.waypointIndex + 1)];
          g.x = arriveWp.x;
          g.z = arriveWp.z + ((idx % 3) - 1) * 0.2;
          g.rotationY = Math.PI / 2;
          g.justTeleported = true;
          g.action = 'walking';
          g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
          g.currentRoom = 'hub';
          return g;
        }
        g.action = 'walking';
        if (g.waypointIndex >= waypoints.length - 1) {
          g.exited = true;
          g.action = 'exited';
        } else {
          g.waypointIndex += 1;
        }
      }
      return g;
    }

    if (dist > 0.2) {
      const step = Math.min(dist, g.speed * dt);
      g.x += (dx / dist) * step;
      g.z += (dz / dist) * step;
      g.rotationY = Math.atan2(dx, dz);
      g.action = 'walking';
      return g;
    }

    const rRoll = nextRand(seed);
    seed = rRoll.nextSeed;

    switch (wp.actionHint) {
      case 'register':
        g.action = 'registering';
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        g.rotationY = Math.PI;
        break;
      case 'pharmacy_puzzle':
        g.action = 'solving';
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        break;
      case 'archive_finale':
        g.action = rRoll.value < 0.45 ? 'scared' : 'listening';
        if (g.action === 'scared') g.scareCount += 1;
        g.actionTimer = wp.dwellBase;
        break;
      case 'inspect':
        g.action = rRoll.value < 0.4 ? 'photographing' : 'investigating';
        if (g.action === 'photographing') {
          g.photoCount += 1;
          g.flashPulse = 1.0;
        }
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        break;
      case 'portal_enter':
        g.action = 'portal_transit';
        g.actionTimer = wp.dwellBase;
        break;
      case 'portal_arrive':
        g.action = 'walking';
        g.actionTimer = 0.15;
        break;
      case 'exit':
        g.exited = true;
        g.action = 'exited';
        g.actionTimer = 0;
        break;
      default:
        g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
        break;
    }

    return g;
  });

  const anyInExitCorridor = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'exit_corridor',
  );
  const anyEmergingAtReturnPortal = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'hub' && g.waypointIndex >= waypoints.length - 3 && g.x < -8.0,
  );
  const returnPortalCharge =
    anyInExitCorridor || anyEmergingAtReturnPortal
      ? Math.min(1, run.returnPortalCharge + dt * 1.45)
      : Math.max(0, run.returnPortalCharge - dt * 1.25);
  const exitPortalPulse = anyInExitCorridor
    ? Math.min(1, run.exitPortalPulse + dt * 1.6)
    : Math.max(0, run.exitPortalPulse - dt * 1.2);

  if (allExited || nextGuests.every((g) => g.exited)) {
    const bp = EXPANSION_BLUEPRINTS.find((b) => b.themeId === run.themeId);
    const groupSize = Math.max(1, run.guests.length);
    const earnedCash = groupSize * ticketPrice + (bp?.passiveRevenueBonus ?? 240);
    return {
      nextRun: {
        ...run,
        guests: [],
        status: 'intermission',
        intermissionTimer: 4.0,
        sessionElapsed: 0,
        sessionCount: run.sessionCount + 1,
        returnPortalCharge: 0,
        exitPortalPulse: 0,
      },
      earnedCash,
      servedGuests: groupSize,
      completedSession: true,
      nextSeed: seed,
    };
  }

  return {
    nextRun: {
      ...run,
      guests: nextGuests,
      sessionElapsed: run.sessionElapsed + dt,
      returnPortalCharge,
      exitPortalPulse,
    },
    earnedCash: 0,
    servedGuests: 0,
    completedSession: false,
    nextSeed: seed,
  };
}

/** Switches the active spatial-folded venue currently materialized behind the Hub Lobby */
export function switchActiveVenue(state: GameState, themeId: VenueThemeId): GameState {
  const unlocked = state.unlockedVenues ?? ['hospital'];
  if (!unlocked.includes(themeId)) return state;
  if (state.activeVenue === themeId) return state;
  return {
    ...state,
    activeVenue: themeId,
  };
}

/** Picks an actionable upgrade suggestion based on current venue state and bottlenecks */
export function pickUpgradeSuggestion(
  state: GameState,
  metrics: VenueMetrics,
  bottleneckRoom: string,
): { text: string; upgradeId?: string } {
  const purchased = new Set(state.purchasedUpgrades);
  const available = UPGRADE_CATALOG.filter((u) => {
    if (purchased.has(u.id)) return false;
    if (u.isSpecial && !state.discoveredSpecials.includes(u.id)) return false;
    return u.requires.every((r) => purchased.has(r));
  });

  if (available.length === 0) {
    return { text: '第一館核心硬體皆已完備，可穩定累積現金與口碑以邁向第二主題館。' };
  }

  // Priority 1: Address 太卡 bottleneck
  if (metrics.balanceStatus === '太卡' || bottleneckRoom.includes('藥劑室')) {
    const guide = available.find((u) => u.category === 'puzzle' && u.guidanceDelta > 0);
    if (guide) {
      return {
        text: `遊客於解謎與尋路環節耗時偏長，建議停工安裝「${guide.name}」（$${guide.cost}）改善流暢度。`,
        upgradeId: guide.id,
      };
    }
  }

  // Priority 2: Address 太嚇 imbalance
  if (metrics.balanceStatus === '太嚇') {
    const atmo = available.find((u) => u.category === 'atmosphere');
    if (atmo) {
      return {
        text: `驚嚇強度偏高導致部分遊客提前折返，建議先補齊「${atmo.name}」（$${atmo.cost}）平衡氛圍。`,
        upgradeId: atmo.id,
      };
    }
  }

  // Priority 3: Suggest special unlocked upgrade if discovered
  const special = available.find((u) => u.isSpecial);
  if (special) {
    return {
      text: `已發現特殊事件槽位「${special.name}」（$${special.cost}），施工導入將大幅拉升評價。`,
      upgradeId: special.id,
    };
  }

  // Priority 4: Suggest affordable high-impact upgrade (fog / linen / scare)
  const affordable = available.filter((u) => u.cost <= state.cash + 400);
  const pick = affordable[0] ?? available[0];
  return {
    text: `目前動線節奏穩定，建議於場次空檔導入「${pick.name}」（$${pick.cost}）擴大單團張力與票價空間。`,
    upgradeId: pick.id,
  };
}

export function settleSession(
  state: GameState,
  wasForcedStop: boolean,
): { nextState: GameState; report: SessionReport } {
  const metrics = computeVenueMetrics(state.purchasedUpgrades);
  const groupSize = Math.max(1, state.guests.length);
  const nextSessionNum = state.sessionCount + 1;
  let seed = state.rngSeed;

  // Roll variance & possible random event
  const rVar = nextRand(seed);
  seed = rVar.nextSeed;
  const variance = (rVar.value - 0.45) * 14; // slight positive skew

  const rEvt = nextRand(seed);
  seed = rEvt.nextSeed;

  let randomEvent: RandomEventNotice | undefined;
  let eventSatisfactionMod = 0;
  let eventCashMod = 0;
  let eventRepMod = 0;
  const discoveredSpecials = [...state.discoveredSpecials];

  if (!wasForcedStop) {
    // Check special easter-egg discoveries first
    if (nextSessionNum >= 3 && !discoveredSpecials.includes('special_hidden_room')) {
      discoveredSpecials.push('special_hidden_room');
      randomEvent = {
        id: `evt_disc_room_${nextSessionNum}`,
        title: '彩蛋事件：藥劑室暗門線索',
        description: '本團遊客在配藥櫃後方發現一道被封死的舊檢修門，似乎通往當年未公開的標本室。',
        impactText: '解鎖特殊升級槽位：隱藏房間「機密標本室」',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      };
    } else if (state.reputation >= 58 && !discoveredSpecials.includes('special_hidden_tape')) {
      discoveredSpecials.push('special_hidden_tape');
      randomEvent = {
        id: `evt_disc_tape_${nextSessionNum}`,
        title: '彩蛋事件：尋獲未編號母帶',
        description: '整理檔案室抽屜時翻出一捲標記「04號手術室」的備份錄音帶，揭露封院後的詭異細節。',
        impactText: '解鎖特殊升級槽位：隱藏劇情錄音帶',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      };
    } else if (
      state.reputation >= 72 &&
      metrics.linenUnlocked &&
      !discoveredSpecials.includes('special_ultimate_rig')
    ) {
      discoveredSpecials.push('special_ultimate_rig');
      randomEvent = {
        id: `evt_disc_rig_${nextSessionNum}`,
        title: '彩蛋事件：老技師機關藍圖',
        description: '配電箱內夾著一張舊醫院氣動連鎖與全館瞬斷設計圖，可改裝為第一館壓軸招牌機關。',
        impactText: '解鎖特殊升級槽位：壓軸終極機關',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      };
    } else if (rEvt.value < 0.16) {
      // Viral post positive event
      eventSatisfactionMod = 8;
      eventRepMod = 3;
      randomEvent = {
        id: `evt_viral_${nextSessionNum}`,
        title: '社群意外爆紅',
        description: '本團遊客在檔案室拍下的詭異光影短片獲得大量轉發，帶動廢棄醫院討論度。',
        impactText: '滿意度 +8 · 口碑額外 +3',
        tone: 'positive',
        sessionNumber: nextSessionNum,
      };
    } else if (rEvt.value > 0.86 && nextSessionNum >= 2) {
      // Minor equipment glitch
      eventCashMod = -75;
      eventSatisfactionMod = -5;
      randomEvent = {
        id: `evt_glitch_${nextSessionNum}`,
        title: '臨時設備檢修',
        description: '主走廊軌道感應器出現短暫卡頓，工作人員於空檔緊急更換繼電器。',
        impactText: '維修支出 -$75 · 滿意度 -5',
        tone: 'negative',
        sessionNumber: nextSessionNum,
      };
    } else if (rEvt.value > 0.74 && rEvt.value <= 0.86 && nextSessionNum >= 2) {
      // Picky guest group
      eventSatisfactionMod = -7;
      randomEvent = {
        id: `evt_picky_${nextSessionNum}`,
        title: '挑剔老手客團',
        description: '這組遊客曾挑戰過數十間鬼屋，對基礎嚇點反應較淡定，對細節挑剔度提高。',
        impactText: '滿意度 -7（寬鬆判定，不致大幅扣口碑）',
        tone: 'negative',
        sessionNumber: nextSessionNum,
      };
    }
  }

  // Price fairness factor
  const priceRatio = state.ticketPrice / Math.max(80, metrics.recommendedTicketPrice);
  const pricePenalty = priceRatio > 1.25 ? (priceRatio - 1.25) * 34 : priceRatio < 0.85 ? -4 : 0;

  // Balance factor
  const balanceBonus =
    metrics.balanceStatus === '剛好' ? 10 : metrics.balanceStatus === '太嚇' ? -5 : -8;

  // Guest telemetry aggregation
  const totalScares = state.guests.reduce((acc, g) => acc + g.scareCount, 0);
  const totalStuck = state.guests.reduce((acc, g) => acc + g.stuckSeconds, 0);
  const totalPhotos = state.guests.reduce((acc, g) => acc + g.photoCount, 0);

  let satisfaction = 56;
  if (wasForcedStop) {
    satisfaction = 32;
  } else {
    const facilityQuality = Math.min(34, (metrics.atmosphere + metrics.scare + metrics.guidance) * 0.16);
    const scareEngagement = Math.min(8, totalScares * 1.4);
    const stuckDrag = Math.min(12, totalStuck * 0.55);
    satisfaction = Math.round(
      Math.max(
        36,
        Math.min(
          98,
          50 +
            facilityQuality +
            balanceBonus +
            scareEngagement -
            stuckDrag -
            pricePenalty +
            variance +
            eventSatisfactionMod,
        ),
      ),
    );
  }

  // Revenue calculation
  const grossTickets = groupSize * state.ticketPrice;
  const ticketRevenue = wasForcedStop ? 0 : grossTickets;
  const compensationCost = wasForcedStop ? grossTickets + groupSize * 45 : 0;

  let souvenirRevenue = 0;
  if (!wasForcedStop && metrics.souvenirUnlocked) {
    souvenirRevenue = Math.round(groupSize * (38 + (satisfaction / 100) * 42));
  }

  let charterRevenue = 0;
  if (!wasForcedStop && metrics.charterUnlocked && state.reputation >= 65) {
    charterRevenue = Math.round(320 + state.reputation * 2.5);
  }
  // Passive chain-brand ticket & cross-hall synergy revenue from unlocked expansion venues
  if (!wasForcedStop && state.unlockedVenues && state.unlockedVenues.length > 1) {
    for (const bp of EXPANSION_BLUEPRINTS) {
      if (bp.themeId !== 'hospital' && state.unlockedVenues.includes(bp.themeId)) {
        charterRevenue += bp.passiveRevenueBonus;
      }
    }
  }

  const maintenanceCost = wasForcedStop ? Math.round(metrics.maintenancePerSession * 0.5) : metrics.maintenancePerSession;
  const netProfit =
    ticketRevenue + souvenirRevenue + charterRevenue - maintenanceCost - compensationCost + eventCashMod;

  // Reputation adjustment (post-session only, big rises / small dips, lenient failure)
  let repDelta = 0;
  if (wasForcedStop) {
    repDelta = -4;
  } else if (satisfaction >= 82) {
    repDelta = 5 + Math.floor((satisfaction - 82) / 5);
  } else if (satisfaction >= 70) {
    repDelta = 3;
  } else if (satisfaction >= 58) {
    repDelta = 1;
  } else if (satisfaction >= 48) {
    repDelta = 0;
  } else {
    repDelta = -2; // Lenient failure: small dip only
  }
  repDelta += eventRepMod;

  const reputationBefore = state.reputation;
  const reputationAfter = Math.max(15, Math.min(100, reputationBefore + repDelta));

  // Diagnostic highlights
  const bottleneckRoom =
    totalStuck > 4 || metrics.balanceStatus === '太卡'
      ? '藥劑室 / 配藥房（處方編碼與擺盤）'
      : metrics.linenUnlocked
        ? '雜物間 / 布草房（窄道會車減速）'
        : '主走廊病房交界處';

  const favoriteFeature = state.purchasedUpgrades.includes('scare_archive_flash')
    ? '事故檔案室錄音與尾段閃光演出'
    : state.purchasedUpgrades.includes('scare_linen_popup')
      ? '布草房窄道機械跳臉點'
      : state.purchasedUpgrades.includes('atmo_fog_1')
        ? '主走廊冷綠日光燈與貼地薄霧'
        : '主走廊輪椅自動滑動機關';

  const weakestFeature =
    metrics.balanceStatus === '太卡'
      ? '藥劑室解謎線索提示不足'
      : metrics.balanceStatus === '太嚇'
        ? '走廊與病房氛圍緩衝不足'
        : !metrics.souvenirUnlocked
          ? '出口動線單調，尚無周邊販售緩衝'
          : '部分病房細節仍有擴充空間';

  const guestHighlights: string[] = [];
  if (wasForcedStop) {
    guestHighlights.push(`工作人員中途介入引導 ${groupSize} 位遊客離場，已退還全額門票與補償金。`);
  } else {
    guestHighlights.push(
      `本團共 ${groupSize} 人完成動線，累計觸發有效驚嚇 ${totalScares} 次，現場拍照留念 ${totalPhotos} 次。`,
    );
    const boldest = [...state.guests].sort((a, b) => b.boldness - a.boldness)[0];
    const timid = [...state.guests].sort((a, b) => a.boldness - b.boldness)[0];
    if (timid && timid.scareCount > 0) {
      guestHighlights.push(`${timid.name} 在驚嚇機關觸發時率先後退躲避，對現場壓迫感印象最深。`);
    }
    if (boldest && boldest.id !== timid?.id) {
      guestHighlights.push(`${boldest.name} 主動留在藥劑室核對處方與病歷，帶領隊友順利解鎖檔案室。`);
    }
  }

  const draftCash = Math.max(0, state.cash + netProfit);
  const draftState: GameState = {
    ...state,
    cash: draftCash,
    totalEarned: state.totalEarned + Math.max(0, ticketRevenue + souvenirRevenue + charterRevenue),
    reputation: reputationAfter,
    sessionCount: nextSessionNum,
    totalGuestsServed: state.totalGuestsServed + (wasForcedStop ? 0 : groupSize),
    discoveredSpecials,
    rngSeed: seed,
  };

  // Check newly completed milestones
  const completedMilestones = [...state.completedMilestones];
  let milestoneBonusCash = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draftState)) {
      completedMilestones.push(ms.id);
      milestoneBonusCash += ms.rewardCash;
    }
  }
  draftState.cash += milestoneBonusCash;
  draftState.completedMilestones = completedMilestones;

  const suggestion = pickUpgradeSuggestion(draftState, metrics, bottleneckRoom);

  const now = new Date();
  const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const report: SessionReport = {
    sessionNumber: nextSessionNum,
    timestamp,
    groupSize,
    wasForcedStop,
    satisfaction,
    durationSeconds: Math.max(12, Math.round(state.sessionElapsed)),
    ticketRevenue,
    souvenirRevenue,
    charterRevenue,
    maintenanceCost,
    compensationCost,
    netProfit: netProfit + milestoneBonusCash,
    reputationBefore,
    reputationAfter,
    reputationDelta: reputationAfter - reputationBefore,
    balanceAtRun: metrics.balanceStatus,
    bottleneckRoom,
    favoriteFeature,
    weakestFeature,
    guestHighlights,
    upgradeSuggestion: suggestion.text,
    suggestedUpgradeId: suggestion.upgradeId,
    randomEvent,
  };

  const nextVenueStatus =
    wasForcedStop || state.venueStatus === 'stopping' ? 'construction' : 'intermission';

  const nextState: GameState = {
    ...draftState,
    venueStatus: nextVenueStatus,
    intermissionTimer: nextVenueStatus === 'intermission' ? 4.5 : 0,
    sessionElapsed: 0,
    guests: [],
    props: createInitialPropsState(),
    reports: [report, ...state.reports].slice(0, 15),
    activeEventBanner: randomEvent ?? state.activeEventBanner,
    pendingSettlementModal: report,
  };

  return { nextState, report };
}

export interface StepCallbacks {
  onScareTrigger?: (kind: 'wheelchair' | 'icu' | 'linen' | 'archive_flash' | 'blackout') => void;
  onSessionSettled?: (report: SessionReport) => void;
}

/** Ticks every unlocked expansion venue continuously regardless of which venue the player is viewing */
function stepAllExpansionVenues(state: GameState, dt: number): GameState {
  const unlocked = state.unlockedVenues ?? ['hospital'];
  const expThemes = unlocked.filter(
    (t): t is Exclude<VenueThemeId, 'hospital'> => t !== 'hospital',
  );
  if (expThemes.length === 0) return state;

  let seed = state.rngSeed;
  let cashDelta = 0;
  let servedDelta = 0;
  let sessionDelta = 0;
  let repDelta = 0;
  const nextRuns: Partial<Record<Exclude<VenueThemeId, 'hospital'>, ExpansionVenueRunState>> = {
    ...(state.expansionRuns ?? {}),
  };

  for (const theme of expThemes) {
    let run = nextRuns[theme];
    if (!run) {
      const created = createExpansionVenueRun(theme, seed, 1);
      run = created.run;
      seed = created.nextSeed;
    }
    const res = tickExpansionVenueRun(run, state.ticketPrice, dt, seed);
    nextRuns[theme] = res.nextRun;
    seed = res.nextSeed;
    if (res.completedSession) {
      cashDelta += res.earnedCash;
      servedDelta += res.servedGuests;
      sessionDelta += 1;
      if (res.nextRun.sessionCount % 2 === 0) {
        repDelta += 1;
      }
    }
  }

  return {
    ...state,
    cash: state.cash + cashDelta,
    totalEarned: state.totalEarned + cashDelta,
    totalGuestsServed: state.totalGuestsServed + servedDelta,
    sessionCount: state.sessionCount + sessionDelta,
    reputation: Math.min(100, state.reputation + repDelta),
    expansionRuns: nextRuns,
    rngSeed: seed,
  };
}

/**
 * Pure simulation tick advancing Hall-1 tour guests, mechanical triggers, pharmacy 2-stage puzzle,
 * archive finale lighting/tape, intermission, AND all unlocked expansion venues continuously in parallel.
 */
export function stepSimulation(
  state: GameState,
  rawDt: number,
  callbacks?: StepCallbacks,
): GameState {
  const dt = Math.min(rawDt, 0.05) * state.speedMultiplier;
  if (dt <= 0) return state;

  // Always tick all unlocked expansion venues continuously in the background!
  const withExp = stepAllExpansionVenues(state, dt);

  // Construction mode: Hall-1 paused for upgrades (unlocked expansion venues still ran above!)
  if (withExp.venueStatus === 'construction') {
    return withExp;
  }

  const metrics = computeVenueMetrics(withExp.purchasedUpgrades);

  // Intermission between tour groups (Hall-1)
  if (withExp.venueStatus === 'intermission') {
    const nextTimer = withExp.intermissionTimer - dt;
    if (nextTimer <= 0) {
      const { guests, groupType, nextSeed } = createTourGroup(
        withExp.rngSeed,
        metrics,
        withExp.sessionCount + 1,
      );
      return {
        ...withExp,
        venueStatus: 'running',
        intermissionTimer: 0,
        sessionElapsed: 0,
        currentGroupType: groupType,
        guests,
        props: createInitialPropsState(),
        rngSeed: nextSeed,
      };
    }
    return {
      ...withExp,
      intermissionTimer: nextTimer,
    };
  }

  // Active running or scheduled stopping state (Hall-1 continues on top of withExp)
  state = withExp;
  const waypoints = buildTourWaypoints(metrics.linenUnlocked, metrics.hiddenRoomUnlocked);
  const collisionWalls = getCollisionWalls(metrics.linenUnlocked, metrics.hiddenRoomUnlocked);
  const props: PropTriggerState = { ...state.props };
  let seed = state.rngSeed;

  // Decay active timers
  if (props.icuAlarmTimer > 0) props.icuAlarmTimer = Math.max(0, props.icuAlarmTimer - dt);
  if (props.linenPopupTimer > 0) {
    props.linenPopupTimer = Math.max(0, props.linenPopupTimer - dt);
    props.linenPopupHeight = Math.min(1, props.linenPopupHeight + dt * 5.0);
  } else {
    props.linenPopupHeight = Math.max(0, props.linenPopupHeight - dt * 1.8);
  }
  if (props.archiveFlashTimer > 0) {
    props.archiveFlashTimer = Math.max(0, props.archiveFlashTimer - dt);
  }
  if (props.powerSurgeTimer > 0) {
    props.powerSurgeTimer = Math.max(0, props.powerSurgeTimer - dt);
  }

  // Animate wheelchair slide when active
  if (props.wheelchairActive) {
    const slideSpeed = state.purchasedUpgrades.includes('scare_wheelchair') ? 0.72 : 0.42;
    props.wheelchairPos = Math.min(1, props.wheelchairPos + dt * slideSpeed);
    if (props.wheelchairPos >= 1) {
      props.wheelchairActive = false;
    }
  }

  // Subtle pharmacy cabinet/vial oscillation when guests in pharmacy
  const anyInPharmacy = state.guests.some((g) => !g.exited && g.currentRoom === 'pharmacy');
  if (anyInPharmacy) {
    props.pharmacyVialSlide = Math.min(1, props.pharmacyVialSlide + dt * 0.25);
    props.pharmacyCabinetOpen = 0.25 + Math.sin(state.sessionElapsed * 1.3) * 0.12;
  }

  // Archive tape playback progression
  const anyInArchive = state.guests.some(
    (g) => !g.exited && g.currentRoom === 'archive' && g.action === 'listening',
  );
  if (anyInArchive) {
    props.archiveTapePlaying = true;
    const prevProg = props.archiveTapeProgress;
    props.archiveTapeProgress = Math.min(1, props.archiveTapeProgress + dt * 0.28);
    if (prevProg < 0.78 && props.archiveTapeProgress >= 0.78) {
      props.archiveFlashTimer = 1.4;
      callbacks?.onScareTrigger?.('archive_flash');
      if (state.purchasedUpgrades.includes('special_ultimate_rig')) {
        props.powerSurgeTimer = 2.4;
        callbacks?.onScareTrigger?.('blackout');
      }
    }
  } else {
    props.archiveTapePlaying = false;
  }

  let allExited = true;
  const nextGuests: GuestState[] = state.guests.map((guest, idx) => {
    if (guest.exited) return guest;
    allExited = false;

    const g: GuestState = { ...guest, justTeleported: false };
    if (g.reactionCooldown > 0) g.reactionCooldown = Math.max(0, g.reactionCooldown - dt);
    if (g.flashPulse > 0) g.flashPulse = Math.max(0, g.flashPulse - dt * 2.5);

    const wp = waypoints[Math.min(g.waypointIndex, waypoints.length - 1)];
    g.currentRoom = wp.room;

    // Offset each guest slightly around waypoint so they form a natural cluster without clipping doorways or walls
    const angle = (idx / Math.max(1, state.guests.length)) * Math.PI * 2;
    const spread = wp.doorway
      ? 0.14
      : wp.actionHint === 'linen_scare' ||
          wp.room === 'entry_corridor' ||
          wp.room === 'exit_corridor' ||
          wp.room === 'archive_passage'
        ? 0.22
        : 0.44;
    const rawTargetX = wp.x + Math.cos(angle) * spread;
    const rawTargetZ = wp.z + Math.sin(angle) * spread;
    const safeTarget = resolveWallCollisions(
      rawTargetX,
      rawTargetZ,
      GUEST_COLLISION_RADIUS,
      collisionWalls,
    );

    const dx = safeTarget.x - g.x;
    const dz = safeTarget.z - g.z;
    const dist = Math.hypot(dx, dz);

    // Handle active dwell/action timer at waypoint
    if (g.actionTimer > 0) {
      g.actionTimer -= dt;
      if (g.action === 'stuck') {
        g.stuckSeconds += dt;
        g.rotationY += dt * 1.4;
      }
      if (wp.actionHint === 'pharmacy_puzzle' && (g.action === 'solving' || g.action === 'stuck')) {
        // Advance 2-stage pharmacy puzzle visual indicator and unlock Pharmacy Auto-Door #1 on completion
        if (props.pharmacyStage === 0 && g.actionTimer < 2.2) {
          props.pharmacyStage = 1;
        } else if (props.pharmacyStage === 1 && g.actionTimer < 0.75) {
          props.pharmacyStage = 2;
          props.pharmacyDoorUnlocked = true;
        }
      }
      if (g.actionTimer <= 0) {
        if (wp.actionHint === 'pharmacy_puzzle') {
          props.pharmacyStage = 2;
          props.pharmacyDoorUnlocked = true;
        }
        if (wp.actionHint === 'archive_unlock_check') {
          // Archive Door stays closed until guests reach it after prior tasks; wait until leaves slide open!
          if (!props.pharmacyDoorUnlocked) {
            g.actionTimer = 0.25;
            return g;
          }
          props.archiveDoorUnlocked = true;
          if (props.archiveDoorOpen < 0.72) {
            g.actionTimer = 0.12;
            return g;
          }
        }
        if (wp.actionHint === 'archive_finale') {
          // Completing the Archive finale unlocks the concealed Wall-Door leading into the Exit Corridor!
          props.archiveExitWallUnlocked = true;
          if (props.archiveExitWallOpen < 0.65) {
            g.actionTimer = 0.14;
            return g;
          }
        }
        if (wp.actionHint === 'portal_teleport') {
          // Spatial-folding teleport from Hospital Exit Portal to color-matched Far-Left Hub Return Portal (-12.55, 21.0)!
          g.x = -12.55;
          g.z = 21.0 + ((idx % 3) - 1) * 0.22;
          g.rotationY = Math.PI / 2;
          g.justTeleported = true;
          g.action = 'walking';
          g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
          g.currentRoom = 'hub';
          return g;
        }
        g.action = 'walking';
        if (g.waypointIndex >= waypoints.length - 1) {
          g.exited = true;
          g.action = 'exited';
        } else {
          g.waypointIndex += 1;
        }
      }
      return g;
    }

    // Move toward target waypoint with circle-vs-AABB wall collision resolution
    if (dist > 0.2) {
      const moveSpeed = g.action === 'fleeing' ? g.speed * 1.45 : g.speed;
      const step = Math.min(dist, moveSpeed * dt);
      const nextX = g.x + (dx / dist) * step;
      const nextZ = g.z + (dz / dist) * step;
      const resolved = resolveWallCollisions(
        nextX,
        nextZ,
        GUEST_COLLISION_RADIUS,
        collisionWalls,
      );
      g.x = resolved.x;
      g.z = resolved.z;
      g.rotationY = Math.atan2(dx, dz);
      if (g.action !== 'fleeing') {
        g.action = 'walking';
      }
      return g;
    }

    // Arrived at waypoint — choose individualized behavior
    const rRoll = nextRand(seed);
    seed = rRoll.nextSeed;

    switch (wp.actionHint) {
      case 'register':
        g.action = 'registering';
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        g.rotationY = Math.PI;
        break;

      case 'scare_corridor': {
        if (!props.wheelchairTriggeredOnce || rRoll.value < 0.35) {
          props.wheelchairActive = true;
          if (!props.wheelchairTriggeredOnce) {
            props.wheelchairPos = 0;
            props.wheelchairTriggeredOnce = true;
            callbacks?.onScareTrigger?.('wheelchair');
          }
        }
        const scareThreshold = 0.45 + (metrics.scare / 140) * 0.45;
        if (g.boldness < scareThreshold) {
          g.action = g.boldness < 0.42 ? 'fleeing' : 'scared';
          g.scareCount += 1;
          g.actionTimer = g.action === 'fleeing' ? 0.8 : 1.5;
        } else if (g.curiosity > 0.55) {
          g.action = 'photographing';
          g.photoCount += 1;
          g.flashPulse = 1.0;
          g.actionTimer = 1.3;
        } else {
          g.action = 'investigating';
          g.actionTimer = 1.2;
        }
        break;
      }

      case 'icu_observe': {
        if (state.purchasedUpgrades.includes('scare_icu_monitor') && props.icuAlarmTimer <= 0) {
          props.icuAlarmTimer = 2.6;
          props.icuFlickerIntensity = 1.0;
          callbacks?.onScareTrigger?.('icu');
        }
        if (props.icuAlarmTimer > 0 && g.boldness < 0.65) {
          g.action = 'scared';
          g.scareCount += 1;
          g.actionTimer = 1.5;
        } else if (rRoll.value < g.curiosity) {
          g.action = 'photographing';
          g.photoCount += 1;
          g.flashPulse = 1.0;
          g.actionTimer = 1.4;
        } else {
          g.action = 'investigating';
          g.actionTimer = wp.dwellBase;
        }
        break;
      }

      case 'pharmacy_puzzle': {
        // Mandatory 2-stage puzzle: Code Match -> Prescription Sorting
        const guidanceEase = Math.max(0.45, 1.35 - metrics.guidance * 0.011);
        const stuckChance = Math.max(0.06, 0.52 - metrics.guidance * 0.008 - g.puzzleSkill * 0.25);
        if (rRoll.value < stuckChance) {
          g.action = 'stuck';
          g.actionTimer = wp.dwellBase * guidanceEase * 1.15;
        } else {
          g.action = 'solving';
          g.actionTimer = wp.dwellBase * guidanceEase * (1.1 - g.puzzleSkill * 0.3);
        }
        break;
      }

      case 'linen_scare': {
        if (state.purchasedUpgrades.includes('scare_linen_popup') || rRoll.value < 0.55) {
          props.linenPopupTimer = 2.0;
          callbacks?.onScareTrigger?.('linen');
          if (g.boldness < 0.78) {
            g.action = g.boldness < 0.45 ? 'fleeing' : 'scared';
            g.scareCount += 1;
            g.actionTimer = 1.4;
            break;
          }
        }
        g.action = 'investigating';
        g.actionTimer = 1.2;
        break;
      }

      case 'archive_unlock_check':
        g.action = 'investigating';
        g.actionTimer = props.archiveDoorUnlocked ? 0.18 : wp.dwellBase;
        g.rotationY = Math.PI;
        if (props.pharmacyDoorUnlocked) {
          props.archiveDoorUnlocked = true;
        }
        break;

      case 'archive_finale':
        g.action = 'listening';
        g.actionTimer = wp.dwellBase;
        if (state.purchasedUpgrades.includes('scare_archive_flash') && g.boldness < 0.7) {
          g.scareCount += 1;
        }
        break;

      case 'portal_teleport':
        g.action = 'portal_transit';
        g.actionTimer = wp.dwellBase;
        g.rotationY = 0;
        props.returnPortalTheme = ACTIVE_VENUE_THEME;
        props.returnPortalCharge = Math.max(props.returnPortalCharge, 0.85);
        props.exitPortalPulse = 1.0;
        break;

      case 'hidden_discover':
        g.action = 'photographing';
        g.photoCount += 1;
        g.flashPulse = 1.0;
        g.actionTimer = wp.dwellBase;
        break;

      case 'inspect':
        g.action = rRoll.value < 0.35 ? 'photographing' : 'investigating';
        if (g.action === 'photographing') {
          g.photoCount += 1;
          g.flashPulse = 1.0;
        }
        g.actionTimer = wp.dwellBase * (0.8 + rRoll.value * 0.4);
        break;

      case 'exit':
        g.exited = true;
        g.action = 'exited';
        g.actionTimer = 0;
        break;

      default:
        g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
        break;
    }

    return g;
  });

  // Update Automatic Sliding Doors (#1 Pharmacy->Ward, #2 Archive Passage->Archive)
  const nearPharmacyDoor = nextGuests.some(
    (g) => !g.exited && Math.hypot(g.x - -6.0, g.z - -1.1) < 2.25,
  );
  if (props.pharmacyDoorUnlocked && nearPharmacyDoor) {
    props.pharmacyDoorOpen = Math.min(1, props.pharmacyDoorOpen + dt * 2.8);
  } else {
    props.pharmacyDoorOpen = Math.max(0, props.pharmacyDoorOpen - dt * 2.2);
  }

  const nearArchiveDoor = nextGuests.some(
    (g) => !g.exited && Math.hypot(g.x - 9.15, g.z - 2.0) < 2.45,
  );
  if (props.archiveDoorUnlocked && nearArchiveDoor) {
    props.archiveDoorOpen = Math.min(1, props.archiveDoorOpen + dt * 2.6);
  } else {
    props.archiveDoorOpen = Math.max(0, props.archiveDoorOpen - dt * 2.0);
  }

  // Concealed Exit Corridor Wall-Door (X = 14.0, Z = -4.2):
  // Sealed flush like a solid wall until Archive finale completes, then retracts into wall pocket while guests pass!
  const nearExitWallDoor = nextGuests.some(
    (g) =>
      !g.exited &&
      ((g.currentRoom === 'archive' && g.x > 10.0) ||
        (g.currentRoom === 'exit_corridor' && Math.hypot(g.x - 14.0, g.z - -4.2) < 3.6)),
  );
  if (props.archiveExitWallUnlocked && nearExitWallDoor) {
    props.archiveExitWallOpen = Math.min(1, props.archiveExitWallOpen + dt * 1.65);
  } else {
    props.archiveExitWallOpen = Math.max(0, props.archiveExitWallOpen - dt * 1.25);
  }

  // Color-Synced Spatial-Folding Return Portal:
  // As soon as guests step into the Exit Corridor (BEFORE arriving at the Exit Portal),
  // Hub's Far-Left Return Portal shifts to match the active venue's Exit Portal color and charges up!
  const anyInExitCorridor = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'exit_corridor',
  );
  const anyEmergingFromReturnPortal = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'hub' && g.waypointIndex >= waypoints.length - 4 && g.x < -8.0,
  );
  if (anyInExitCorridor || anyEmergingFromReturnPortal) {
    props.returnPortalTheme = ACTIVE_VENUE_THEME;
    props.returnPortalCharge = Math.min(1, props.returnPortalCharge + dt * 1.4);
    props.exitPortalPulse = anyInExitCorridor
      ? Math.min(1, props.exitPortalPulse + dt * 1.6)
      : Math.max(0.2, props.exitPortalPulse - dt * 1.0);
  } else {
    props.returnPortalCharge = Math.max(0, props.returnPortalCharge - dt * 1.2);
    props.exitPortalPulse = Math.max(0, props.exitPortalPulse - dt * 1.2);
    if (props.returnPortalCharge <= 0.01) {
      props.returnPortalTheme = null;
    }
  }

  const nextElapsed = state.sessionElapsed + dt;

  // Check if all guests have exited
  if (allExited || nextGuests.every((g) => g.exited)) {
    const intermediateState: GameState = {
      ...state,
      sessionElapsed: nextElapsed,
      guests: nextGuests,
      props,
      rngSeed: seed,
    };
    const { nextState, report } = settleSession(intermediateState, false);
    callbacks?.onSessionSettled?.(report);
    return nextState;
  }

  return {
    ...state,
    sessionElapsed: nextElapsed,
    guests: nextGuests,
    props,
    rngSeed: seed,
  };
}

/** Graceful stop: no penalty! If currently between groups, enters construction immediately. */
export function requestGracefulStop(state: GameState): GameState {
  if (state.venueStatus === 'construction') return state;
  if (state.venueStatus === 'intermission' || state.guests.every((g) => g.exited)) {
    return {
      ...state,
      venueStatus: 'construction',
      intermissionTimer: 0,
      guests: [],
      props: createInitialPropsState(),
    };
  }
  return {
    ...state,
    venueStatus: 'stopping',
  };
}

/** Forced emergency stop: escorts guests out immediately, refunds tickets + compensation, small rep dip. */
export function executeForcedStop(state: GameState): { nextState: GameState; report: SessionReport | null } {
  if (state.venueStatus === 'construction') {
    return { nextState: state, report: null };
  }
  if (state.venueStatus === 'intermission' || state.guests.length === 0) {
    return {
      nextState: {
        ...state,
        venueStatus: 'construction',
        intermissionTimer: 0,
        guests: [],
      },
      report: null,
    };
  }
  const { nextState, report } = settleSession(state, true);
  return { nextState, report };
}

/** Resume venue operations from construction/stopping */
export function resumeOperations(state: GameState): GameState {
  if (state.venueStatus === 'running') return state;
  if (state.venueStatus === 'stopping') {
    return { ...state, venueStatus: 'running' };
  }
  const metrics = computeVenueMetrics(state.purchasedUpgrades);
  const { guests, groupType, nextSeed } = createTourGroup(
    state.rngSeed,
    metrics,
    state.sessionCount + 1,
  );
  return {
    ...state,
    venueStatus: 'running',
    intermissionTimer: 0,
    sessionElapsed: 0,
    currentGroupType: groupType,
    guests,
    props: createInitialPropsState(),
    rngSeed: nextSeed,
  };
}

/** Purchase an upgrade when allowed */
export function purchaseUpgrade(
  state: GameState,
  upgradeId: string,
): { nextState: GameState; ok: boolean; error?: string; upgrade?: UpgradeDef } {
  const check = canPurchaseUpgrade(state, upgradeId);
  if (!check.allowed) {
    return { nextState: state, ok: false, error: check.reason };
  }
  const def = UPGRADE_CATALOG.find((u) => u.id === upgradeId)!;
  const nextPurchased = [...state.purchasedUpgrades, upgradeId];
  const draft: GameState = {
    ...state,
    cash: state.cash - def.cost,
    purchasedUpgrades: nextPurchased,
  };

  // Check milestones unlocked by upgrade purchase
  const completedMilestones = [...draft.completedMilestones];
  let bonus = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draft)) {
      completedMilestones.push(ms.id);
      bonus += ms.rewardCash;
    }
  }

  return {
    nextState: {
      ...draft,
      cash: draft.cash + bonus,
      completedMilestones,
    },
    ok: true,
    upgrade: def,
  };
}

/** Back-office operation: adjust ticket price anytime, even while running */
export function setTicketPrice(state: GameState, price: number): GameState {
  const clamped = Math.max(80, Math.min(600, Math.round(price / 10) * 10));
  return {
    ...state,
    ticketPrice: clamped,
  };
}

/** Check whether an expansion venue / wing meets its dual cash + reputation threshold */
export function canUnlockExpansionVenue(
  state: GameState,
  themeId: VenueThemeId,
): { allowed: boolean; reason?: string; venue?: ExpansionVenueDef } {
  const venue = EXPANSION_BLUEPRINTS.find((v) => v.themeId === themeId);
  if (!venue) return { allowed: false, reason: '找不到對應分館藍圖' };
  const unlocked = state.unlockedVenues ?? ['hospital'];
  if (unlocked.includes(themeId)) {
    return { allowed: false, reason: '此折疊場域已解封營運中', venue };
  }
  if (state.reputation < venue.requiredReputation) {
    return {
      allowed: false,
      reason: `口碑未達門檻（需 ${venue.requiredReputation}，目前 ${state.reputation}）`,
      venue,
    };
  }
  if (state.cash < venue.requiredCash) {
    return {
      allowed: false,
      reason: `現金資金不足（尚缺 $${(venue.requiredCash - state.cash).toLocaleString()}）`,
      venue,
    };
  }
  return { allowed: true, venue };
}

/** Unseal a spatial-fold portal in the Hub Lobby and activate its expansion wing/hall */
export function unlockExpansionVenue(
  state: GameState,
  themeId: VenueThemeId,
): { nextState: GameState; ok: boolean; error?: string; venue?: ExpansionVenueDef } {
  const check = canUnlockExpansionVenue(state, themeId);
  if (!check.allowed || !check.venue) {
    return { nextState: state, ok: false, error: check.reason, venue: check.venue };
  }
  const venue = check.venue;
  const nextUnlocked = [...(state.unlockedVenues ?? ['hospital']), themeId];
  const nextRep = Math.min(100, state.reputation + venue.reputationBonus);
  let nextSeed = state.rngSeed;
  const nextExpansionRuns = { ...(state.expansionRuns ?? {}) };
  if (themeId !== 'hospital' && !nextExpansionRuns[themeId]) {
    const created = createExpansionVenueRun(themeId, nextSeed, 1);
    nextExpansionRuns[themeId] = created.run;
    nextSeed = created.nextSeed;
  }

  const draft: GameState = {
    ...state,
    cash: state.cash - venue.requiredCash,
    reputation: nextRep,
    unlockedVenues: nextUnlocked,
    expansionRuns: nextExpansionRuns,
    rngSeed: nextSeed,
  };

  const completedMilestones = [...draft.completedMilestones];
  let bonus = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draft)) {
      completedMilestones.push(ms.id);
      bonus += ms.rewardCash;
    }
  }

  return {
    nextState: {
      ...draft,
      cash: draft.cash + bonus,
      completedMilestones,
    },
    ok: true,
    venue,
  };
}

// === 4-Slot Save / Load System (Slot 1 = Auto, Slots 2-4 = Manual) ===
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface StoredSavePayload {
  savedAt: string;
  state: GameState;
}

export const SLOT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: '欄位 1：自動存檔位',
  2: '欄位 2：手動存檔位一',
  3: '欄位 3：手動存檔位二',
  4: '欄位 4：手動存檔位三',
};

export function saveToSlot(
  slotId: 1 | 2 | 3 | 4,
  state: GameState,
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
): SaveSlotMeta | null {
  if (!storage) return null;
  const now = new Date();
  const savedAt = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(
    now.getDate(),
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;

  // Do not persist transient modal popup inside save
  const cleanState: GameState = {
    ...state,
    pendingSettlementModal: null,
  };
  const payload: StoredSavePayload = { savedAt, state: cleanState };
  try {
    storage.setItem(`${SAVE_STORAGE_PREFIX}${slotId}`, JSON.stringify(payload));
    return {
      slotId,
      label: SLOT_LABELS[slotId],
      isAuto: slotId === 1,
      savedAt,
      cash: cleanState.cash,
      reputation: cleanState.reputation,
      sessionCount: cleanState.sessionCount,
      upgradeCount: cleanState.purchasedUpgrades.length,
    };
  } catch {
    return null;
  }
}

export function loadFromSlot(
  slotId: 1 | 2 | 3 | 4,
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
): GameState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSavePayload;
    if (!parsed || !parsed.state || typeof parsed.state.cash !== 'number') {
      return null;
    }
    const unlockedVenues: VenueThemeId[] =
      Array.isArray(parsed.state.unlockedVenues) && parsed.state.unlockedVenues.length > 0
        ? parsed.state.unlockedVenues
        : ['hospital'];
    const activeVenue: VenueThemeId =
      parsed.state.activeVenue && unlockedVenues.includes(parsed.state.activeVenue)
        ? parsed.state.activeVenue
        : 'hospital';
    let seed = parsed.state.rngSeed ?? 20261129;
    const expansionRuns: Partial<Record<Exclude<VenueThemeId, 'hospital'>, ExpansionVenueRunState>> = {
      ...(parsed.state.expansionRuns ?? {}),
    };
    for (const v of unlockedVenues) {
      if (v !== 'hospital' && !expansionRuns[v]) {
        const created = createExpansionVenueRun(v, seed, 1);
        expansionRuns[v] = created.run;
        seed = created.nextSeed;
      }
    }
    return {
      ...parsed.state,
      unlockedVenues,
      activeVenue,
      expansionRuns,
      rngSeed: seed,
      props: {
        ...createInitialPropsState(),
        ...(parsed.state.props ?? {}),
      },
      pendingSettlementModal: null,
    };
  } catch {
    return null;
  }
}

export function getSaveSlotsMetadata(
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
): SaveSlotMeta[] {
  const slots: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
  return slots.map((slotId) => {
    const empty: SaveSlotMeta = {
      slotId,
      label: SLOT_LABELS[slotId],
      isAuto: slotId === 1,
      savedAt: null,
      cash: 0,
      reputation: 0,
      sessionCount: 0,
      upgradeCount: 0,
    };
    if (!storage) return empty;
    try {
      const raw = storage.getItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
      if (!raw) return empty;
      const parsed = JSON.parse(raw) as StoredSavePayload;
      if (!parsed?.state) return empty;
      return {
        slotId,
        label: SLOT_LABELS[slotId],
        isAuto: slotId === 1,
        savedAt: parsed.savedAt,
        cash: parsed.state.cash,
        reputation: parsed.state.reputation,
        sessionCount: parsed.state.sessionCount,
        upgradeCount: parsed.state.purchasedUpgrades?.length ?? 0,
      };
    } catch {
      return empty;
    }
  });
}
