import type { GameState, SessionReport } from './types';
import { computeV8Totals } from './v8Systems';

export interface V9TalentDef {
  id: string;
  name: string;
  shardCost: number;
  summary: string;
  revenueBonusPct: number;
  startingCashBonus: number;
  startingRepBonus: number;
  powerCapacityBonusKw: number;
  shardGainBonusPct: number;
}

export interface V9GlobalRivalDef {
  id: string;
  name: string;
  city: string;
  targetScore: number;
  bountyCash: number;
}

export interface V9State {
  ascensionCount: number;
  prestigeShards: number;
  totalShardsEarned: number;
  ownedTalentIds: string[];
  claimedRivalIds: string[];
}

/** 12 permanent cross-run Prestige Talents */
export const V9_TALENTS: V9TalentDef[] = [
  {
    id: 'tal_seed_capital',
    name: '天使輪創始資本',
    shardCost: 2,
    summary: '每次新周目開局額外獲得 +$6,000 起始資金',
    revenueBonusPct: 0,
    startingCashBonus: 6000,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_fame_legacy',
    name: '傳奇口碑遺產',
    shardCost: 2,
    summary: '每次新周目開局額外獲得 +15 起始口碑評價',
    revenueBonusPct: 0,
    startingCashBonus: 0,
    startingRepBonus: 15,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_ticket_aura',
    name: '黃金票價溢價光環',
    shardCost: 3,
    summary: '所有主題館每場門票與結算收益永久 +15%',
    revenueBonusPct: 15,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_grid_core',
    name: '地下變電站永久擴容',
    shardCost: 3,
    summary: '全館配電容量永久免費 +60 kW，無懼極限升級負載',
    revenueBonusPct: 0,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 60,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_shard_magnet',
    name: '星塵萃取增幅器',
    shardCost: 4,
    summary: '每次品牌轉生結算的驚魂星塵產量 +30%',
    revenueBonusPct: 0,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 30,
  },
  {
    id: 'tal_auto_ai_boot',
    name: 'AI 中控開局預載',
    shardCost: 4,
    summary: '每次轉生新周目自動開啟 AI 中控託管並永久收益 +10%',
    revenueBonusPct: 10,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_tycoon_fund',
    name: '家族信託創投金庫',
    shardCost: 5,
    summary: '每次新周目開局再加碼 +$18,000 營運資金',
    revenueBonusPct: 0,
    startingCashBonus: 18000,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_global_ip',
    name: '全球驚悚 IP 授權網',
    shardCost: 6,
    summary: '全館所有場次收益永久再 +25%',
    revenueBonusPct: 25,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_subway_map',
    name: '秘境地鐵勘測藍圖',
    shardCost: 6,
    summary: '新周目開局自帶 3 件廢棄地鐵站線索（直接享 $4,000 折抵）',
    revenueBonusPct: 5,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_zero_grid_limit',
    name: '超導無損供電中樞',
    shardCost: 8,
    summary: '全館配電容量再 +120 kW 且場次收益 +15%',
    revenueBonusPct: 15,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 120,
    shardGainBonusPct: 0,
  },
  {
    id: 'tal_shard_reactor',
    name: '量子星塵倍增核心',
    shardCost: 10,
    summary: '每次品牌轉生結算的驚魂星塵產量再 +50%',
    revenueBonusPct: 0,
    startingCashBonus: 0,
    startingRepBonus: 0,
    powerCapacityBonusKw: 0,
    shardGainBonusPct: 50,
  },
  {
    id: 'tal_apex_crown',
    name: '六維驚魂至尊皇冠',
    shardCost: 15,
    summary: '終極永久加成：全館收益 +50%、開局 +$40,000、口碑 +20',
    revenueBonusPct: 50,
    startingCashBonus: 40000,
    startingRepBonus: 20,
    powerCapacityBonusKw: 80,
    shardGainBonusPct: 25,
  },
];

/** 8 Global Haunted House Conglomerate Rivals */
export const V9_GLOBAL_RIVALS: V9GlobalRivalDef[] = [
  { id: 'rival_08', name: '東京廢校實境社', city: '東京', targetScore: 1200, bountyCash: 3000 },
  { id: 'rival_07', name: '首爾地下密室集團', city: '首爾', targetScore: 3000, bountyCash: 4500 },
  { id: 'rival_06', name: '倫敦霧都古堡劇團', city: '倫敦', targetScore: 6500, bountyCash: 6500 },
  { id: 'rival_05', name: '巴黎地下墓穴文創', city: '巴黎', targetScore: 12000, bountyCash: 9000 },
  { id: 'rival_04', name: '布拉格鍊金迷宮盟', city: '布拉格', targetScore: 22000, bountyCash: 12000 },
  { id: 'rival_03', name: '洛杉磯好萊塢驚悚影業', city: '洛杉磯', targetScore: 40000, bountyCash: 16000 },
  { id: 'rival_02', name: '紐約百老匯暗黑娛樂', city: '紐約', targetScore: 75000, bountyCash: 22000 },
  { id: 'rival_01', name: '維也納百年地下城聯盟', city: '維也納', targetScore: 140000, bountyCash: 30000 },
];

