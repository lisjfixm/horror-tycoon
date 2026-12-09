import type { GameState, SessionReport } from './types';

export type ScenarioColorMood = 'emerald' | 'crimson' | 'abyss' | 'amber';

export interface CustomScenarioDef {
  id: string;
  name: string;
  scareLevel: number;   // 1..5
  puzzleLevel: number;  // 1..5
  fogDensity: number;   // 0..3
  colorMood: ScenarioColorMood;
  createdAt: string;
}

export interface V11State {
  scenarios: CustomScenarioDef[];
  activeScenarioId: string | null;
  tuneUpCount: number;
}

export const SCENARIO_MOOD_META: Record<
  ScenarioColorMood,
  { label: string; hex: number; css: string }
> = {
  emerald: { label: '幽院冷綠', hex: 0x34d399, css: '#34d399' },
  crimson: { label: '戲院深緋', hex: 0xf43f5e, css: '#f43f5e' },
  abyss: { label: '深海電藍', hex: 0x14b8a6, css: '#14b8a6' },
  amber: { label: '古宅燭金', hex: 0xf59e0b, css: '#f59e0b' },
};

/** 自訂劇本庫數量上限（單一來源，UI 與邏輯共用） */
export const MAX_CUSTOM_SCENARIOS = 6;

export const PRESET_SCENARIOS: Omit<CustomScenarioDef, 'createdAt'>[] = [
  {
    id: 'preset_blindbox',
    name: '極致恐怖盲盒夜',
    scareLevel: 5,
    puzzleLevel: 2,
    fogDensity: 3,
    colorMood: 'crimson',
  },
  {
    id: 'preset_brain_burn',
    name: '高難度燒腦解謎賽',
    scareLevel: 2,
    puzzleLevel: 5,
    fogDensity: 1,
    colorMood: 'abyss',
  },
  {
    id: 'preset_couple_night',
    name: '情侶雙人微驚魂夜',
    scareLevel: 3,
    puzzleLevel: 3,
    fogDensity: 2,
    colorMood: 'amber',
  },
  {
    id: 'preset_influencer_gala',
    name: '百人網紅打卡嘉年華',
    scareLevel: 4,
    puzzleLevel: 4,
    fogDensity: 3,
    colorMood: 'emerald',
  },
];

