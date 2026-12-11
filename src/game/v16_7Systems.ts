import type { GameState, SessionReport } from './types';
import { addEctoplasmShards, computeMasterySummary } from './v16_4Systems';

// === v16.7 Phantom Resonance & Grand Concourse Core Systems ===

export interface ResonanceSynergyDef {
  id: string;
  title: string;
  conditionText: string;
  accentHex: string;
  revenueBonusPct: number;
  satisfactionBonus: number;
  powerSavePct: number;
  isActive: (state: GameState) => boolean;
}

export interface DirectorBountyDef {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  rewardShards: number;
  rewardRep: number;
  accentHex: string;
  check: (state: GameState) => boolean;
}

export interface V16_7State {
  claimedBountyIds: string[];
  peakResonanceCount: number;
  totalBountyCashEarned: number;
}

export const PHANTOM_RESONANCES: ResonanceSynergyDef[] = [
  {
    id: 'res_crimson_overture',
    title: '血月特映共鳴',
    conditionText: '啟用「午夜特映」排程或演奏「血月協奏」',
    accentHex: '#fb7185',
    revenueBonusPct: 4,
    satisfactionBonus: 1,
    powerSavePct: 2,
    isActive: (s) => Boolean(s.v16_6?.schedule?.enabled) || s.v16_5?.activeMovement === 'blood_moon_concerto',
  },
  {
    id: 'res_void_relic_forge',
    title: '虛空聖物共鳴',
    conditionText: '已鍛造至少 2 件靈異聖物或演奏「虛空安魂」',
    accentHex: '#c084fc',
    revenueBonusPct: 4,
    satisfactionBonus: 1,
    powerSavePct: 2,
    isActive: (s) => (s.v16_4?.forgedRelicIds?.length ?? 0) >= 2 || s.v16_5?.activeMovement === 'void_requiem',
  },
  {
    id: 'res_rift_hunter_surge',
    title: '裂隙獵手共鳴',
    conditionText: '累計擊破至少 1 次裂隙首領或狂熱連擊達 4+',
    accentHex: '#38bdf8',
    revenueBonusPct: 5,
    satisfactionBonus: 1,
    powerSavePct: 2,
    isActive: (s) => (s.v16_6?.riftBossesDefeated ?? 0) >= 1 || (s.v16_4?.showtimeChain ?? 0) >= 4,
  },
  {
    id: 'res_tri_wing_harmony',
    title: '三翼協同共鳴',
    conditionText: '已接取三翼同步合約且電力節能優化啟用',
    accentHex: '#34d399',
    revenueBonusPct: 4,
    satisfactionBonus: 2,
    powerSavePct: 3,
    isActive: (s) => Boolean(s.v16_6?.activeWingContractId) && (s.v16_5?.activeMovement === 'cyber_neon_fugue' || s.v16_5?.activeMovement === 'serene_overture'),
  },
  {
    id: 'res_velvet_prestige',
    title: '殿堂口碑共鳴',
    conditionText: '九館精通總等級達 Lv.3+ 或演奏「貴賓圓舞」',
    accentHex: '#fbbf24',
    revenueBonusPct: 4,
    satisfactionBonus: 2,
    powerSavePct: 1,
    isActive: (s) => computeMasterySummary(s).totalLevels >= 3 || s.v16_5?.activeMovement === 'vip_waltz',
  },
  {
    id: 'res_cathedral_crescendo',
    title: '大聖堂終章共鳴',
    conditionText: '終章大合奏演奏中，或已解鎖 3 枚以上殿堂印記',
    accentHex: '#facc15',
    revenueBonusPct: 6,
    satisfactionBonus: 2,
    powerSavePct: 3,
    isActive: (s) => (s.v16_5?.grandFinaleTimer ?? 0) > 0 || (s.v16_5?.unlockedSealIds?.length ?? 0) >= 3,
  },
];