export function createInitialV9State(): V9State {
  return {
    ascensionCount: 0,
    prestigeShards: 0,
    totalShardsEarned: 0,
    ownedTalentIds: [],
    claimedRivalIds: [],
  };
}

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function migrateV9State(raw: Partial<V9State> | undefined): V9State {
  const validTalents = new Set(V9_TALENTS.map((t) => t.id));
  const validRivals = new Set(V9_GLOBAL_RIVALS.map((r) => r.id));
  return {
    ascensionCount: Math.max(0, Number(raw?.ascensionCount ?? 0) || 0),
    prestigeShards: Math.max(0, Number(raw?.prestigeShards ?? 0) || 0),
    totalShardsEarned: Math.max(0, Number(raw?.totalShardsEarned ?? 0) || 0),
    ownedTalentIds: Array.isArray(raw?.ownedTalentIds)
      ? Array.from(new Set(raw.ownedTalentIds.filter((id) => validTalents.has(id))))
      : [],
    claimedRivalIds: Array.isArray(raw?.claimedRivalIds)
      ? Array.from(new Set(raw.claimedRivalIds.filter((id) => validRivals.has(id))))
      : [],
  };
}

export function computeV9TalentBonuses(v9: V9State | undefined): {
  revenueMultiplier: number;
  startingCashBonus: number;
  startingRepBonus: number;
  powerCapacityBonusKw: number;
  shardGainMultiplier: number;
  autoAssistOnBoot: boolean;
  startWithSubwayClues: boolean;
} {
  const owned = new Set(v9?.ownedTalentIds ?? []);
  let revPct = Math.max(0, finiteNum(v9?.ascensionCount ?? 0, 0)) * 25;
  let startingCashBonus = 0;
  let startingRepBonus = 0;
  let powerCapacityBonusKw = 0;
  let shardPct = 0;

  for (const t of V9_TALENTS) {
    if (owned.has(t.id)) {
      revPct += finiteNum(t.revenueBonusPct, 0);
      startingCashBonus += finiteNum(t.startingCashBonus, 0);
      startingRepBonus += finiteNum(t.startingRepBonus, 0);
      powerCapacityBonusKw += finiteNum(t.powerCapacityBonusKw, 0);
      shardPct += finiteNum(t.shardGainBonusPct, 0);
    }
  }

  const revenueMultiplier = Number.isFinite(1 + revPct / 100) ? 1 + revPct / 100 : 1;
  return {
    revenueMultiplier,
    startingCashBonus,
    startingRepBonus,
    powerCapacityBonusKw,
    shardGainMultiplier: Number.isFinite(1 + shardPct / 100) ? 1 + shardPct / 100 : 1,
    autoAssistOnBoot: owned.has('tal_auto_ai_boot'),
    startWithSubwayClues: owned.has('tal_subway_map'),
  };
}

export function computeGlobalEmpireScore(state: GameState): number {
  const v8 = computeV8Totals(state);
  const venuesScore = (state.unlockedVenues?.length ?? 0) * 1800;
  const upgradesScore = (state.purchasedUpgrades?.length ?? 0) * 320 + v8.ownedCount * 450;
  const earnedScore = Math.round(Math.max(0, finiteNum(state.totalEarned, 0)) * 0.25);
  const prestigeScore =
    Math.max(0, finiteNum(state.v9?.ascensionCount ?? 0, 0)) * 12000 +
    Math.max(0, finiteNum(state.v9?.totalShardsEarned ?? 0, 0)) * 800;
  return Math.max(0, venuesScore + upgradesScore + earnedScore + prestigeScore);
}

export function computeGlobalRank(state: GameState): {
  score: number;
  rank: number;
  surpassedCount: number;
} {
  const score = computeGlobalEmpireScore(state);
  const surpassedCount = V9_GLOBAL_RIVALS.filter((r) => score >= r.targetScore).length;
  const rank = Math.max(1, V9_GLOBAL_RIVALS.length + 1 - surpassedCount);
  return { score, rank, surpassedCount };
}

