import type { GameState, SessionReport } from './types';
import { addEctoplasmShards, autoSocketBestRelics, computeMasterySummary, registerShowtimeAction } from './v16_4Systems';
import { claimDirectorMission, countClaimableMissions } from './v16_3Systems';
import { rescueLostGuests } from './multiplexSystem';

// === v16.5 Phantom Symphony & Living Cathedral Core Systems ===

export type SymphonyMovementId =
  | 'serene_overture'
  | 'blood_moon_concerto'
  | 'cyber_neon_fugue'
  | 'vip_waltz'
  | 'void_requiem';

export interface SymphonyMovementDef {
  id: SymphonyMovementId;
  name: string;
  subtitle: string;
  accentHex: string;
  accentNum: number;
  revenueMult: number;
  satisfactionBonus: number;
  powerSavePct: number;
  extraShardsOnSettle: number;
  harmonyChargeRate: number;
  description: string;
}

export interface CathedralSealDef {
  id: string;
  title: string;
  description: string;
  accentHex: string;
  check: (state: GameState) => boolean;
}

export interface V16_5State {
  activeMovement: SymphonyMovementId;
  harmonyCharge: number; // 0..100
  grandFinaleTimer: number; // seconds remaining (max 18s)
  grandFinaleCount: number;
  unlockedSealIds: string[];
  bestSessionRevenue: number;
  smartOptimizeCount: number;
}

export const SYMPHONY_MOVEMENTS: SymphonyMovementDef[] = [
  {
    id: 'serene_overture',
    name: '靜謐序曲',
    subtitle: '均衡穩健 · 預設樂章',
    accentHex: '#34d399',
    accentNum: 0x34d399,
    revenueMult: 1.04,
    satisfactionBonus: 2,
    powerSavePct: 4,
    extraShardsOnSettle: 0,
    harmonyChargeRate: 1.0,
    description: '全能平衡演出節奏：票房 +4%、滿意度 +2、電力負載 -4%。',
  },
  {
    id: 'blood_moon_concerto',
    name: '血月協奏',
    subtitle: '極致驚嚇 · 票房爆發',
    accentHex: '#fb7185',
    accentNum: 0xfb7185,
    revenueMult: 1.16,
    satisfactionBonus: 0,
    powerSavePct: 0,
    extraShardsOnSettle: 0,
    harmonyChargeRate: 1.25,
    description: '高壓張力驚嚇演出：票房 +16%、和弦充能 +25%。',
  },
  {
    id: 'cyber_neon_fugue',
    name: '賽博霓虹',
    subtitle: '節能超頻 · 低磨損',
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    revenueMult: 1.06,
    satisfactionBonus: 1,
    powerSavePct: 14,
    extraShardsOnSettle: 0,
    harmonyChargeRate: 1.15,
    description: '精密數位節能調控：電力負載 -14%、票房 +6%、充能 +15%。',
  },
  {
    id: 'vip_waltz',
    name: '貴賓圓舞',
    subtitle: '口碑殿堂 · 滿意極盛',
    accentHex: '#fbbf24',
    accentNum: 0xfbbf24,
    revenueMult: 1.09,
    satisfactionBonus: 5,
    powerSavePct: 2,
    extraShardsOnSettle: 0,
    harmonyChargeRate: 1.05,
    description: '優雅沉浸式迎賓節奏：滿意度 +5、票房 +9%，極速拉升品牌口碑。',
  },
  {
    id: 'void_requiem',
    name: '虛空安魂',
    subtitle: '靈質萃取 · 聖物專精',
    accentHex: '#c084fc',
    accentNum: 0xc084fc,
    revenueMult: 1.05,
    satisfactionBonus: 1,
    powerSavePct: 3,
    extraShardsOnSettle: 2,
    harmonyChargeRate: 1.2,
    description: '深淵共振靈質共鳴：每次結算額外萃取 +2 靈質結晶、充能 +20%。',
  },
];

