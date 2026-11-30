import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTourWaypoints } from './catalog';
import {
  canPurchaseUpgrade,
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
  type StorageLike,
} from './simulation';
import {
  circleIntersectsAnyWall,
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

    // 1. Every consecutive waypoint segment must be 100% free of wall/counter intersections
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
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
    for (let tick = 0; tick < 3600; tick++) {
      const prevPositions = new Map(state.guests.map((g) => [g.id, { x: g.x, z: g.z, exited: g.exited }]));
      state = stepSimulation(state, 0.05, {
        onSessionSettled: () => {
          settled = true;
        },
      });

      for (const g of state.guests) {
        if (g.exited) continue;
        const overlap = circleIntersectsAnyWall(g.x, g.z, GUEST_COLLISION_RADIUS, walls, 0.015);
        assert.equal(
          overlap,
          null,
          `${cfg.name} tick ${tick}: guest ${g.id} at (${g.x.toFixed(2)},${g.z.toFixed(2)}) overlapped ${overlap?.id}`,
        );
        const prev = prevPositions.get(g.id);
        if (prev && !prev.exited) {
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
  }
});
