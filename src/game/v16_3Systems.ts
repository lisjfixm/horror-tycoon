import type { GameState, GuestState, SessionReport, VenueThemeId } from './types';
import { addEctoplasmShards, computeMasterySummary, registerShowtimeAction } from './v16_4Systems';

// === v16.3 Phantom Atelier & Director's Mission Core Systems ===

export type DirectorMissionMetric =
  | 'anomalies_captured'
  | 'skills_cast'
  | 'max_combo'
  | 'session_revenue'
  | 'session_satisfaction'
  | 'spotlights_used'
  | 'escorts_used'
  | 'guests_served'
  | 'reputation_target'
  | 'unlocked_venues'
  | 'showtime_chain'
  | 'relics_forged'
  | 'crises_resolved'
  | 'mastery_levels'
  | 'shards_earned'
  | 'showtime_bursts'
  | 'grand_finale_count'
  | 'cathedral_seals';

export interface DirectorMissionTemplate {
  id: string;
  title: string;
  description: string;
  metric: DirectorMissionMetric;
  target: number;
  rewardCash: number;
  rewardRep: number;
  accentHex: string;
}

export interface ActiveDirectorMission {
  templateId: string;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  baseline: number;
}

export interface V16_3State {
  activeMissions: ActiveDirectorMission[];
  completedMissionCount: number;
  missionBonusCashEarned: number;
  spotlightsTriggered: number;
  escortRescues: number;
  missionRerollsUsed: number;
}