export function createInitialV11State(): V11State {
  return {
    scenarios: [],
    activeScenarioId: null,
    tuneUpCount: 0,
  };
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function migrateV11State(raw: Partial<V11State> | undefined): V11State {
  const validMoods = new Set<ScenarioColorMood>(['emerald', 'crimson', 'abyss', 'amber']);
  const scenarios: CustomScenarioDef[] = Array.isArray(raw?.scenarios)
    ? raw.scenarios
        .filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string')
        .slice(0, MAX_CUSTOM_SCENARIOS)
        .map((s) => ({
          id: s.id,
          name: s.name.slice(0, 28),
          scareLevel: Math.max(1, Math.min(5, Math.round(Number(s.scareLevel) || 3))),
          puzzleLevel: Math.max(1, Math.min(5, Math.round(Number(s.puzzleLevel) || 3))),
          fogDensity: Math.max(0, Math.min(3, Math.round(Number(s.fogDensity) || 1))),
          colorMood: validMoods.has(s.colorMood) ? s.colorMood : 'emerald',
          createdAt: typeof s.createdAt === 'string' ? s.createdAt : '已匯入',
        }))
    : [];
  const activeScenarioId =
    typeof raw?.activeScenarioId === 'string' && scenarios.some((s) => s.id === raw.activeScenarioId)
      ? raw.activeScenarioId
      : null;
  return {
    scenarios,
    activeScenarioId,
    tuneUpCount: Math.max(0, Number(raw?.tuneUpCount ?? 0) || 0),
  };
}

export function computeScenarioImpact(scenario: CustomScenarioDef | null): {
  revenueBonusPct: number;
  satisfactionBonus: number;
  reputationBonus: number;
  wearDeltaPct: number;
} {
  if (!scenario) {
    return { revenueBonusPct: 0, satisfactionBonus: 0, reputationBonus: 0, wearDeltaPct: 0 };
  }
  const scareLevel = Math.max(1, Math.min(5, Math.round(finiteNum(scenario.scareLevel, 3))));
  const puzzleLevel = Math.max(1, Math.min(5, Math.round(finiteNum(scenario.puzzleLevel, 3))));
  const fogDensity = Math.max(0, Math.min(3, Math.round(finiteNum(scenario.fogDensity, 1))));
  const balanceBonus = Math.abs(scareLevel - puzzleLevel) <= 1 ? 4 : 1;
  const revenueBonusPct = scareLevel * 3 + puzzleLevel * 2 + fogDensity * 2;
  const satisfactionBonus = balanceBonus + fogDensity;
  const reputationBonus = scareLevel >= 4 && puzzleLevel >= 4 ? 1 : 0;
  const wearDeltaPct = Math.max(0, (scareLevel - 2) * 5 + fogDensity * 3);
  return { revenueBonusPct, satisfactionBonus, reputationBonus, wearDeltaPct };
}

export function getActiveCustomScenario(state: GameState): CustomScenarioDef | null {
  const v11 = state.v11;
  if (!v11?.activeScenarioId) return null;
  return v11.scenarios.find((s) => s.id === v11.activeScenarioId) ?? null;
}

export function saveCustomScenario(
  state: GameState,
  draft: Omit<CustomScenarioDef, 'id' | 'createdAt'> & { id?: string },
): { nextState: GameState; ok: boolean; error?: string; scenario?: CustomScenarioDef } {
  const trimmed = draft.name.trim();
  if (!trimmed) {
    return { nextState: state, ok: false, error: '請輸入自訂劇本名稱' };
  }
  const v11 = migrateV11State(state.v11);
  const id = draft.id ?? `custom_${v11.scenarios.length + 1}_${state.sessionCount}`;
  const existingIdx = v11.scenarios.findIndex((s) => s.id === id);
  if (existingIdx === -1 && v11.scenarios.length >= MAX_CUSTOM_SCENARIOS) {
    return { nextState: state, ok: false, error: `自訂劇本庫已達上限（最多 ${MAX_CUSTOM_SCENARIOS} 組），請先刪除舊劇本` };
  }
  const validMoods = new Set<ScenarioColorMood>(['emerald', 'crimson', 'abyss', 'amber']);
  const mood = validMoods.has(draft.colorMood) ? draft.colorMood : 'emerald';
  const scenario: CustomScenarioDef = {
    id,
    name: trimmed.slice(0, 28),
    scareLevel: Math.max(1, Math.min(5, Math.round(finiteNum(draft.scareLevel, 3)))),
    puzzleLevel: Math.max(1, Math.min(5, Math.round(finiteNum(draft.puzzleLevel, 3)))),
    fogDensity: Math.max(0, Math.min(3, Math.round(finiteNum(draft.fogDensity, 1)))),
    colorMood: mood,
    createdAt: `第 ${state.sessionCount} 場`,
  };
  const nextList =
    existingIdx >= 0
      ? v11.scenarios.map((s, i) => (i === existingIdx ? scenario : s))
      : [...v11.scenarios, scenario];
  return {
    nextState: {
      ...state,
      v11: {
        ...v11,
        scenarios: nextList,
        activeScenarioId: scenario.id,
      },
      consoleState: {
        ...state.consoleState,
        lastActionNote: `已啟用自訂劇本「${scenario.name}」`,
      },
    },
    ok: true,
    scenario,
  };
}

export function setActiveCustomScenario(
  state: GameState,
  scenarioId: string | null,
): GameState {
  const v11 = migrateV11State(state.v11);
  const target = scenarioId ? v11.scenarios.find((s) => s.id === scenarioId) ?? null : null;
  return {
    ...state,
    v11: {
      ...v11,
      activeScenarioId: target ? target.id : null,
    },
    consoleState: {
      ...state.consoleState,
      lastActionNote: target ? `已切換演出劇本：「${target.name}」` : '已恢復標準原版演出劇本',
    },
  };
}

export function deleteCustomScenario(state: GameState, scenarioId: string): GameState {
  const v11 = migrateV11State(state.v11);
  const nextList = v11.scenarios.filter((s) => s.id !== scenarioId);
  return {
    ...state,
    v11: {
      ...v11,
      scenarios: nextList,
      activeScenarioId: v11.activeScenarioId === scenarioId ? null : v11.activeScenarioId,
    },
  };
}

/** v11.0 Smart Fleet Tune-Up: repairs all unlocked venues, resolves all 3D incidents & rests exhausted staff */
export function runFleetTuneUp(
  state: GameState,
): { nextState: GameState; ok: boolean; cost: number; summary: string } {
  const unlocked = Array.isArray(state.unlockedVenues) && state.unlockedVenues.length > 0
    ? state.unlockedVenues
    : ['hospital'];
  const dur: Record<string, number> = { ...(state.venueDurability ?? {}) };
  let repairUnits = 0;
  for (const v of unlocked) {
    const cur = Math.max(0, Math.min(100, finiteNum(dur[v], 100)));
    if (cur < 100) {
      repairUnits += 100 - cur;
    }
  }
  const incidentCount = Math.max(0, state.activeIncidents?.length ?? 0);
  const repairCost = Math.max(0, Math.round(repairUnits * 1.5) + incidentCount * 90);
  if (repairUnits === 0 && incidentCount === 0) {
    return { nextState: state, ok: false, cost: 0, summary: '全館設備皆為 100% 滿狀態，無需檢修' };
  }
  const cash = finiteNum(state.cash, 0);
  if (cash < repairCost) {
    return {
      nextState: state,
      ok: false,
      cost: repairCost,
      summary: `資金不足（總體檢需 $${repairCost.toLocaleString()}）`,
    };
  }
  for (const v of unlocked) {
    dur[v] = 100;
  }
  const nextStaff = (state.staff ?? []).map((s) => {
    const stamina = Math.max(0, Math.min(100, finiteNum(s.stamina, 100)));
    return stamina < 25 ? { ...s, resting: true } : s;
  });
  const v11 = migrateV11State(state.v11);
  const note = `全館總體檢完成：${unlocked.length} 館耐久歸滿、排除 ${incidentCount} 件故障（花費 $${repairCost.toLocaleString()}）`;
  return {
    nextState: {
      ...state,
      cash: cash - repairCost,
      venueDurability: dur,
      activeIncidents: [],
      staff: nextStaff,
      v11: { ...v11, tuneUpCount: v11.tuneUpCount + 1 },
      consoleState: {
        ...state.consoleState,
        lastActionNote: note,
      },
    },
    ok: true,
    cost: repairCost,
    summary: note,
  };
}

export function applyV11SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  if (wasForcedStop) return state;
  const active = getActiveCustomScenario(state);
  if (!active) return state;
  const impact = computeScenarioImpact(active);
  const ticketRevenue = finiteNum(report.ticketRevenue, 0);
  const extraRev = Math.round(ticketRevenue * (impact.revenueBonusPct / 100));
  report.ticketRevenue = ticketRevenue + extraRev;
  report.netProfit = finiteNum(report.netProfit, 0) + extraRev;
  report.satisfaction = Math.max(0, Math.min(100, finiteNum(report.satisfaction, 0) + impact.satisfactionBonus));
  if (impact.reputationBonus > 0) {
    report.reputationAfter = Math.max(0, Math.min(100, finiteNum(report.reputationAfter, 0) + impact.reputationBonus));
    report.reputationDelta = finiteNum(report.reputationDelta, 0) + impact.reputationBonus;
  }
  return {
    ...state,
    cash: finiteNum(state.cash, 0) + extraRev,
    totalEarned: finiteNum(state.totalEarned, 0) + extraRev,
    reputation: Math.max(0, Math.min(100, finiteNum(state.reputation, 0) + impact.reputationBonus)),
  };
}