export const CATHEDRAL_SEALS: CathedralSealDef[] = [
  {
    id: 'seal_first_encore',
    title: '初演終章印記',
    description: '釋放至少 1 次「終章大合奏」',
    accentHex: '#c084fc',
    check: (s) => (s.v16_5?.grandFinaleCount ?? 0) >= 1,
  },
  {
    id: 'seal_showtime_6',
    title: '尖叫指揮家印記',
    description: '達成 6 連擊以上的導演狂熱連擊鏈',
    accentHex: '#fb7185',
    check: (s) => (s.v16_4?.bestShowtimeChain ?? 0) >= 6,
  },
  {
    id: 'seal_climax_burst',
    title: '傳奇爆發印記',
    description: '觸發至少 1 次 10 連擊傳奇演出爆發',
    accentHex: '#f59e0b',
    check: (s) => (s.v16_4?.totalShowtimeBursts ?? 0) >= 1,
  },
  {
    id: 'seal_relic_smith',
    title: '聖物鑄造師印記',
    description: '於聖物工坊鍛造至少 3 件靈異聖物',
    accentHex: '#38bdf8',
    check: (s) => (s.v16_4?.forgedRelicIds?.length ?? 0) >= 3,
  },
  {
    id: 'seal_crisis_commander',
    title: '子夜危機指揮印記',
    description: '妥善化解至少 2 次午夜突發危機',
    accentHex: '#fbbf24',
    check: (s) => (s.v16_4?.crisesResolved ?? 0) >= 2,
  },
  {
    id: 'seal_mastery_5',
    title: '五階精通殿堂印記',
    description: '九館精通總等級達 Lv.5 以上',
    accentHex: '#34d399',
    check: (s) => computeMasterySummary(s).totalLevels >= 5,
  },
  {
    id: 'seal_mission_hunter',
    title: '全能任務獵手印記',
    description: '累計完成 3 張以上導演任務卡',
    accentHex: '#6ee7b7',
    check: (s) => (s.v16_3?.completedMissionCount ?? 0) >= 3,
  },
  {
    id: 'seal_anomaly_collector',
    title: '異象收容官印記',
    description: '累計捕獲 5 處以上 3D 靈異異常',
    accentHex: '#a78bfa',
    check: (s) => (s.v16_2?.anomaliesCaptured ?? 0) >= 5,
  },
  {
    id: 'seal_multi_wing',
    title: '多館帝國建築師印記',
    description: '解鎖至少 3 座以上空間折疊主題館',
    accentHex: '#60a5fa',
    check: (s) => (s.unlockedVenues?.length ?? 1) >= 3,
  },
  {
    id: 'seal_grand_maestro',
    title: '活體大聖堂宗師印記',
    description: '釋放 3 次終章大合奏且累計獲得 30 顆以上靈質結晶',
    accentHex: '#facc15',
    check: (s) => (s.v16_5?.grandFinaleCount ?? 0) >= 3 && (s.v16_4?.totalShardsEarned ?? 0) >= 30,
  },
];

const VALID_MOVEMENT_IDS = new Set<string>(SYMPHONY_MOVEMENTS.map((m) => m.id));
const VALID_SEAL_IDS = new Set<string>(CATHEDRAL_SEALS.map((s) => s.id));

