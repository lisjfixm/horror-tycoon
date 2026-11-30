import test from 'node:test';
import assert from 'node:assert/strict';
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
  state.speedMultiplier = 4;
  state = requestGracefulStop(state);
  assert.equal(state.venueStatus, 'stopping');

  // Step simulation until the tour group finishes cleanly
  let settledCount = 0;
  for (let i = 0; i < 600; i++) {
    state = stepSimulation(state, 0.05, {
      onSessionSettled: () => {
        settledCount += 1;
      },
    });
    if (state.venueStatus === 'construction') break;
  }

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
