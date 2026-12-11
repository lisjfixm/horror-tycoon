import type { GameState, SessionReport } from './types';
import { addEctoplasmShards, registerShowtimeAction } from './v16_4Systems';
import { addHarmonyCharge } from './v16_5Systems';
import { computeActiveResonances } from './v16_7Systems';

// === v16.8 Phantom Prestige & Nocturne Arcade Core Systems ===

export type NocturneFestivalId =
  | 'fest_standard_night'
  | 'fest_crimson_masquerade'
  | 'fest_neon_cyber_rave'
  | 'fest_occult_seance'
  | 'fest_director_gala';

export interface NocturneFestivalDef {
  id: NocturneFestivalId;
  name: string;
  subtitle: string;
  accentHex: string;
  accentNum: number;
  revenueBonusPct: number;
  satisfactionBonus: number;
  powerSavePct: number;
  extraShardsOnSettle: number;
  harmonyRateBonus: number;
  description: string;
  requiresPrestige?: boolean;
}

export interface EmpireLegendRankInfo {
  rankIndex: number; // 1..8
  title: string;
  score: number;
  nextScore: number | null;
  revenueBonusPct: number;
  accentHex: string;
}

export interface V16_8State {
  activeFestival: NocturneFestivalId;
  overdriveTimer: number; // seconds remaining (max 24s)
  overdriveCount: number;
  festivalSessionsCompleted: number;
}

export const NOCTURNE_FESTIVALS: NocturneFestivalDef[] = [
  {
    id: 'fest_standard_night',
    name: '常規午夜場',
    subtitle: '經典營運 · 零負擔',
    accentHex: '#34d399',
    accentNum: 0x34d399,
    revenueBonusPct: 0,
    satisfactionBonus: 1,
    powerSavePct: 2,
    extraShardsOnSettle: 0,
    harmonyRateBonus: 0,
    description: '標準午夜開放節奏：滿意度 +1、配電節能 -2%。',
  },
  {
    id: 'fest_crimson_masquerade',
    name: '緋紅假面舞會',
    subtitle: 'VIP 盛裝 · 口碑飆升',
    accentHex: '#fb7185',
    accentNum: 0xfb7185,
    revenueBonusPct: 14,
    satisfactionBonus: 3,
    powerSavePct: 0,
    extraShardsOnSettle: 0,
    harmonyRateBonus: 0.15,
    description: '高規格主題假面舞會：票房 +14%、滿意度 +3、和弦充能 +15%。',
  },
  {
    id: 'fest_neon_cyber_rave',
    name: '霓虹賽博夜場',
    subtitle: '潮流電音 · 高效省電',
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    revenueBonusPct: 11,
    satisfactionBonus: 2,
    powerSavePct: 10,
    extraShardsOnSettle: 0,
    harmonyRateBonus: 0.1,
    description: '數位光影賽博派對：票房 +11%、配電負載 -10%、滿意度 +2。',
  },
  {
    id: 'fest_occult_seance',
    name: '秘術降靈之夜',
    subtitle: '靈質爆發 · 聖物專場',
    accentHex: '#c084fc',
    accentNum: 0xc084fc,
    revenueBonusPct: 8,
    satisfactionBonus: 1,
    powerSavePct: 0,
    extraShardsOnSettle: 3,
    harmonyRateBonus: 0.2,
    description: '深淵降靈儀式專場：結算額外萃取 +3 靈質結晶、票房 +8%、充能 +20%。',
  },
  {
    id: 'fest_director_gala',
    name: '總監榮耀盛典',
    subtitle: '傳奇慶典 · 頂級收益',
    accentHex: '#facc15',
    accentNum: 0xfacc15,
    revenueBonusPct: 20,
    satisfactionBonus: 4,
    powerSavePct: 4,
    extraShardsOnSettle: 1,
    harmonyRateBonus: 0.2,
    description: '全館級榮耀盛典（需解鎖 2+ 館或擊破 1 次裂隙首領）：票房 +20%、滿意度 +4、靈質 +1。',
    requiresPrestige: true,
  },
];

