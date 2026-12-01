import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTourWaypoints } from './catalog';
import {
  canPurchaseUpgrade,
  canUnlockExpansionVenue,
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
  type StorageLike,
} from './simulation';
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

