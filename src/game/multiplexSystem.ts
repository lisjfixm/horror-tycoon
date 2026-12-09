import type { GameState, SessionReport, VenueThemeId } from './types';

export type MultiplexWingId = 'wing_a' | 'wing_b' | 'wing_c';

export interface MultiplexWingDef {
  id: MultiplexWingId;
  code: string;
  name: string;
  subtitle: string;
  doorX: number;
  accentHex: string;
  accentNum: number;
  venues: VenueThemeId[];
}

export interface UsherEscortTierDef {
  level: 0 | 1 | 2 | 3;
  name: string;
  cost: number;
  corridorSpeedMult: number;
  wrongTurnChance: number; // 0..1
  satisfactionBonus: number;
  revenueBonusPct: number;
  summary: string;
}

/** Cinema-style 3-wing multiplex classification (only 3 main doors off Hub Lobby north wall) */
export const MULTIPLEX_WINGS: MultiplexWingDef[] = [
  {
    id: 'wing_a',
    code: 'A 翼',
    name: '醫療與禁區通道',
    subtitle: '西側主門 · 岔路分流至醫院、停屍間與實驗室',
    doorX: -7.8,
    accentHex: '#34d399',
    accentNum: 0x34d399,
    venues: ['hospital', 'morgue', 'lab'],
  },
  {
    id: 'wing_b',
    code: 'B 翼',
    name: '古宅與劇院通道',
    subtitle: '中央主門 · 岔路分流至古宅深院與荒廢老戲院',
    doorX: -3.2,
    accentHex: '#f59e0b',
    accentNum: 0xf59e0b,
    venues: ['manor', 'cinema'],
  },
  {
    id: 'wing_c',
    code: 'C 翼',
    name: '深淵與星界通道',
    subtitle: '東側主門 · 岔路分流至地鐵站、深海郵輪與觀測塔',
    doorX: 1.6,
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    venues: ['subway', 'cruise', 'observatory'],
  },
];

export const USHER_ESCORT_TIERS: UsherEscortTierDef[] = [
  {
    level: 0,
    name: '無領路人員（自行摸索）',
    cost: 0,
    corridorSpeedMult: 0.7,
    wrongTurnChance: 0.35,
    satisfactionBonus: 0,
    revenueBonusPct: 0,
    summary: '遊客領完牌後自行穿越三翼走廊，行進速度較慢（0.70x），且於岔路口有 35% 機率走錯路。',
  },
  {
    level: 1,
    name: 'Lv.1 大廳領路帶位員',
    cost: 1200,
    corridorSpeedMult: 1.15,
    wrongTurnChance: 0.05,
    satisfactionBonus: 1,
    revenueBonusPct: 0,
    summary: '領完牌後派遣 3D 實體工作人員持導覽棒帶隊前往對應分館，走廊速度提升至 1.15x，迷路率降至 5%。',
  },
  {
    level: 2,
    name: 'Lv.2 資深帶位與岔口星光地導',
    cost: 2400,
    corridorSpeedMult: 1.38,
    wrongTurnChance: 0,
    satisfactionBonus: 3,
    revenueBonusPct: 2,
    summary: '三翼岔路口加裝動態星光指引與資深領路員，完全杜絕走錯路（0%），走廊通行速度達 1.38x。',
  },
  {
    level: 3,
    name: 'Lv.3 VIP 專屬極速導覽團隊',
    cost: 4200,
    corridorSpeedMult: 1.65,
    wrongTurnChance: 0,
    satisfactionBonus: 5,
    revenueBonusPct: 6,
    summary: '全程無縫分流帶位，走廊通行速度飆升至 1.65x，場次滿意度 +5、全館門票收益額外 +6%。',
  },
];