export function estimateAscensionShards(state: GameState): number {
  const v8 = computeV8Totals(state);
  const earned = Math.max(0, finiteNum(state.totalEarned, 0));
  const earnedPart = Math.floor(earned / 15000);
  const venuePart = Math.max(0, (state.unlockedVenues?.length ?? 0) - 1) * 2;
  const upgradePart = Math.floor(v8.ownedCount / 10);
  const baseShards = earnedPart + venuePart + upgradePart;
  if (baseShards <= 0) return 0;
  const bonuses = computeV9TalentBonuses(state.v9);
  const mult = Number.isFinite(bonuses.shardGainMultiplier) ? bonuses.shardGainMultiplier : 1;
  return Math.max(1, Math.round(baseShards * mult));
}

export function canAscend(state: GameState): { allowed: boolean; reason?: string; shards: number } {
  const shards = estimateAscensionShards(state);
  const earned = Math.max(0, finiteNum(state.totalEarned, 0));
  const meetsGate = earned >= 30000 || (state.unlockedVenues?.length ?? 0) >= 4;
  if (!meetsGate || shards <= 0) {
    return {
      allowed: false,
      reason: '需累計營收達 $30,000 或解鎖至少 4 座主題館方可啟動品牌轉生',
      shards,
    };
  }
  return { allowed: true, shards };
}

export function buyV9Talent(
  state: GameState,
  talentId: string,
): { nextState: GameState; ok: boolean; error?: string; talent?: V9TalentDef } {
  const def = V9_TALENTS.find((t) => t.id === talentId);
  if (!def) return { nextState: state, ok: false, error: '找不到該轉生天賦' };
  const v9 = migrateV9State(state.v9);
  const shards = Math.max(0, finiteNum(v9.prestigeShards, 0));
  if (v9.ownedTalentIds.includes(def.id)) {
    return { nextState: state, ok: false, error: '已永久習得此天賦', talent: def };
  }
  if (shards < def.shardCost) {
    return {
      nextState: state,
      ok: false,
      error: `驚魂星塵不足（需 ${def.shardCost} 顆）`,
      talent: def,
    };
  }
  return {
    nextState: {
      ...state,
      v9: {
        ...v9,
        prestigeShards: shards - def.shardCost,
        ownedTalentIds: [...v9.ownedTalentIds, def.id],
      },
    },
    ok: true,
    talent: def,
  };
}

export function claimRivalBounty(
  state: GameState,
  rivalId: string,
): { nextState: GameState; ok: boolean; error?: string; cashGained?: number } {
  const rival = V9_GLOBAL_RIVALS.find((r) => r.id === rivalId);
  if (!rival) return { nextState: state, ok: false, error: '找不到該全球集團資料' };
  const v9 = migrateV9State(state.v9);
  if (v9.claimedRivalIds.includes(rival.id)) {
    return { nextState: state, ok: false, error: '已領取此超越獎金' };
  }
  const score = computeGlobalEmpireScore(state);
  if (!Number.isFinite(score) || score < rival.targetScore) {
    return {
      nextState: state,
      ok: false,
      error: `帝國評分尚未超越 ${rival.name}（需 ${rival.targetScore.toLocaleString()}）`,
    };
  }
  const bounty = Math.max(0, finiteNum(rival.bountyCash, 0));
  return {
    nextState: {
      ...state,
      cash: finiteNum(state.cash, 0) + bounty,
      totalEarned: finiteNum(state.totalEarned, 0) + bounty,
      v9: {
        ...v9,
        claimedRivalIds: [...v9.claimedRivalIds, rival.id],
      },
    },
    ok: true,
    cashGained: bounty,
  };
}

export function applyV9SettlementEffects(
  state: GameState,
  report: SessionReport,
  wasForcedStop: boolean,
): GameState {
  if (wasForcedStop) return state;
  const bonuses = computeV9TalentBonuses(state.v9);
  if (bonuses.revenueMultiplier <= 1.001) return state;
  const ticketRevenue = finiteNum(report.ticketRevenue, 0);
  const extraCash = Math.round(ticketRevenue * (bonuses.revenueMultiplier - 1));
  if (extraCash <= 0) return state;

  report.ticketRevenue = ticketRevenue + extraCash;
  report.netProfit = finiteNum(report.netProfit, 0) + extraCash;
  return {
    ...state,
    cash: finiteNum(state.cash, 0) + extraCash,
    totalEarned: finiteNum(state.totalEarned, 0) + extraCash,
  };
}