export const LEGEND_RANK_TIERS: { minScore: number; title: string; accentHex: string }[] = [
  { minScore: 0, title: '見習館長', accentHex: '#94a3b8' },
  { minScore: 6, title: '夜幕策展人', accentHex: '#34d399' },
  { minScore: 14, title: '驚魂建築師', accentHex: '#38bdf8' },
  { minScore: 24, title: '九館總監', accentHex: '#60a5fa' },
  { minScore: 36, title: '裂隙征服者', accentHex: '#fb7185' },
  { minScore: 50, title: '交響指揮家', accentHex: '#c084fc' },
  { minScore: 68, title: '大聖堂宗師', accentHex: '#fbbf24' },
  { minScore: 90, title: '永夜傳奇帝王', accentHex: '#facc15' },
];

export const OVERDRIVE_SHARD_COST = 6;
export const OVERDRIVE_DURATION_SEC = 24;

const VALID_FESTIVALS = new Set<string>(NOCTURNE_FESTIVALS.map((f) => f.id));

function finiteNonNeg(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function getNocturneFestivalDef(id: NocturneFestivalId | undefined): NocturneFestivalDef {
  return NOCTURNE_FESTIVALS.find((f) => f.id === id) ?? NOCTURNE_FESTIVALS[0];
}

export function createInitialV16_8State(): V16_8State {
  return {
    activeFestival: 'fest_standard_night',
    overdriveTimer: 0,
    overdriveCount: 0,
    festivalSessionsCompleted: 0,
  };
}

export function normalizeV16_8State(raw: unknown): V16_8State {
  const base = createInitialV16_8State();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;
  const activeFestival: NocturneFestivalId =
    typeof obj.activeFestival === 'string' && VALID_FESTIVALS.has(obj.activeFestival)
      ? (obj.activeFestival as NocturneFestivalId)
      : base.activeFestival;
  return {
    activeFestival,
    overdriveTimer: Math.min(40, finiteNonNeg(obj.overdriveTimer, 0)),
    overdriveCount: Math.floor(finiteNonNeg(obj.overdriveCount, 0)),
    festivalSessionsCompleted: Math.floor(finiteNonNeg(obj.festivalSessionsCompleted, 0)),
  };
}

export function canSelectFestival(state: GameState, festivalId: NocturneFestivalId): { ok: boolean; reason?: string } {
  const def = NOCTURNE_FESTIVALS.find((f) => f.id === festivalId);
  if (!def) return { ok: false, reason: '無效的永夜節慶主題。' };
  if (def.requiresPrestige) {
    const unlockedVenues = state.unlockedVenues?.length ?? 1;
    const riftDefeated = state.v16_6?.riftBossesDefeated ?? 0;
    if (unlockedVenues < 2 && riftDefeated < 1) {
      return { ok: false, reason: '需解鎖至少 2 座分館或擊破 1 次裂隙首領方可舉辦總監榮耀盛典。' };
    }
  }
  return { ok: true };
}

export function setNocturneFestival(state: GameState, festivalId: NocturneFestivalId): { ok: boolean; message: string } {
  if (!state.v16_8) state.v16_8 = createInitialV16_8State();
  const gate = canSelectFestival(state, festivalId);
  if (!gate.ok) return { ok: false, message: gate.reason ?? '無法切換節慶主題。' };
  state.v16_8.activeFestival = festivalId;
  const def = getNocturneFestivalDef(festivalId);
  const msg = `已切換永夜節慶：「${def.name}」（${def.subtitle}）`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function triggerPhantomOverdrive(state: GameState): { ok: boolean; message: string } {
  if (!state.v16_8) state.v16_8 = createInitialV16_8State();
  if (state.v16_8.overdriveTimer > 0) {
    return { ok: false, message: `靈質超頻正在生效中（剩餘 ${Math.ceil(state.v16_8.overdriveTimer)}s）。` };
  }
  const shards = state.v16_4?.ectoplasmShards ?? 0;
  if (shards < OVERDRIVE_SHARD_COST) {
    return { ok: false, message: `靈質結晶不足（需 ${OVERDRIVE_SHARD_COST} 顆，目前 ${shards} 顆）。` };
  }
  state.v16_4.ectoplasmShards = Math.max(0, shards - OVERDRIVE_SHARD_COST);
  state.v16_8.overdriveTimer = OVERDRIVE_DURATION_SEC;
  state.v16_8.overdriveCount += 1;
  addHarmonyCharge(state, 15);
  registerShowtimeAction(state, 2);
  const msg = `靈質超頻啟動！24 秒全館票房 +40%、充能 +25%，並立即獲得 +15 和弦與 +2 狂熱連擊！`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function computeEmpireLegendRank(state: GameState): EmpireLegendRankInfo {
  const venues = Math.max(0, (state.unlockedVenues?.length ?? 1) - 1) * 4;
  const relics = (state.v16_4?.forgedRelicIds?.length ?? 0) * 3;
  const seals = (state.v16_5?.unlockedSealIds?.length ?? 0) * 3;
  const rifts = (state.v16_6?.riftBossesDefeated ?? 0) * 4;
  const contracts = (state.v16_6?.wingContractsCompleted ?? 0) * 3;
  const bounties = (state.v16_7?.claimedBountyIds?.length ?? 0) * 3;
  const resonances = computeActiveResonances(state).activeIds.length * 2;
  const overdrives = Math.min(10, (state.v16_8?.overdriveCount ?? 0) * 2);

  const score = venues + relics + seals + rifts + contracts + bounties + resonances + overdrives;

  let rankIdx = 0;
  for (let i = 0; i < LEGEND_RANK_TIERS.length; i++) {
    if (score >= LEGEND_RANK_TIERS[i].minScore) rankIdx = i;
  }
  const tier = LEGEND_RANK_TIERS[rankIdx];
  const nextTier = LEGEND_RANK_TIERS[rankIdx + 1] ?? null;

  return {
    rankIndex: rankIdx + 1,
    title: tier.title,
    score,
    nextScore: nextTier ? nextTier.minScore : null,
    revenueBonusPct: rankIdx * 2, // 0% .. +14%
    accentHex: tier.accentHex,
  };
}

export function tickV16_8Systems(state: GameState, dt: number): void {
  if (!state.v16_8) state.v16_8 = createInitialV16_8State();
  const safeDt = Math.max(0, Math.min(2, Number.isFinite(dt) ? dt : 0));
  if (state.v16_8.overdriveTimer > 0) {
    state.v16_8.overdriveTimer = Math.max(0, state.v16_8.overdriveTimer - safeDt);
    if (state.venueStatus === 'running') {
      // Extra harmony trickle during Overdrive
      addHarmonyCharge(state, safeDt * 0.9);
    }
  }
  // Festival passive harmony trickle
  if (state.venueStatus === 'running') {
    const fest = getNocturneFestivalDef(state.v16_8.activeFestival);
    if (fest.harmonyRateBonus > 0) {
      addHarmonyCharge(state, safeDt * fest.harmonyRateBonus * 1.4);
    }
  }
}

export function applyV16_8SettlementEffects(state: GameState, report: SessionReport): SessionReport {
  if (!state.v16_8) state.v16_8 = createInitialV16_8State();
  const fest = getNocturneFestivalDef(state.v16_8.activeFestival);
  const rank = computeEmpireLegendRank(state);
  const overdrivePct = state.v16_8.overdriveTimer > 0 ? 40 : 0;

  const totalPct = fest.revenueBonusPct + rank.revenueBonusPct + overdrivePct;
  const baseRev = Math.max(0, Math.round(report.ticketRevenue));
  const extraRev = Math.round(baseRev * (totalPct / 100));

  if (!report.wasForcedStop && fest.extraShardsOnSettle > 0) {
    addEctoplasmShards(state, fest.extraShardsOnSettle);
  }
  if (!report.wasForcedStop && fest.id !== 'fest_standard_night') {
    state.v16_8.festivalSessionsCompleted += 1;
  }

  return {
    ...report,
    ticketRevenue: report.ticketRevenue + extraRev,
    netProfit: report.netProfit + extraRev,
    satisfaction: Math.min(100, report.satisfaction + fest.satisfactionBonus),
  };
}