export const DIRECTOR_MISSION_CATALOG: DirectorMissionTemplate[] = [
  {
    id: 'mis_anomaly_1',
    title: '靈異初獵',
    description: '於 3D 場景或雷達捕獲 1 處靈異異常',
    metric: 'anomalies_captured',
    target: 1,
    rewardCash: 420,
    rewardRep: 2,
    accentHex: '#c084fc',
  },
  {
    id: 'mis_anomaly_3',
    title: '異象獵手',
    description: '累計捕獲 3 處靈異異常現象',
    metric: 'anomalies_captured',
    target: 3,
    rewardCash: 980,
    rewardRep: 3,
    accentHex: '#a855f7',
  },
  {
    id: 'mis_skill_2',
    title: '節奏大師',
    description: '施放任意 2 次導演戰術技能（Q/Z/X/C）',
    metric: 'skills_cast',
    target: 2,
    rewardCash: 380,
    rewardRep: 1,
    accentHex: '#f59e0b',
  },
  {
    id: 'mis_skill_5',
    title: '總控指揮官',
    description: '累計施放 5 次導演戰術技能',
    metric: 'skills_cast',
    target: 5,
    rewardCash: 920,
    rewardRep: 3,
    accentHex: '#fbbf24',
  },
  {
    id: 'mis_combo_3',
    title: '三連驚嚇波',
    description: '單場達成 3 次以上中控驚嚇連擊',
    metric: 'max_combo',
    target: 3,
    rewardCash: 450,
    rewardRep: 2,
    accentHex: '#f87171',
  },
  {
    id: 'mis_combo_6',
    title: '尖叫交響曲',
    description: '單場達成 6 次以上中控驚嚇連擊',
    metric: 'max_combo',
    target: 6,
    rewardCash: 1050,
    rewardRep: 4,
    accentHex: '#ef4444',
  },
  {
    id: 'mis_spotlight_1',
    title: '爆紅特寫鏡頭',
    description: '點選遊客執行 1 次「特寫直播」互動',
    metric: 'spotlights_used',
    target: 1,
    rewardCash: 360,
    rewardRep: 2,
    accentHex: '#c084fc',
  },
  {
    id: 'mis_escort_1',
    title: '貴賓零翻車護送',
    description: '點選遊客執行 1 次「緊急安全護送」',
    metric: 'escorts_used',
    target: 1,
    rewardCash: 360,
    rewardRep: 2,
    accentHex: '#34d399',
  },
  {
    id: 'mis_sat_78',
    title: '好評口碑夜',
    description: '完成一場滿意度達 78 分以上的結算',
    metric: 'session_satisfaction',
    target: 78,
    rewardCash: 540,
    rewardRep: 2,
    accentHex: '#34d399',
  },
  {
    id: 'mis_rev_900',
    title: '千金票房衝刺',
    description: '單場門票營收突破 $900',
    metric: 'session_revenue',
    target: 900,
    rewardCash: 600,
    rewardRep: 2,
    accentHex: '#fbbf24',
  },
  {
    id: 'mis_guests_10',
    title: '人氣爆棚迎賓',
    description: '再接待 10 位遊客完成探險',
    metric: 'guests_served',
    target: 10,
    rewardCash: 520,
    rewardRep: 2,
    accentHex: '#38bdf8',
  },
  {
    id: 'mis_rep_65',
    title: '口碑衝刺計畫',
    description: '將品牌口碑推升至 65 以上',
    metric: 'reputation_target',
    target: 65,
    rewardCash: 680,
    rewardRep: 2,
    accentHex: '#6ee7b7',
  },
  {
    id: 'mis_showtime_4',
    title: '尖叫高潮連擊',
    description: '將導演狂熱連擊鏈推升至 4 連擊以上',
    metric: 'showtime_chain',
    target: 4,
    rewardCash: 480,
    rewardRep: 2,
    accentHex: '#38bdf8',
  },
  {
    id: 'mis_showtime_burst_1',
    title: '傳奇演出爆發',
    description: '達成 10 連擊觸發 1 次傳奇演出爆發',
    metric: 'showtime_bursts',
    target: 1,
    rewardCash: 960,
    rewardRep: 4,
    accentHex: '#c084fc',
  },
  {
    id: 'mis_relic_1',
    title: '聖物初鍛造',
    description: '於靈異聖物工坊鍛造 1 件靈異聖物',
    metric: 'relics_forged',
    target: 1,
    rewardCash: 620,
    rewardRep: 3,
    accentHex: '#fbbf24',
  },
  {
    id: 'mis_crisis_1',
    title: '危機指揮官',
    description: '妥善化解 1 次午夜突發危機事件',
    metric: 'crises_resolved',
    target: 1,
    rewardCash: 550,
    rewardRep: 3,
    accentHex: '#f59e0b',
  },
  {
    id: 'mis_mastery_2',
    title: '殿堂精通初階',
    description: '累計九館精通總等級達 Lv.2 以上',
    metric: 'mastery_levels',
    target: 2,
    rewardCash: 740,
    rewardRep: 3,
    accentHex: '#34d399',
  },
  {
    id: 'mis_shards_12',
    title: '靈質結晶蒐藏家',
    description: '累計獲得 12 顆以上靈質結晶',
    metric: 'shards_earned',
    target: 12,
    rewardCash: 640,
    rewardRep: 2,
    accentHex: '#a78bfa',
  },
  {
    id: 'mis_grand_finale_1',
    title: '交響終章演出',
    description: '和弦能量滿 100% 並釋放 1 次「終章大合奏 [G]」',
    metric: 'grand_finale_count',
    target: 1,
    rewardCash: 820,
    rewardRep: 4,
    accentHex: '#c084fc',
  },
  {
    id: 'mis_cathedral_seal_2',
    title: '大聖堂印記蒐集',
    description: '解鎖至少 2 枚大聖堂殿堂印記',
    metric: 'cathedral_seals',
    target: 2,
    rewardCash: 760,
    rewardRep: 3,
    accentHex: '#facc15',
  },
];

const VALID_MISSION_IDS = new Set(DIRECTOR_MISSION_CATALOG.map((m) => m.id));