export const DIRECTOR_BOUNTIES: DirectorBountyDef[] = [
  {
    id: 'bounty_first_schedule',
    title: '午夜特映首映禮',
    description: '啟用「午夜特映」三段式自動劇目排程',
    rewardCash: 650,
    rewardShards: 4,
    rewardRep: 2,
    accentHex: '#34d399',
    check: (s) => Boolean(s.v16_6?.schedule?.enabled),
  },
  {
    id: 'bounty_first_rift',
    title: '裂隙破盾先鋒',
    description: '成功擊破 1 次 3D 裂隙首領核心',
    rewardCash: 900,
    rewardShards: 6,
    rewardRep: 3,
    accentHex: '#fb7185',
    check: (s) => (s.v16_6?.riftBossesDefeated ?? 0) >= 1,
  },
  {
    id: 'bounty_smart_maestro',
    title: '智慧指揮官',
    description: '執行至少 1 次「一鍵智慧優化」',
    rewardCash: 450,
    rewardShards: 3,
    rewardRep: 1,
    accentHex: '#38bdf8',
    check: (s) => (s.v16_5?.smartOptimizeCount ?? 0) >= 1,
  },
  {
    id: 'bounty_first_finale',
    title: '終章大合奏首演',
    description: '釋放至少 1 次「終章大合奏 [G]」',
    rewardCash: 1100,
    rewardShards: 6,
    rewardRep: 4,
    accentHex: '#c084fc',
    check: (s) => (s.v16_5?.grandFinaleCount ?? 0) >= 1,
  },
  {
    id: 'bounty_wing_contractor',
    title: '三翼合約履約者',
    description: '累計達成至少 1 筆三翼同步營運合約',
    rewardCash: 1250,
    rewardShards: 5,
    rewardRep: 3,
    accentHex: '#60a5fa',
    check: (s) => (s.v16_6?.wingContractsCompleted ?? 0) >= 1,
  },
  {
    id: 'bounty_triple_resonance',
    title: '三重共鳴指揮家',
    description: '同時啟動至少 3 組「幻影共鳴矩陣」',
    rewardCash: 1400,
    rewardShards: 7,
    rewardRep: 4,
    accentHex: '#fbbf24',
    check: (s) => computeActiveResonances(s).activeIds.length >= 3,
  },
  {
    id: 'bounty_relic_artisan',
    title: '聖物共鳴宗師',
    description: '累計鍛造至少 4 件靈異聖物',
    rewardCash: 1600,
    rewardShards: 8,
    rewardRep: 4,
    accentHex: '#a78bfa',
    check: (s) => (s.v16_4?.forgedRelicIds?.length ?? 0) >= 4,
  },
  {
    id: 'bounty_grand_concourse',
    title: '大廳盛景傳奇',
    description: '累計擊破 3 次裂隙首領且解鎖 4 枚以上殿堂印記',
    rewardCash: 2500,
    rewardShards: 12,
    rewardRep: 6,
    accentHex: '#facc15',
    check: (s) => (s.v16_6?.riftBossesDefeated ?? 0) >= 3 && (s.v16_5?.unlockedSealIds?.length ?? 0) >= 4,
  },
];

const VALID_BOUNTY_IDS = new Set<string>(DIRECTOR_BOUNTIES.map((b) => b.id));