export function getWingForVenue(themeId: VenueThemeId): MultiplexWingDef {
  return MULTIPLEX_WINGS.find((w) => w.venues.includes(themeId)) ?? MULTIPLEX_WINGS[0];
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function getUsherEscortTier(level: number | undefined): UsherEscortTierDef {
  const clamped = Math.max(0, Math.min(3, Math.round(level ?? 0))) as 0 | 1 | 2 | 3;
  return USHER_ESCORT_TIERS[clamped];
}

export function upgradeUsherEscort(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string; nextLevel: number } {
  const curLevel = Math.max(0, Math.min(3, Math.round(state.usherEscortLevel ?? 0)));
  if (curLevel >= 3) {
    return { nextState: state, ok: false, error: '大廳領路帶位員已達最高等級 Lv.3', nextLevel: 3 };
  }
  const nextTier = USHER_ESCORT_TIERS[curLevel + 1];
  const cash = finiteNum(state.cash, 0);
  if (cash < nextTier.cost) {
    return {
      nextState: state,
      ok: false,
      error: `資金不足（升級 ${nextTier.name} 需 $${nextTier.cost.toLocaleString()}）`,
      nextLevel: curLevel,
    };
  }
  const note = `已升級 ${nextTier.name}（走廊速度 ${nextTier.corridorSpeedMult}x · 走錯路機率 ${Math.round(nextTier.wrongTurnChance * 100)}%）`;
  return {
    nextState: {
      ...state,
      cash: cash - nextTier.cost,
      usherEscortLevel: nextTier.level,
      consoleState: {
        ...state.consoleState,
        lastActionNote: note,
      },
    },
    ok: true,
    nextLevel: nextTier.level,
  };
}

export function computeWingSynergies(state: GameState): {
  masteredWings: MultiplexWingId[];
  bonusPctPerMasteredWing: number;
  isVenueInMasteredWing: (themeId: VenueThemeId) => boolean;
} {
  const unlocked = new Set(state.unlockedVenues ?? ['hospital']);
  const masteredWings = MULTIPLEX_WINGS.filter((w) =>
    w.venues.every((v) => unlocked.has(v)),
  ).map((w) => w.id);
  return {
    masteredWings,
    bonusPctPerMasteredWing: 10,
    isVenueInMasteredWing: (themeId: VenueThemeId) => {
      const w = getWingForVenue(themeId);
      return masteredWings.includes(w.id);
    },
  };
}

export function triggerEscortSprint(
  state: GameState,
): { nextState: GameState; ok: boolean; note: string } {
  if ((state.usherEscortLevel ?? 0) < 1) {
    return { nextState: state, ok: false, note: '需先升級「Lv.1 大廳領路帶位員」才可啟動領路加速' };
  }
  if ((state.escortSprintCooldown ?? 0) > 0) {
    return { nextState: state, ok: false, note: '領路員衝刺冷卻中' };
  }
  return {
    nextState: {
      ...state,
      escortSprintTimer: 10,
      escortSprintCooldown: 18,
      consoleState: {
        ...state.consoleState,
        lastActionNote: '大廳領路員啟動 10 秒極速帶隊（三翼走廊速度 +40%）',
      },
    },
    ok: true,
    note: '大廳領路員啟動 10 秒極速帶隊',
  };
}

export function computeWingLiveStats(state: GameState): Record<
  MultiplexWingId,
  { guestCount: number; lostCount: number; staffCount: number; mastered: boolean }
> {
  const unlocked = new Set(state.unlockedVenues ?? ['hospital']);
  const out = {} as Record<
    MultiplexWingId,
    { guestCount: number; lostCount: number; staffCount: number; mastered: boolean }
  >;

  for (const w of MULTIPLEX_WINGS) {
    let guestCount = 0;
    let lostCount = 0;
    let staffCount = 0;
    const mainGuests = Array.isArray(state.guests) ? state.guests : [];
    for (const v of w.venues) {
      if (!unlocked.has(v)) continue;
      const list =
        v === 'hospital'
          ? mainGuests.filter((g) => g && !g.exited)
          : (state.expansionRuns?.[v]?.guests.filter((g) => g && !g.exited) ?? []);
      guestCount += list.length;
      lostCount += list.filter((g) => g.action === 'wrong_turn' || g.action === 'stuck').length;
      staffCount += (state.staff ?? []).filter((s) => s && !s.resting && s.assignedVenue === v).length;
    }
    out[w.id] = {
      guestCount,
      lostCount,
      staffCount,
      mastered: w.venues.every((v) => unlocked.has(v)),
    };
  }
  return out;
}

export function rescueLostGuests(
  state: GameState,
): { nextState: GameState; ok: boolean; rescuedCount: number } {
  let rescuedCount = 0;
  const mainGuests = Array.isArray(state.guests) ? state.guests : [];
  const nextGuests = mainGuests.map((g) => {
    if (g && !g.exited && (g.action === 'wrong_turn' || g.action === 'stuck')) {
      rescuedCount += 1;
      return {
        ...g,
        action: 'walking' as const,
        actionTimer: 0,
        satisfactionContrib: Number.isFinite(g.satisfactionContrib) ? g.satisfactionContrib + 1.5 : 1.5,
      };
    }
    return g;
  });

  const nextRuns = { ...(state.expansionRuns ?? {}) };
  for (const [k, run] of Object.entries(nextRuns)) {
    if (!run || !Array.isArray(run.guests)) continue;
    let changed = false;
    const updGuests = run.guests.map((g) => {
      if (g && !g.exited && (g.action === 'wrong_turn' || g.action === 'stuck')) {
        rescuedCount += 1;
        changed = true;
        return { ...g, action: 'walking' as const, actionTimer: 0 };
      }
      return g;
    });
    if (changed) {
      nextRuns[k as keyof typeof nextRuns] = { ...run, guests: updGuests };
    }
  }

  if (rescuedCount === 0) {
    return { nextState: state, ok: false, rescuedCount: 0 };
  }

  return {
    nextState: {
      ...state,
      guests: nextGuests,
      expansionRuns: nextRuns,
      consoleState: {
        ...state.consoleState,
        lastActionNote: `領路員已即時引導 ${rescuedCount} 位迷航遊客回到正確走廊`,
      },
    },
    ok: true,
    rescuedCount,
  };
}

export function setWingFocus(
  state: GameState,
  focus: 'all' | MultiplexWingId,
): GameState {
  const labelMap: Record<'all' | MultiplexWingId, string> = {
    all: '全三翼均衡巡迴',
    wing_a: 'A 翼・醫療禁區重點駐守',
    wing_b: 'B 翼・古宅劇院重點駐守',
    wing_c: 'C 翼・深淵星界重點駐守',
  };
  const safeFocus = focus in labelMap ? focus : 'all';
  return {
    ...state,
    wingFocus: safeFocus,
    consoleState: {
      ...state.consoleState,
      lastActionNote: `領路團隊調度切換：${labelMap[safeFocus]}`,
    },
  };
}


export interface MultiplexVipTierDef {
  level: 0 | 1 | 2 | 3;
  name: string;
  cost: number;
  conversionChance: number;
  bonusPerGuest: number;
  summary: string;
}

export const MULTIPLEX_VIP_TIERS: MultiplexVipTierDef[] = [
  {
    level: 0,
    name: '未啟用多翼聯票',
    cost: 0,
    conversionChance: 0,
    bonusPerGuest: 0,
    summary: '遊客單次僅體驗單一主題翼；解鎖多翼 VIP 聯票後可於離場前加購跨翼體驗。',
  },
  {
    level: 1,
    name: 'Lv.1 雙翼探索聯票',
    cost: 1600,
    conversionChance: 0.15,
    bonusPerGuest: 180,
    summary: '已解鎖至少兩座通道翼時，15% 完場遊客會加購跨翼聯票（每人額外 +$180）。',
  },
  {
    level: 2,
    name: 'Lv.2 三翼尊榮通行證',
    cost: 3200,
    conversionChance: 0.3,
    bonusPerGuest: 310,
    summary: '強化大廳數位看板導購，30% 完場遊客加購跨翼通行證（每人額外 +$310）。',
  },
  {
    level: 3,
    name: 'Lv.3 全館無限極速 VIP 卡',
    cost: 5400,
    conversionChance: 0.45,
    bonusPerGuest: 460,
    summary: '頂級影城式聯票體驗！45% 完場遊客觸發跨翼連刷（每人額外 +$460）。',
  },
];

export function getMultiplexVipTier(level: number | undefined): MultiplexVipTierDef {
  const clamped = Math.max(0, Math.min(3, Math.round(level ?? 0))) as 0 | 1 | 2 | 3;
  return MULTIPLEX_VIP_TIERS[clamped];
}

export function upgradeMultiplexVipPass(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string; nextLevel: number } {
  const curLevel = Math.max(0, Math.min(3, Math.round(state.multiplexVipPassLevel ?? 0)));
  if (curLevel >= 3) {
    return { nextState: state, ok: false, error: '多翼 VIP 聯票已達最高等級 Lv.3', nextLevel: 3 };
  }
  const nextTier = MULTIPLEX_VIP_TIERS[curLevel + 1];
  const cash = finiteNum(state.cash, 0);
  if (cash < nextTier.cost) {
    return {
      nextState: state,
      ok: false,
      error: `資金不足（升級 ${nextTier.name} 需 $${nextTier.cost.toLocaleString()}）`,
      nextLevel: curLevel,
    };
  }
  return {
    nextState: {
      ...state,
      cash: cash - nextTier.cost,
      multiplexVipPassLevel: nextTier.level,
      consoleState: {
        ...state.consoleState,
        lastActionNote: `已升級 ${nextTier.name}（跨翼轉換率 ${Math.round(nextTier.conversionChance * 100)}% · 每位 +$${nextTier.bonusPerGuest}）`,
      },
    },
    ok: true,
    nextLevel: nextTier.level,
  };
}

export interface WingDiagnosticItem {
  wingId: MultiplexWingId;
  code: string;
  guestCount: number;
  lostCount: number;
  status: '順暢' | '繁忙' | '迷航風險高';
}

export function computeMultiplexDiagnostics(state: GameState): {
  wings: WingDiagnosticItem[];
  recommendedFocus: 'all' | MultiplexWingId;
  efficiencyPct: number;
  lostTotal: number;
  activeWingCount: number;
} {
  const live = computeWingLiveStats(state);
  const unlocked = new Set(state.unlockedVenues ?? ['hospital']);
  const escortTier = getUsherEscortTier(state.usherEscortLevel);

  let lostTotal = 0;
  let guestTotal = 0;
  let activeWingCount = 0;
  let busiestWing: MultiplexWingId = 'wing_a';
  let busiestScore = -1;

  const wings: WingDiagnosticItem[] = MULTIPLEX_WINGS.map((w) => {
    const st = live[w.id];
    const hasUnlocked = w.venues.some((v) => unlocked.has(v));
    if (hasUnlocked) activeWingCount += 1;
    lostTotal += st.lostCount;
    guestTotal += st.guestCount;
    const score = st.guestCount + st.lostCount * 3;
    if (hasUnlocked && score > busiestScore) {
      busiestScore = score;
      busiestWing = w.id;
    }
    const status: WingDiagnosticItem['status'] =
      st.lostCount > 0 ? '迷航風險高' : st.guestCount >= 5 ? '繁忙' : '順暢';
    return {
      wingId: w.id,
      code: w.code,
      guestCount: st.guestCount,
      lostCount: st.lostCount,
      status,
    };
  });

  const recommendedFocus: 'all' | MultiplexWingId =
    busiestScore >= 2 ? busiestWing : 'all';

  const baseEff = 58 + escortTier.level * 14 - Math.min(25, lostTotal * 8);
  const efficiencyPct = Math.max(25, Math.min(100, Math.round(baseEff)));

  return {
    wings,
    recommendedFocus,
    efficiencyPct,
    lostTotal,
    activeWingCount,
  };
}

export function optimizeMultiplexFlow(
  state: GameState,
): { nextState: GameState; note: string; rescuedCount: number; sprintTriggered: boolean } {
  let working = state;
  const rescued = rescueLostGuests(working);
  if (rescued.ok) {
    working = rescued.nextState;
  }
  const diag = computeMultiplexDiagnostics(working);
  working = setWingFocus(working, diag.recommendedFocus);

  let sprintTriggered = false;
  if ((working.usherEscortLevel ?? 0) >= 1 && (working.escortSprintCooldown ?? 0) <= 0) {
    const sp = triggerEscortSprint(working);
    if (sp.ok) {
      working = sp.nextState;
      sprintTriggered = true;
    }
  }

  const focusName =
    diag.recommendedFocus === 'all'
      ? '全三翼巡迴'
      : MULTIPLEX_WINGS.find((w) => w.id === diag.recommendedFocus)?.code ?? diag.recommendedFocus;

  const note = `智慧分流優化完成：駐守設為「${focusName}」${
    rescued.rescuedCount > 0 ? ` · 救援 ${rescued.rescuedCount} 位迷航客` : ''
  }${sprintTriggered ? ' · 已啟動領路極速衝刺' : ''}`;

  return {
    nextState: {
      ...working,
      consoleState: {
        ...working.consoleState,
        lastActionNote: note,
      },
    },
    note,
    rescuedCount: rescued.rescuedCount,
    sprintTriggered,
  };
}

export function applyMultiplexSettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  if (wasForcedStop) return state;
  const tier = getUsherEscortTier(state.usherEscortLevel);
  const syn = computeWingSynergies(state);
  const venueId = report.venueTheme ?? 'hospital';
  const wingBonusPct = syn.isVenueInMasteredWing(venueId) ? syn.bonusPctPerMasteredWing : 0;
  const wingSatBonus = wingBonusPct > 0 ? 2 : 0;

  const focusMatch =
    state.wingFocus &&
    state.wingFocus !== 'all' &&
    getWingForVenue(venueId).id === state.wingFocus;
  const focusBonusPct = focusMatch ? 4 : 0;
  const totalPct = tier.revenueBonusPct + wingBonusPct + focusBonusPct;
  const totalSat = tier.satisfactionBonus + wingSatBonus;
  const unlocked = new Set(state.unlockedVenues ?? ['hospital']);
  const activeWings = MULTIPLEX_WINGS.filter((w) => w.venues.some((v) => unlocked.has(v))).length;
  const vipTier = getMultiplexVipTier(state.multiplexVipPassLevel);
  const groupSize = Math.max(0, Math.round(finiteNum(report.groupSize, 0)));
  const vipConversions =
    vipTier.level > 0 && activeWings >= 2 && groupSize > 0
      ? Math.max(1, Math.round(groupSize * vipTier.conversionChance))
      : 0;
  const vipBonusRev = vipConversions * vipTier.bonusPerGuest;

  if (totalPct === 0 && totalSat === 0 && vipBonusRev === 0) return state;

  const ticketRevenue = finiteNum(report.ticketRevenue, 0);
  const extraRev = Math.round(ticketRevenue * (totalPct / 100)) + vipBonusRev;
  report.ticketRevenue = ticketRevenue + extraRev;
  report.netProfit = finiteNum(report.netProfit, 0) + extraRev;
  report.satisfaction = Math.max(0, Math.min(100, finiteNum(report.satisfaction, 0) + totalSat));

  return {
    ...state,
    cash: finiteNum(state.cash, 0) + extraRev,
    totalEarned: finiteNum(state.totalEarned, 0) + extraRev,
    vipPassConversions: Math.max(0, Math.round(finiteNum(state.vipPassConversions ?? 0, 0))) + vipConversions,
  };
}