function finiteNonNeg(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function getMissionTemplate(id: string): DirectorMissionTemplate {
  return DIRECTOR_MISSION_CATALOG.find((m) => m.id === id) ?? DIRECTOR_MISSION_CATALOG[0];
}

function readAbsoluteMetric(state: GameState, metric: DirectorMissionMetric, latestReport?: SessionReport): number {
  switch (metric) {
    case 'anomalies_captured':
      return state.v16_2?.anomaliesCaptured ?? 0;
    case 'skills_cast':
      return state.v16_2?.totalSkillsCast ?? 0;
    case 'max_combo':
      return state.consoleState?.comboCount ?? 0;
    case 'session_revenue':
      return latestReport ? latestReport.ticketRevenue : 0;
    case 'session_satisfaction':
      return latestReport ? latestReport.satisfaction : 0;
    case 'spotlights_used':
      return state.v16_3?.spotlightsTriggered ?? 0;
    case 'escorts_used':
      return state.v16_3?.escortRescues ?? 0;
    case 'guests_served':
      return state.totalGuestsServed ?? 0;
    case 'reputation_target':
      return Math.round(state.reputation ?? 0);
    case 'unlocked_venues':
      return (state.unlockedVenues ?? ['hospital']).length;
    case 'showtime_chain':
      return state.v16_4?.bestShowtimeChain ?? 0;
    case 'relics_forged':
      return state.v16_4?.forgedRelicIds?.length ?? 0;
    case 'crises_resolved':
      return state.v16_4?.crisesResolved ?? 0;
    case 'mastery_levels':
      return computeMasterySummary(state).totalLevels;
    case 'shards_earned':
      return state.v16_4?.totalShardsEarned ?? 0;
    case 'showtime_bursts':
      return state.v16_4?.totalShowtimeBursts ?? 0;
    case 'grand_finale_count':
      return state.v16_5?.grandFinaleCount ?? 0;
    case 'cathedral_seals':
      return state.v16_5?.unlockedSealIds?.length ?? 0;
  }
}

function isRelativeMetric(metric: DirectorMissionMetric): boolean {
  return (
    metric === 'anomalies_captured' ||
    metric === 'skills_cast' ||
    metric === 'spotlights_used' ||
    metric === 'escorts_used' ||
    metric === 'guests_served' ||
    metric === 'crises_resolved' ||
    metric === 'showtime_bursts'
  );
}

function pickTwoMissionTemplates(seed: number, excludeIds: string[] = []): DirectorMissionTemplate[] {
  const pool = DIRECTOR_MISSION_CATALOG.filter((m) => !excludeIds.includes(m.id));
  const source = pool.length >= 2 ? pool : DIRECTOR_MISSION_CATALOG;
  const idxA = Math.abs(seed) % source.length;
  const first = source[idxA];
  const rest = source.filter((m) => m.id !== first.id && m.metric !== first.metric);
  const secondPool = rest.length > 0 ? rest : source.filter((m) => m.id !== first.id);
  const idxB = Math.abs(seed * 7 + 3) % secondPool.length;
  return [first, secondPool[idxB]];
}

export function createInitialV16_3State(seed = 1): V16_3State {
  const picked = pickTwoMissionTemplates(seed);
  return {
    activeMissions: picked.map((tpl) => ({
      templateId: tpl.id,
      progress: 0,
      target: tpl.target,
      completed: false,
      claimed: false,
      baseline: 0,
    })),
    completedMissionCount: 0,
    missionBonusCashEarned: 0,
    spotlightsTriggered: 0,
    escortRescues: 0,
    missionRerollsUsed: 0,
  };
}

export function normalizeV16_3State(raw: unknown): V16_3State {
  const base = createInitialV16_3State(1);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;

  if (Array.isArray(obj.activeMissions)) {
    const clean: ActiveDirectorMission[] = [];
    const seen = new Set<string>();
    for (const item of obj.activeMissions) {
      if (clean.length >= 2) break;
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const m = item as Record<string, unknown>;
      if (typeof m.templateId !== 'string' || !VALID_MISSION_IDS.has(m.templateId)) continue;
      if (seen.has(m.templateId)) continue;
      seen.add(m.templateId);
      const tpl = getMissionTemplate(m.templateId);
      const progress = Math.min(tpl.target, finiteNonNeg(m.progress, 0));
      const completed = Boolean(m.completed) || progress >= tpl.target;
      clean.push({
        templateId: tpl.id,
        progress,
        target: tpl.target,
        completed,
        claimed: completed && Boolean(m.claimed),
        baseline: finiteNonNeg(m.baseline, 0),
      });
    }
    if (clean.length > 0) {
      base.activeMissions = clean;
    }
  }

  base.completedMissionCount = Math.round(finiteNonNeg(obj.completedMissionCount, 0));
  base.missionBonusCashEarned = Math.round(finiteNonNeg(obj.missionBonusCashEarned, 0));
  base.spotlightsTriggered = Math.round(finiteNonNeg(obj.spotlightsTriggered, 0));
  base.escortRescues = Math.round(finiteNonNeg(obj.escortRescues, 0));
  base.missionRerollsUsed = Math.round(finiteNonNeg(obj.missionRerollsUsed, 0));
  return base;
}

/** Update live progress of active Director Mission Cards without allocating when unchanged */
export function syncDirectorMissions(state: GameState, latestReport?: SessionReport): V16_3State {
  const cur = state.v16_3 ?? createInitialV16_3State(state.sessionCount + 1);
  let changed = false;

  const nextMissions = cur.activeMissions.map((m) => {
    if (m.claimed) return m;
    const tpl = getMissionTemplate(m.templateId);
    const absVal = readAbsoluteMetric(state, tpl.metric, latestReport);
    const computed = isRelativeMetric(tpl.metric)
      ? Math.max(0, absVal - m.baseline)
      : absVal;
    const nextProg = Math.min(m.target, Math.max(m.progress, Math.round(computed)));
    const nextDone = m.completed || nextProg >= m.target;
    if (nextProg !== m.progress || nextDone !== m.completed) {
      changed = true;
      return { ...m, progress: nextProg, completed: nextDone };
    }
    return m;
  });

  if (!changed) return cur;
  return { ...cur, activeMissions: nextMissions };
}

/** Claim a completed Director Mission Card for instant cash & reputation, and deal a fresh card */
export function claimDirectorMission(state: GameState, templateId: string): GameState {
  const cur = state.v16_3 ?? createInitialV16_3State(state.sessionCount + 1);
  const idx = cur.activeMissions.findIndex((m) => m.templateId === templateId);
  if (idx < 0) return state;
  const targetMission = cur.activeMissions[idx];
  if (!targetMission.completed || targetMission.claimed) return state;

  const tpl = getMissionTemplate(targetMission.templateId);
  const exclude = cur.activeMissions.map((m) => m.templateId);
  const [replacement] = pickTwoMissionTemplates(
    (state.sessionCount + 1) * 13 + cur.completedMissionCount * 5 + idx + 1,
    exclude,
  );

  const nextMissions = cur.activeMissions.map((m, i) => {
    if (i !== idx) return m;
    const absBase = isRelativeMetric(replacement.metric)
      ? readAbsoluteMetric(state, replacement.metric)
      : 0;
    return {
      templateId: replacement.id,
      progress: 0,
      target: replacement.target,
      completed: false,
      claimed: false,
      baseline: absBase,
    };
  });

  const nextState: GameState = {
    ...state,
    cash: state.cash + tpl.rewardCash,
    totalEarned: state.totalEarned + tpl.rewardCash,
    reputation: Math.min(100, state.reputation + tpl.rewardRep),
    consoleState: {
      ...state.consoleState,
      lastActionNote: `導演任務「${tpl.title}」完成領獎 +$${tpl.rewardCash} · 口碑 +${tpl.rewardRep} · 靈質 +4`,
    },
    v16_3: {
      ...cur,
      activeMissions: nextMissions,
      completedMissionCount: cur.completedMissionCount + 1,
      missionBonusCashEarned: cur.missionBonusCashEarned + tpl.rewardCash,
    },
    v16_4: state.v16_4 ? { ...state.v16_4 } : state.v16_4,
  };
  addEctoplasmShards(nextState, 4);
  return nextState;
}

/** Reroll unclaimed Director Mission Cards (free once per session or $120) */
export function rerollDirectorMissions(state: GameState): GameState {
  const cur = state.v16_3 ?? createInitialV16_3State(state.sessionCount + 1);
  const cost = cur.missionRerollsUsed === 0 ? 0 : 120;
  if (state.cash < cost) return state;

  const exclude = cur.activeMissions.map((m) => m.templateId);
  const picked = pickTwoMissionTemplates(
    (state.sessionCount + 3) * 17 + (cur.missionRerollsUsed + 1) * 11,
    exclude,
  );

  const nextMissions: ActiveDirectorMission[] = picked.map((tpl) => ({
    templateId: tpl.id,
    progress: 0,
    target: tpl.target,
    completed: false,
    claimed: false,
    baseline: isRelativeMetric(tpl.metric) ? readAbsoluteMetric(state, tpl.metric) : 0,
  }));

  return {
    ...state,
    cash: state.cash - cost,
    consoleState: {
      ...state.consoleState,
      lastActionNote: cost === 0 ? '已免費刷新本場導演任務卡' : `花費 $${cost} 刷新本場導演任務卡`,
    },
    v16_3: {
      ...cur,
      activeMissions: nextMissions,
      missionRerollsUsed: cur.missionRerollsUsed + 1,
    },
  };
}

/**
 * v16.3 Advanced Guest Inspector Interactions:
 * - spotlight_stream: Viral camera spotlight (extra cash tip on streamer/VIP, +1 combo)
 * - vip_escort_exit: Priority safe escort for panicked/VIP guests (prevents bad review, +1 rep)
 */
export function interactGuestAdvanced(
  state: GameState,
  guestId: string,
  action: 'spotlight_stream' | 'vip_escort_exit',
): GameState {
  const cur = state.v16_3 ?? createInitialV16_3State(state.sessionCount + 1);
  let targetGuest: GuestState | undefined;

  const updateGuest = (g: GuestState): GuestState => {
    if (g.id !== guestId || g.exited) return g;
    targetGuest = g;
    if (action === 'spotlight_stream') {
      return {
        ...g,
        scareCount: g.scareCount + 1,
        satisfactionContrib: Math.min(100, g.satisfactionContrib + 12),
        action: 'photographing',
        actionTimer: 2.0,
      };
    }
    // vip_escort_exit: calm down and safely guide to exit without triggering panic penalty
    return {
      ...g,
      stuckSeconds: 0,
      satisfactionContrib: Math.min(100, g.satisfactionContrib + 14),
      action: 'walking',
      actionTimer: 0,
    };
  };

  const nextHospitalGuests = (state.guests ?? []).map(updateGuest);
  const nextExpansionRuns = { ...(state.expansionRuns ?? {}) };
  if (!targetGuest) {
    for (const [key, run] of Object.entries(nextExpansionRuns)) {
      if (!run) continue;
      const updated = (run.guests ?? []).map(updateGuest);
      if (targetGuest) {
        nextExpansionRuns[key as Exclude<VenueThemeId, 'hospital'>] = { ...run, guests: updated };
        break;
      }
    }
  }

  if (!targetGuest) return state;

  const role = (targetGuest as GuestState & { specialRole?: string }).specialRole;
  const isSpecial = role === 'streamer' || role === 'vip' || targetGuest.boldness >= 75;
  if (action === 'spotlight_stream') {
    const tip = isSpecial ? 240 : 120;
    const nextState: GameState = {
      ...state,
      cash: state.cash + tip,
      totalEarned: state.totalEarned + tip,
      guests: nextHospitalGuests,
      expansionRuns: nextExpansionRuns,
      consoleState: {
        ...state.consoleState,
        comboCount: (state.consoleState?.comboCount ?? 0) + 1,
        comboTimer: Math.max(state.consoleState?.comboTimer ?? 0, 10),
        lastActionNote: `特寫直播鏡頭鎖定 #${guestId.slice(-4)} · 打賞 +$${tip} · 連擊 +1`,
      },
      v16_3: {
        ...cur,
        spotlightsTriggered: cur.spotlightsTriggered + 1,
      },
    };
    nextState.v16_4 = state.v16_4 ? { ...state.v16_4 } : state.v16_4;
    registerShowtimeAction(nextState, 1);
    nextState.v16_4 = state.v16_4 ? { ...state.v16_4 } : state.v16_4;
  registerShowtimeAction(nextState, 1);
  return { ...nextState, v16_3: syncDirectorMissions(nextState) };
  }

  // vip_escort_exit
  const nextState: GameState = {
    ...state,
    reputation: Math.min(100, state.reputation + (isSpecial ? 1.5 : 0.8)),
    guests: nextHospitalGuests,
    expansionRuns: nextExpansionRuns,
    consoleState: {
      ...state.consoleState,
      lastActionNote: `緊急禮賓護送 #${guestId.slice(-4)} 安全脫困 · 口碑防護生效`,
    },
    v16_3: {
      ...cur,
      escortRescues: cur.escortRescues + 1,
    },
  };
  nextState.v16_4 = state.v16_4 ? { ...state.v16_4 } : state.v16_4;
  registerShowtimeAction(nextState, 1);
  return { ...nextState, v16_3: syncDirectorMissions(nextState) };
}

/** Count how many active Director Missions are ready to be claimed */
export function countClaimableMissions(v163: V16_3State | undefined): number {
  if (!v163) return 0;
  return v163.activeMissions.filter((m) => m.completed && !m.claimed).length;
}

/** Map each Codex entry to the most relevant VenueThemeId for one-click "Locate Venue" */
export function getVenueForCodexEntry(codexId: string): VenueThemeId {
  switch (codexId) {
    case 'codex_an_mirror':
      return 'manor';
    case 'codex_an_phone':
      return 'hospital';
    case 'codex_an_chart':
      return 'hospital';
    case 'codex_an_coldspot':
      return 'morgue';
    case 'codex_an_footsteps':
      return 'subway';
    case 'codex_an_musicbox':
      return 'cinema';
    case 'codex_an_breaker':
      return 'lab';
    case 'codex_an_intercom':
      return 'observatory';
    case 'codex_mastery_architect':
      return 'amusement';
    default:
      return 'hospital';
  }
}

/** Accent color hex for each Codex entry crystal badge */
export function getCodexCrystalHex(codexId: string): string {
  switch (codexId) {
    case 'codex_an_mirror': return '#38bdf8';
    case 'codex_an_phone': return '#f59e0b';
    case 'codex_an_chart': return '#f87171';
    case 'codex_an_coldspot': return '#7dd3fc';
    case 'codex_an_footsteps': return '#34d399';
    case 'codex_an_musicbox': return '#c084fc';
    case 'codex_an_breaker': return '#fbbf24';
    case 'codex_an_intercom': return '#6ee7b7';
    case 'codex_guest_streamer': return '#c084fc';
    case 'codex_guest_vip': return '#fbbf24';
    case 'codex_guest_medium': return '#34d399';
    case 'codex_guest_reporter': return '#38bdf8';
    case 'codex_guest_couple': return '#fb7185';
    case 'codex_guest_student': return '#7dd3fc';
    default: return '#34d399';
  }
}