function finiteNonNeg(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function createInitialV16_7State(): V16_7State {
  return {
    claimedBountyIds: [],
    peakResonanceCount: 0,
    totalBountyCashEarned: 0,
  };
}

export function normalizeV16_7State(raw: unknown): V16_7State {
  const base = createInitialV16_7State();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;
  const claimedSet = new Set<string>();
  if (Array.isArray(obj.claimedBountyIds)) {
    for (const id of obj.claimedBountyIds) {
      if (typeof id === 'string' && VALID_BOUNTY_IDS.has(id)) {
        claimedSet.add(id);
      }
    }
  }
  return {
    claimedBountyIds: Array.from(claimedSet),
    peakResonanceCount: Math.min(PHANTOM_RESONANCES.length, Math.floor(finiteNonNeg(obj.peakResonanceCount, 0))),
    totalBountyCashEarned: Math.floor(finiteNonNeg(obj.totalBountyCashEarned, 0)),
  };
}

export function computeActiveResonances(state: GameState): {
  activeIds: string[];
  revenueBonusPct: number;
  satisfactionBonus: number;
  powerSavePct: number;
} {
  const activeIds: string[] = [];
  let revenueBonusPct = 0;
  let satisfactionBonus = 0;
  let powerSavePct = 0;
  for (const r of PHANTOM_RESONANCES) {
    if (r.isActive(state)) {
      activeIds.push(r.id);
      revenueBonusPct += r.revenueBonusPct;
      satisfactionBonus += r.satisfactionBonus;
      powerSavePct += r.powerSavePct;
    }
  }
  return {
    activeIds,
    revenueBonusPct: Math.min(32, revenueBonusPct),
    satisfactionBonus: Math.min(10, satisfactionBonus),
    powerSavePct: Math.min(15, powerSavePct),
  };
}

export function countClaimableBounties(state: GameState): number {
  const claimed = new Set(state.v16_7?.claimedBountyIds ?? []);
  let count = 0;
  for (const b of DIRECTOR_BOUNTIES) {
    if (!claimed.has(b.id) && b.check(state)) count += 1;
  }
  return count;
}

export function claimDirectorBounty(state: GameState, bountyId: string): { ok: boolean; message: string } {
  if (!state.v16_7) state.v16_7 = createInitialV16_7State();
  const def = DIRECTOR_BOUNTIES.find((b) => b.id === bountyId);
  if (!def) return { ok: false, message: '找不到指定的總監懸賞項目。' };
  if (state.v16_7.claimedBountyIds.includes(def.id)) {
    return { ok: false, message: `「${def.title}」懸賞已領取。` };
  }
  if (!def.check(state)) {
    return { ok: false, message: `尚未達成「${def.title}」懸賞條件。` };
  }
  state.v16_7.claimedBountyIds = [...state.v16_7.claimedBountyIds, def.id];
  state.v16_7.totalBountyCashEarned += def.rewardCash;
  state.cash += def.rewardCash;
  state.reputation = Math.min(100, state.reputation + def.rewardRep);
  addEctoplasmShards(state, def.rewardShards);
  const msg = `領取總監懸賞「${def.title}」：+$${def.rewardCash}、+${def.rewardShards} 靈質、+${def.rewardRep} 口碑！`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function claimAllReadyBounties(state: GameState): { claimedCount: number; message: string } {
  if (!state.v16_7) state.v16_7 = createInitialV16_7State();
  let claimedCount = 0;
  let cashGain = 0;
  let shardGain = 0;
  for (const b of DIRECTOR_BOUNTIES) {
    if (!state.v16_7.claimedBountyIds.includes(b.id) && b.check(state)) {
      const res = claimDirectorBounty(state, b.id);
      if (res.ok) {
        claimedCount += 1;
        cashGain += b.rewardCash;
        shardGain += b.rewardShards;
      }
    }
  }
  if (claimedCount === 0) {
    return { claimedCount: 0, message: '目前沒有可領取的總監懸賞。' };
  }
  const msg = `一鍵領取 ${claimedCount} 項總監懸賞：+$${cashGain}、+${shardGain} 靈質結晶！`;
  state.consoleState.lastActionNote = msg;
  return { claimedCount, message: msg };
}

export function applyV16_7SettlementEffects(state: GameState, report: SessionReport): SessionReport {
  if (!state.v16_7) state.v16_7 = createInitialV16_7State();
  const res = computeActiveResonances(state);
  if (res.activeIds.length > state.v16_7.peakResonanceCount) {
    state.v16_7.peakResonanceCount = res.activeIds.length;
  }
  const baseRev = Math.max(0, Math.round(report.ticketRevenue));
  const extraRev = Math.round(baseRev * (res.revenueBonusPct / 100));
  return {
    ...report,
    ticketRevenue: report.ticketRevenue + extraRev,
    netProfit: report.netProfit + extraRev,
    satisfaction: Math.min(100, report.satisfaction + res.satisfactionBonus),
  };
}