function finiteNonNeg(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function getSymphonyMovementDef(id: SymphonyMovementId | undefined): SymphonyMovementDef {
  return SYMPHONY_MOVEMENTS.find((m) => m.id === id) ?? SYMPHONY_MOVEMENTS[0];
}

export function createInitialV16_5State(): V16_5State {
  return {
    activeMovement: 'serene_overture',
    harmonyCharge: 25,
    grandFinaleTimer: 0,
    grandFinaleCount: 0,
    unlockedSealIds: [],
    bestSessionRevenue: 0,
    smartOptimizeCount: 0,
  };
}

export function normalizeV16_5State(raw: unknown): V16_5State {
  const base = createInitialV16_5State();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;

  const activeMovement: SymphonyMovementId =
    typeof obj.activeMovement === 'string' && VALID_MOVEMENT_IDS.has(obj.activeMovement)
      ? (obj.activeMovement as SymphonyMovementId)
      : base.activeMovement;

  const harmonyCharge = Math.min(100, Math.round(finiteNonNeg(obj.harmonyCharge, base.harmonyCharge)));
  const grandFinaleTimer = Math.min(30, finiteNonNeg(obj.grandFinaleTimer, 0));
  const grandFinaleCount = Math.floor(finiteNonNeg(obj.grandFinaleCount, 0));
  const bestSessionRevenue = Math.floor(finiteNonNeg(obj.bestSessionRevenue, 0));
  const smartOptimizeCount = Math.floor(finiteNonNeg(obj.smartOptimizeCount, 0));

  const sealSet = new Set<string>();
  if (Array.isArray(obj.unlockedSealIds)) {
    for (const id of obj.unlockedSealIds) {
      if (typeof id === 'string' && VALID_SEAL_IDS.has(id)) {
        sealSet.add(id);
      }
    }
  }

  return {
    activeMovement,
    harmonyCharge,
    grandFinaleTimer,
    grandFinaleCount,
    unlockedSealIds: Array.from(sealSet),
    bestSessionRevenue,
    smartOptimizeCount,
  };
}

export function setSymphonyMovement(state: GameState, movementId: SymphonyMovementId): { ok: boolean; message: string } {
  if (!VALID_MOVEMENT_IDS.has(movementId)) return { ok: false, message: '無效的幻影交響樂章。' };
  if (!state.v16_5) state.v16_5 = createInitialV16_5State();
  state.v16_5.activeMovement = movementId;
  const def = getSymphonyMovementDef(movementId);
  state.consoleState.lastActionNote = `已切換幻影交響樂章：「${def.name}」`;
  return { ok: true, message: state.consoleState.lastActionNote };
}

export function addHarmonyCharge(state: GameState, baseAmount: number): void {
  if (!state.v16_5) state.v16_5 = createInitialV16_5State();
  const def = getSymphonyMovementDef(state.v16_5.activeMovement);
  const gain = Math.max(0, baseAmount) * def.harmonyChargeRate;
  state.v16_5.harmonyCharge = Math.min(100, Math.round((state.v16_5.harmonyCharge + gain) * 10) / 10);
}

/**
 * Releases the 18-second Grand Finale Encore when Harmony Charge reaches 100!
 * Grants +5 Ectoplasm Shards, -6s cooldown on all 4 tactical skills, +2 Showtime Chain,
 * and +35% ticket revenue while active.
 */
export function triggerGrandFinale(state: GameState): { ok: boolean; message: string } {
  if (!state.v16_5) state.v16_5 = createInitialV16_5State();
  if (state.v16_5.grandFinaleTimer > 0) {
    return { ok: false, message: '終章大合奏正在演奏中。' };
  }
  if (state.v16_5.harmonyCharge < 100) {
    return {
      ok: false,
      message: `和弦能量不足（目前 ${Math.floor(state.v16_5.harmonyCharge)} / 100）。`,
    };
  }

  state.v16_5.harmonyCharge = 0;
  state.v16_5.grandFinaleTimer = 18;
  state.v16_5.grandFinaleCount += 1;

  // Immediate rewards: +5 Ectoplasm Shards, +2 Showtime Chain, -6s all skill cooldowns
  addEctoplasmShards(state, 5);
  registerShowtimeAction(state, 2);

  if (state.v16_2?.skillCooldowns) {
    for (const key of Object.keys(state.v16_2.skillCooldowns) as Array<keyof typeof state.v16_2.skillCooldowns>) {
      state.v16_2.skillCooldowns[key] = Math.max(0, state.v16_2.skillCooldowns[key] - 6);
    }
  }
  for (const g of state.guests) {
    if (!g.exited) {
      g.satisfactionContrib = Math.min(100, g.satisfactionContrib + 10);
    }
  }

  state.consoleState.lastActionNote = '終章大合奏釋放（18s）：全館票房 +35% · 靈質 +5 · 技能冷卻 -6s！';
  evaluateCathedralSeals(state);
  return { ok: true, message: state.consoleState.lastActionNote };
}

export function tickV16_5Systems(state: GameState, dt: number): { finaleAutoTriggered: boolean } {
  if (!state.v16_5) state.v16_5 = createInitialV16_5State();
  const safeDt = Math.max(0, Math.min(2.0, Number.isFinite(dt) ? dt : 0));
  if (safeDt <= 0) return { finaleAutoTriggered: false };

  if (state.v16_5.grandFinaleTimer > 0) {
    state.v16_5.grandFinaleTimer = Math.max(0, state.v16_5.grandFinaleTimer - safeDt);
  } else if (state.venueStatus === 'running') {
    // Gentle passive harmony charge while operating (+1.6/s * movement rate)
    addHarmonyCharge(state, safeDt * 1.6);
    if (state.autoAssistEnabled && state.v16_5.harmonyCharge >= 100) {
      triggerGrandFinale(state);
      return { finaleAutoTriggered: true };
    }
  }
  return { finaleAutoTriggered: false };
}

export function computeCathedralSealBonusPct(v165: V16_5State | undefined): number {
  return (v165?.unlockedSealIds?.length ?? 0) * 2;
}

export function evaluateCathedralSeals(state: GameState): { newlyUnlocked: string[] } {
  if (!state.v16_5) state.v16_5 = createInitialV16_5State();
  const owned = new Set(state.v16_5.unlockedSealIds);
  const newlyUnlocked: string[] = [];

  for (const seal of CATHEDRAL_SEALS) {
    if (!owned.has(seal.id) && seal.check(state)) {
      owned.add(seal.id);
      newlyUnlocked.push(seal.id);
      addEctoplasmShards(state, 5);
    }
  }

  if (newlyUnlocked.length > 0) {
    state.v16_5.unlockedSealIds = Array.from(owned);
    const first = CATHEDRAL_SEALS.find((s) => s.id === newlyUnlocked[0]);
    if (first) {
      state.consoleState.lastActionNote = `解鎖殿堂印記「${first.title}」：永久票房 +2% · 靈質 +5！`;
    }
  }
  return { newlyUnlocked };
}

/**
 * One-click Director Smart Optimize:
 * 1) Claims all completed Director Missions
 * 2) Auto-sockets best resonant Cursed Relics across unlocked venues
 * 3) Rescues any lost/wrong-turn guests
 */
export function runDirectorSmartOptimize(state: GameState): { nextState: GameState; actionsTaken: number; summary: string } {
  let working: GameState = {
    ...state,
    v16_3: state.v16_3 ? { ...state.v16_3, activeMissions: state.v16_3.activeMissions.map((m) => ({ ...m })) } : state.v16_3,
    v16_4: state.v16_4 ? { ...state.v16_4, venueRelicSockets: { ...state.v16_4.venueRelicSockets } } : state.v16_4,
    v16_5: state.v16_5 ? { ...state.v16_5 } : createInitialV16_5State(),
    consoleState: { ...state.consoleState },
  };
  let actionsTaken = 0;
  const parts: string[] = [];

  // 1. Claim completed missions
  const claimable = (working.v16_3?.activeMissions ?? []).filter((m) => m.completed && !m.claimed);
  for (const m of claimable) {
    working = claimDirectorMission(working, m.templateId);
    actionsTaken += 1;
  }
  if (claimable.length > 0) parts.push(`領取 ${claimable.length} 張任務獎勵`);

  // 2. Auto-socket best resonant relics if any forged
  if ((working.v16_4?.forgedRelicIds?.length ?? 0) > 0) {
    const res = autoSocketBestRelics(working);
    if (res.ok && res.count > 0) {
      actionsTaken += 1;
      parts.push(`共鳴配置 ${res.count} 件聖物`);
    }
  }

  // 3. Rescue lost guests if any
  const rescueRes = rescueLostGuests(working);
  if (rescueRes.rescuedCount > 0) {
    working = rescueRes.nextState;
    actionsTaken += 1;
    parts.push(`疏導 ${rescueRes.rescuedCount} 位迷航遊客`);
  }

  if (!working.v16_5) working.v16_5 = createInitialV16_5State();
  working.v16_5.smartOptimizeCount += 1;
  evaluateCathedralSeals(working);

  const summary =
    parts.length > 0
      ? `導演智慧優化完成：${parts.join(' · ')}`
      : '目前場館已處於最佳配置狀態！';
  working.consoleState = { ...working.consoleState, lastActionNote: summary };
  return { nextState: working, actionsTaken, summary };
}

/** Pure diagnostic tip telling the director the single highest-impact next action */
export function getLiveVenuePulseTip(state: GameState): string {
  if (state.v16_4?.activeCrisis) return '午夜突發危機待決策：點擊頂部琥珀膠囊立即指揮！';
  if (state.v16_6?.activeRiftBoss) {
    const rb = state.v16_6.activeRiftBoss;
    return `裂隙首領「${rb.name}」現身（HP ${rb.hp}/${rb.maxHp}），點擊頂部裂隙膠囊或施放弱點技能反制！`;
  }
  if ((state.v16_5?.harmonyCharge ?? 0) >= 100 && (state.v16_5?.grandFinaleTimer ?? 0) <= 0) {
    return '和弦能量已滿 100%：按 [G] 釋放終章大合奏（票房 +35%、靈質 +5）！';
  }
  const claimable = countClaimableMissions(state.v16_3);
  if (claimable > 0) return `有 ${claimable} 張導演任務卡可領獎，立即領取現金與靈質結晶。`;
  if ((state.v16_2?.activeAnomalies?.length ?? 0) > 0) {
    return '場內偵測到 3D 靈異異常，點擊捕獲可獲雙倍連擊與 +3 靈質！';
  }
  if ((state.v16_4?.ectoplasmShards ?? 0) >= 6 && (state.v16_4?.forgedRelicIds?.length ?? 0) === 0) {
    return '靈質結晶充足：前往「聖物工坊」鍛造第一件共鳴聖物點亮 3D 祭壇！';
  }
  return '施放 Q/Z/X/C 技能串聯狂熱連擊並累積交響能量，打造高票房之夜。';
}

export function applyV16_5SettlementEffects(state: GameState, report: SessionReport): void {
  if (!state.v16_5) state.v16_5 = createInitialV16_5State();
  const mov = getSymphonyMovementDef(state.v16_5.activeMovement);
  const sealMult = 1 + computeCathedralSealBonusPct(state.v16_5) / 100;
  const finaleMult = state.v16_5.grandFinaleTimer > 0 ? 1.35 : 1.0;

  const combinedMult = Math.min(2.6, mov.revenueMult * sealMult * finaleMult);
  if (combinedMult > 1.001 && report.ticketRevenue > 0) {
    const extraRev = Math.round(report.ticketRevenue * (combinedMult - 1));
    if (extraRev > 0) {
      report.ticketRevenue += extraRev;
      report.netProfit += extraRev;
      state.cash += extraRev;
      state.totalEarned += extraRev;
    }
  }

  if (mov.satisfactionBonus > 0) {
    report.satisfaction = Math.min(100, report.satisfaction + mov.satisfactionBonus);
  }
  if (!report.wasForcedStop && mov.extraShardsOnSettle > 0) {
    addEctoplasmShards(state, mov.extraShardsOnSettle);
  }

  // Settlement grants +18 Harmony Charge
  if (!report.wasForcedStop) {
    addHarmonyCharge(state, 18);
  }

  if (report.ticketRevenue > state.v16_5.bestSessionRevenue) {
    state.v16_5.bestSessionRevenue = report.ticketRevenue;
  }

  evaluateCathedralSeals(state);
}
