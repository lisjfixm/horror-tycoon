import type { GameState, SessionReport, VenueThemeId } from './types';
import {
  addHarmonyCharge,
  getSymphonyMovementDef,
  runDirectorSmartOptimize,
  setSymphonyMovement,
  SYMPHONY_MOVEMENTS,
  type SymphonyMovementId,
} from './v16_5Systems';
import { addEctoplasmShards, registerShowtimeAction } from './v16_4Systems';
import type { DirectorSkillId } from './v16_2Systems';

// === v16.6 Phantom Overture & Rift Sentinel Core Systems ===

export type OptimizePresetId = 'balanced' | 'revenue' | 'reputation' | 'eco';

export interface MidnightSchedule {
  enabled: boolean;
  act1: SymphonyMovementId; // 0% - 35%
  act2: SymphonyMovementId; // 35% - 75%
  act3: SymphonyMovementId; // 75% - 100%
  currentAct: 1 | 2 | 3;
}

export interface RiftBossDef {
  id: string;
  name: string;
  subtitle: string;
  weakSkill: DirectorSkillId;
  weakSkillLabel: string;
  accentHex: string;
  accentNum: number;
  rewardCash: number;
  rewardShards: number;
  rewardRep: number;
}

export interface ActiveRiftBoss {
  defId: string;
  name: string;
  venueId: VenueThemeId;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  timeLeft: number;
  maxTime: number;
  exposed: boolean;
  weakSkill: DirectorSkillId;
  accentHex: string;
  accentNum: number;
}

export interface WingSyncContractDef {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  rewardCash: number;
  rewardShards: number;
  rewardRep: number;
  accentHex: string;
}

export interface V16_6State {
  schedule: MidnightSchedule;
  activeRiftBoss: ActiveRiftBoss | null;
  riftBossCooldown: number;
  riftBossesDefeated: number;
  activeWingContractId: string | null;
  wingContractsCompleted: number;
  optimizePreset: OptimizePresetId;
  lastSettlementBreakdown: {
    baseRevenue: number;
    symphonyBonus: number;
    relicAndMasteryBonus: number;
    riftAndContractBonus: number;
    satisfactionKeyFactor: string;
  } | null;
}

export const RIFT_BOSS_CATALOG: RiftBossDef[] = [
  {
    id: 'boss_ward_phantom',
    name: '病房迴響核心',
    subtitle: '高頻靈壓干擾 · 懼怕乾冰顯形',
    weakSkill: 'fog_overdrive',
    weakSkillLabel: '乾冰迷霧 [Z]',
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    rewardCash: 820,
    rewardShards: 6,
    rewardRep: 4,
  },
  {
    id: 'boss_abyss_warden',
    name: '深淵停屍典獄官',
    subtitle: '暗影封鎖磁場 · 懼怕跳電驚魂',
    weakSkill: 'power_surge',
    weakSkillLabel: '跳電驚魂 [Q]',
    accentHex: '#fb7185',
    accentNum: 0xfb7185,
    rewardCash: 920,
    rewardShards: 7,
    rewardRep: 4,
  },
  {
    id: 'boss_velvet_diva',
    name: '紅幕魅影歌姬',
    subtitle: '共鳴尖嘯結界 · 懼怕演員總動員',
    weakSkill: 'actor_ambush_rally',
    weakSkillLabel: '演員總動員 [X]',
    accentHex: '#c084fc',
    accentNum: 0xc084fc,
    rewardCash: 880,
    rewardShards: 6,
    rewardRep: 5,
  },
  {
    id: 'boss_chrono_sentinel',
    name: '時空折疊守望者',
    subtitle: '迷航引力旋渦 · 懼怕禮賓引導',
    weakSkill: 'vip_concierge',
    weakSkillLabel: '禮賓引導 [C]',
    accentHex: '#fbbf24',
    accentNum: 0xfbbf24,
    rewardCash: 960,
    rewardShards: 7,
    rewardRep: 5,
  },
];

export const WING_SYNC_CONTRACTS: WingSyncContractDef[] = [
  {
    id: 'contract_tri_wing_pulse',
    title: '三翼協同脈動合約',
    subtitle: '口碑品質挑戰',
    description: '單場次結算滿意度達 72 以上，展現跨翼營運品質。',
    rewardCash: 1200,
    rewardShards: 4,
    rewardRep: 3,
    accentHex: '#34d399',
  },
  {
    id: 'contract_zero_lost_run',
    title: '零迷航動線紀律合約',
    subtitle: '精密引導挑戰',
    description: '結算時場內 0 位迷航遊客，確保三翼通道流暢無阻。',
    rewardCash: 950,
    rewardShards: 3,
    rewardRep: 2,
    accentHex: '#38bdf8',
  },
  {
    id: 'contract_symphony_encore',
    title: '交響特映盛典合約',
    subtitle: '演出編排挑戰',
    description: '啟用「午夜特映」三段排程或於終章大合奏狀態下完成場次結算。',
    rewardCash: 1450,
    rewardShards: 5,
    rewardRep: 4,
    accentHex: '#c084fc',
  },
];

export interface SchedulePresetDef {
  id: string;
  name: string;
  act1: SymphonyMovementId;
  act2: SymphonyMovementId;
  act3: SymphonyMovementId;
  bonusText: string;
}

export const MIDNIGHT_SCHEDULE_PRESETS: SchedulePresetDef[] = [
  {
    id: 'preset_classic_trilogy',
    name: '經典驚悚三部曲',
    act1: 'serene_overture',
    act2: 'blood_moon_concerto',
    act3: 'void_requiem',
    bonusText: '票房 +14% · 滿意度 +4 · 靈質 +2',
  },
  {
    id: 'preset_golden_gala',
    name: '口碑黃金盛典',
    act1: 'serene_overture',
    act2: 'vip_waltz',
    act3: 'blood_moon_concerto',
    bonusText: '票房 +14% · 滿意度 +4 · 靈質 +2',
  },
  {
    id: 'preset_zero_wear_opus',
    name: '零耗超頻神劇',
    act1: 'cyber_neon_fugue',
    act2: 'vip_waltz',
    act3: 'void_requiem',
    bonusText: '票房 +14% · 滿意度 +4 · 靈質 +2',
  },
];

export const OPTIMIZE_PRESETS: { id: OptimizePresetId; label: string; movement: SymphonyMovementId; desc: string }[] = [
  { id: 'balanced', label: '均衡營運', movement: 'serene_overture', desc: '穩健提升票房、滿意度與低耗電' },
  { id: 'revenue', label: '衝刺票房', movement: 'blood_moon_concerto', desc: '切換血月協奏並最大化收益倍率' },
  { id: 'reputation', label: '拉升口碑', movement: 'vip_waltz', desc: '切換貴賓圓舞並衝刺滿意度與星級' },
  { id: 'eco', label: '省電耐久', movement: 'cyber_neon_fugue', desc: '切換賽博霓虹大幅降低電力負載' },
];

const VALID_MOVEMENTS = new Set<string>(SYMPHONY_MOVEMENTS.map((m) => m.id));
const VALID_PRESETS = new Set<string>(OPTIMIZE_PRESETS.map((p) => p.id));
const VALID_CONTRACTS = new Set<string>(WING_SYNC_CONTRACTS.map((c) => c.id));
const VALID_BOSS_IDS = new Set<string>(RIFT_BOSS_CATALOG.map((b) => b.id));

const RIFT_BOSS_ANCHORS: Record<VenueThemeId, { x: number; z: number }> = {
  hospital: { x: 0.2, z: 3.4 },
  morgue: { x: 0.0, z: 0.5 },
  manor: { x: 0.0, z: 0.5 },
  lab: { x: 0.0, z: 0.5 },
  cinema: { x: 0.0, z: 0.5 },
  subway: { x: 0.0, z: 0.5 },
  cruise: { x: 0.0, z: 0.5 },
  observatory: { x: 0.0, z: 0.5 },
  amusement: { x: 0.0, z: 0.5 },
};

function finiteNonNeg(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function createInitialV16_6State(): V16_6State {
  return {
    schedule: {
      enabled: false,
      act1: 'serene_overture',
      act2: 'blood_moon_concerto',
      act3: 'void_requiem',
      currentAct: 1,
    },
    activeRiftBoss: null,
    riftBossCooldown: 55,
    riftBossesDefeated: 0,
    activeWingContractId: 'contract_tri_wing_pulse',
    wingContractsCompleted: 0,
    optimizePreset: 'balanced',
    lastSettlementBreakdown: null,
  };
}

export function normalizeV16_6State(raw: unknown): V16_6State {
  const base = createInitialV16_6State();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;

  const rawSched = (obj.schedule && typeof obj.schedule === 'object' ? obj.schedule : {}) as Record<string, unknown>;
  const pickMov = (v: unknown, fb: SymphonyMovementId): SymphonyMovementId =>
    typeof v === 'string' && VALID_MOVEMENTS.has(v) ? (v as SymphonyMovementId) : fb;
  const rawAct = Number(rawSched.currentAct);
  const currentAct: 1 | 2 | 3 = rawAct === 2 ? 2 : rawAct === 3 ? 3 : 1;

  const schedule: MidnightSchedule = {
    enabled: Boolean(rawSched.enabled),
    act1: pickMov(rawSched.act1, base.schedule.act1),
    act2: pickMov(rawSched.act2, base.schedule.act2),
    act3: pickMov(rawSched.act3, base.schedule.act3),
    currentAct,
  };

  let activeRiftBoss: ActiveRiftBoss | null = null;
  if (obj.activeRiftBoss && typeof obj.activeRiftBoss === 'object' && !Array.isArray(obj.activeRiftBoss)) {
    const rb = obj.activeRiftBoss as Record<string, unknown>;
    if (typeof rb.defId === 'string' && VALID_BOSS_IDS.has(rb.defId)) {
      const def = RIFT_BOSS_CATALOG.find((b) => b.id === rb.defId) ?? RIFT_BOSS_CATALOG[0];
      const maxHp = Math.max(1, Math.min(5, Math.floor(finiteNonNeg(rb.maxHp, 3))));
      const hp = Math.max(1, Math.min(maxHp, Math.floor(finiteNonNeg(rb.hp, maxHp))));
      const maxTime = Math.max(15, Math.min(90, finiteNonNeg(rb.maxTime, 45)));
      const timeLeft = Math.min(maxTime, finiteNonNeg(rb.timeLeft, 30));
      const venueId = (typeof rb.venueId === 'string' && rb.venueId in RIFT_BOSS_ANCHORS
        ? rb.venueId
        : 'hospital') as VenueThemeId;
      const anchor = RIFT_BOSS_ANCHORS[venueId];
      if (timeLeft > 0) {
        activeRiftBoss = {
          defId: def.id,
          name: def.name,
          venueId,
          x: Number.isFinite(Number(rb.x)) ? Number(rb.x) : anchor.x,
          z: Number.isFinite(Number(rb.z)) ? Number(rb.z) : anchor.z,
          hp,
          maxHp,
          timeLeft,
          maxTime,
          exposed: Boolean(rb.exposed),
          weakSkill: def.weakSkill,
          accentHex: def.accentHex,
          accentNum: def.accentNum,
        };
      }
    }
  }

  const activeWingContractId =
    typeof obj.activeWingContractId === 'string' && VALID_CONTRACTS.has(obj.activeWingContractId)
      ? obj.activeWingContractId
      : null;

  const optimizePreset: OptimizePresetId =
    typeof obj.optimizePreset === 'string' && VALID_PRESETS.has(obj.optimizePreset)
      ? (obj.optimizePreset as OptimizePresetId)
      : 'balanced';

  let lastSettlementBreakdown: V16_6State['lastSettlementBreakdown'] = null;
  if (obj.lastSettlementBreakdown && typeof obj.lastSettlementBreakdown === 'object' && !Array.isArray(obj.lastSettlementBreakdown)) {
    const b = obj.lastSettlementBreakdown as Record<string, unknown>;
    lastSettlementBreakdown = {
      baseRevenue: Math.floor(finiteNonNeg(b.baseRevenue, 0)),
      symphonyBonus: Math.floor(finiteNonNeg(b.symphonyBonus, 0)),
      relicAndMasteryBonus: Math.floor(finiteNonNeg(b.relicAndMasteryBonus, 0)),
      riftAndContractBonus: Math.floor(finiteNonNeg(b.riftAndContractBonus, 0)),
      satisfactionKeyFactor: typeof b.satisfactionKeyFactor === 'string' ? b.satisfactionKeyFactor.slice(0, 80) : '動線穩定',
    };
  }

  return {
    schedule,
    activeRiftBoss,
    riftBossCooldown: Math.min(120, finiteNonNeg(obj.riftBossCooldown, base.riftBossCooldown)),
    riftBossesDefeated: Math.floor(finiteNonNeg(obj.riftBossesDefeated, 0)),
    activeWingContractId,
    wingContractsCompleted: Math.floor(finiteNonNeg(obj.wingContractsCompleted, 0)),
    optimizePreset,
    lastSettlementBreakdown,
  };
}

export function evaluateScheduleSynergy(schedule: MidnightSchedule): {
  isSynergy: boolean;
  isNamedPreset: boolean;
  presetName: string | null;
  revenueBonusPct: number;
  satisfactionBonus: number;
  extraShards: number;
} {
  if (!schedule.enabled) {
    return { isSynergy: false, isNamedPreset: false, presetName: null, revenueBonusPct: 0, satisfactionBonus: 0, extraShards: 0 };
  }
  const named = MIDNIGHT_SCHEDULE_PRESETS.find(
    (p) => p.act1 === schedule.act1 && p.act2 === schedule.act2 && p.act3 === schedule.act3,
  );
  if (named) {
    return {
      isSynergy: true,
      isNamedPreset: true,
      presetName: named.name,
      revenueBonusPct: 14,
      satisfactionBonus: 4,
      extraShards: 2,
    };
  }
  const uniqueCount = new Set([schedule.act1, schedule.act2, schedule.act3]).size;
  if (uniqueCount === 3) {
    return {
      isSynergy: true,
      isNamedPreset: false,
      presetName: '自訂三幕變奏',
      revenueBonusPct: 10,
      satisfactionBonus: 3,
      extraShards: 1,
    };
  }
  return {
    isSynergy: false,
    isNamedPreset: false,
    presetName: null,
    revenueBonusPct: 4,
    satisfactionBonus: 1,
    extraShards: 0,
  };
}

export function updateMidnightSchedule(
  state: GameState,
  patch: Partial<Pick<MidnightSchedule, 'enabled' | 'act1' | 'act2' | 'act3'>>,
): { ok: boolean; message: string } {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  const s = state.v16_6.schedule;
  if (typeof patch.enabled === 'boolean') s.enabled = patch.enabled;
  if (patch.act1 && VALID_MOVEMENTS.has(patch.act1)) s.act1 = patch.act1;
  if (patch.act2 && VALID_MOVEMENTS.has(patch.act2)) s.act2 = patch.act2;
  if (patch.act3 && VALID_MOVEMENTS.has(patch.act3)) s.act3 = patch.act3;
  if (s.enabled) {
    const activeMov = s.currentAct === 1 ? s.act1 : s.currentAct === 2 ? s.act2 : s.act3;
    setSymphonyMovement(state, activeMov);
  }
  const syn = evaluateScheduleSynergy(s);
  const msg = s.enabled
    ? `午夜特映已啟用（${syn.presetName ?? '標準排程'} · 票房 +${syn.revenueBonusPct}%）`
    : '已暫停午夜特映三段自動排程。';
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function applySchedulePreset(state: GameState, presetId: string): { ok: boolean; message: string } {
  const preset = MIDNIGHT_SCHEDULE_PRESETS.find((p) => p.id === presetId);
  if (!preset) return { ok: false, message: '找不到指定的特映劇目預設。' };
  return updateMidnightSchedule(state, {
    enabled: true,
    act1: preset.act1,
    act2: preset.act2,
    act3: preset.act3,
  });
}

export function summonRiftBoss(state: GameState, forceVenueId?: VenueThemeId): { ok: boolean; message: string } {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  if (state.v16_6.activeRiftBoss) {
    return { ok: false, message: `「${state.v16_6.activeRiftBoss.name}」已在場內顯現，請優先反制。` };
  }
  const venueId: VenueThemeId = forceVenueId ?? state.activeVenue ?? 'hospital';
  const anchor = RIFT_BOSS_ANCHORS[venueId] ?? RIFT_BOSS_ANCHORS.hospital;
  const idx = (state.v16_6.riftBossesDefeated + (state.reports?.length ?? 0)) % RIFT_BOSS_CATALOG.length;
  const def = RIFT_BOSS_CATALOG[idx];
  state.v16_6.activeRiftBoss = {
    defId: def.id,
    name: def.name,
    venueId,
    x: anchor.x,
    z: anchor.z,
    hp: 3,
    maxHp: 3,
    timeLeft: 45,
    maxTime: 45,
    exposed: false,
    weakSkill: def.weakSkill,
    accentHex: def.accentHex,
    accentNum: def.accentNum,
  };
  state.v16_6.riftBossCooldown = 75;
  const msg = `裂隙警報：「${def.name}」現身！施放「${def.weakSkillLabel}」可破盾並造成雙倍反制傷害。`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function strikeRiftBoss(
  state: GameState,
  viaSkillId?: DirectorSkillId,
): { ok: boolean; defeated: boolean; damage: number; message: string } {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  const boss = state.v16_6.activeRiftBoss;
  if (!boss) return { ok: false, defeated: false, damage: 0, message: '目前場內無活躍的裂隙首領。' };

  const isWeakSkill = Boolean(viaSkillId && viaSkillId === boss.weakSkill);
  let damage = 1;
  if (isWeakSkill) {
    boss.exposed = true;
    damage = 2;
  } else if (boss.exposed) {
    damage = 2;
  }

  boss.hp = Math.max(0, boss.hp - damage);
  if (boss.hp <= 0) {
    const def = RIFT_BOSS_CATALOG.find((b) => b.id === boss.defId) ?? RIFT_BOSS_CATALOG[0];
    state.v16_6.activeRiftBoss = null;
    state.v16_6.riftBossesDefeated += 1;
    state.v16_6.riftBossCooldown = 72;
    state.cash += def.rewardCash;
    state.reputation = Math.min(100, state.reputation + def.rewardRep);
    addEctoplasmShards(state, def.rewardShards);
    addHarmonyCharge(state, 25);
    registerShowtimeAction(state, 3);
    const msg = `擊破裂隙首領「${def.name}」！獲得 +$${def.rewardCash}、+${def.rewardShards} 靈質、+25 和弦與永久裂隙收益加成。`;
    state.consoleState.lastActionNote = msg;
    return { ok: true, defeated: true, damage, message: msg };
  }

  const msg = isWeakSkill
    ? `弱點破盾！「${boss.name}」受到 ${damage} 點反制傷害（剩餘 ${boss.hp}/${boss.maxHp}）。`
    : `反制「${boss.name}」成功，造成 ${damage} 點傷害（剩餘 ${boss.hp}/${boss.maxHp}）。`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, defeated: false, damage, message: msg };
}

export function selectWingContract(state: GameState, contractId: string | null): { ok: boolean; message: string } {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  if (contractId === null) {
    state.v16_6.activeWingContractId = null;
    return { ok: true, message: '已取消目前三翼同步合約。' };
  }
  const def = WING_SYNC_CONTRACTS.find((c) => c.id === contractId);
  if (!def) return { ok: false, message: '找不到指定的三翼同步合約。' };
  state.v16_6.activeWingContractId = def.id;
  const msg = `已接取「${def.title}」：${def.description}`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function setOptimizePreset(state: GameState, preset: OptimizePresetId): { ok: boolean; message: string } {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  if (!VALID_PRESETS.has(preset)) return { ok: false, message: '無效的優化偏好模式。' };
  state.v16_6.optimizePreset = preset;
  const def = OPTIMIZE_PRESETS.find((p) => p.id === preset) ?? OPTIMIZE_PRESETS[0];
  const msg = `智慧優化偏好已設為「${def.label}」。`;
  state.consoleState.lastActionNote = msg;
  return { ok: true, message: msg };
}

export function runSmartOptimizeWithPreset(state: GameState): {
  nextState: GameState;
  actionsTaken: number;
  message: string;
} {
  const baseRes = runDirectorSmartOptimize(state);
  const working = baseRes.nextState;
  if (!working.v16_6) working.v16_6 = createInitialV16_6State();
  let actions = baseRes.actionsTaken;
  const notes: string[] = [];

  const presetDef = OPTIMIZE_PRESETS.find((p) => p.id === working.v16_6!.optimizePreset) ?? OPTIMIZE_PRESETS[0];
  if (!working.v16_6.schedule.enabled && working.v16_5 && working.v16_5.activeMovement !== presetDef.movement) {
    setSymphonyMovement(working, presetDef.movement);
    actions += 1;
    notes.push(`樂章調校為「${getSymphonyMovementDef(presetDef.movement).name}」`);
  }

  if (working.v16_6.activeRiftBoss) {
    const res = strikeRiftBoss(working);
    if (res.ok) {
      actions += 1;
      notes.push(res.defeated ? '擊破裂隙首領' : '反制裂隙核心');
    }
  }

  const combined =
    notes.length > 0
      ? `${baseRes.summary}（${presetDef.label}：${notes.join(' · ')}）`
      : baseRes.summary;
  working.consoleState.lastActionNote = combined;
  return { nextState: working, actionsTaken: actions, message: combined };
}

export function tickV16_6Systems(state: GameState, dt: number): void {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  const v6 = state.v16_6;
  const safeDt = Math.max(0, Math.min(2, Number.isFinite(dt) ? dt : 0));

  // 1. Midnight 3-Act Schedule auto-transition while running
  if (v6.schedule.enabled && state.venueStatus === 'running') {
    const progress = Math.max(0, Math.min(1, state.sessionElapsed / 42));
    const targetAct: 1 | 2 | 3 = progress < 0.35 ? 1 : progress < 0.75 ? 2 : 3;
    if (v6.schedule.currentAct !== targetAct) {
      v6.schedule.currentAct = targetAct;
      const targetMov =
        targetAct === 1 ? v6.schedule.act1 : targetAct === 2 ? v6.schedule.act2 : v6.schedule.act3;
      if (state.v16_5 && state.v16_5.activeMovement !== targetMov) {
        setSymphonyMovement(state, targetMov);
      }
    }
  }

  // 2. Rift Boss lifecycle
  if (v6.activeRiftBoss) {
    v6.activeRiftBoss.timeLeft = Math.max(0, v6.activeRiftBoss.timeLeft - safeDt);
    // Auto-assist strikes Rift Boss smoothly at high speed
    if (state.autoAssistEnabled && v6.activeRiftBoss.timeLeft <= 38) {
      strikeRiftBoss(state, v6.activeRiftBoss.weakSkill);
    } else if (v6.activeRiftBoss && v6.activeRiftBoss.timeLeft <= 0) {
      const escapedName = v6.activeRiftBoss.name;
      v6.activeRiftBoss = null;
      v6.riftBossCooldown = 68;
      state.consoleState.lastActionNote = `裂隙首領「${escapedName}」已消散，等待下次能量匯聚。`;
    }
  } else if (state.venueStatus === 'running') {
    v6.riftBossCooldown = Math.max(0, v6.riftBossCooldown - safeDt);
    if (v6.riftBossCooldown <= 0) {
      summonRiftBoss(state);
    }
  }
}

export function getRiftSlayerRevenueBonusPct(state: GameState): number {
  const defeated = state.v16_6?.riftBossesDefeated ?? 0;
  return Math.min(30, defeated * 3);
}

export function applyV16_6SettlementEffects(state: GameState, report: SessionReport): SessionReport {
  if (!state.v16_6) state.v16_6 = createInitialV16_6State();
  const v6 = state.v16_6;
  const baseRevenue = Math.max(0, Math.round(report.ticketRevenue));

  // 1. Midnight Schedule Synergy Bonus
  const syn = evaluateScheduleSynergy(v6.schedule);
  const riftPct = getRiftSlayerRevenueBonusPct(state);
  const totalPct = syn.revenueBonusPct + riftPct;
  const extraRev = Math.round(baseRevenue * (totalPct / 100));

  let contractCash = 0;
  let contractRep = 0;
  if (v6.activeWingContractId) {
    const cDef = WING_SYNC_CONTRACTS.find((c) => c.id === v6.activeWingContractId);
    if (cDef) {
      const lostCount = (state.guests ?? []).filter((g) => g.action === 'wrong_turn').length;
      const met =
        (cDef.id === 'contract_tri_wing_pulse' && report.satisfaction >= 72) ||
        (cDef.id === 'contract_zero_lost_run' && lostCount === 0) ||
        (cDef.id === 'contract_symphony_encore' &&
          (v6.schedule.enabled || (state.v16_5?.grandFinaleTimer ?? 0) > 0));
      if (met) {
        contractCash = cDef.rewardCash;
        contractRep = cDef.rewardRep;
        v6.wingContractsCompleted += 1;
        addEctoplasmShards(state, cDef.rewardShards);
        state.reputation = Math.min(100, state.reputation + contractRep);
        state.consoleState.lastActionNote = `三翼合約「${cDef.title}」達成！獎金 +$${contractCash}、+${cDef.rewardShards} 靈質。`;
      }
    }
  }

  if (syn.extraShards > 0) {
    addEctoplasmShards(state, syn.extraShards);
  }

  // Compute compact one-page settlement breakdown for UI
  const mov = getSymphonyMovementDef(state.v16_5?.activeMovement);
  const symphonyEst = Math.round(baseRevenue * Math.max(0, mov.revenueMult - 1));
  const relicEst = Math.round(baseRevenue * Math.min(0.35, ((state.v16_4?.forgedRelicIds?.length ?? 0) * 0.025)));
  const satFactor =
    report.satisfaction >= 82
      ? '交響與演出節奏極佳'
      : report.satisfaction >= 65
        ? '整體動線平穩，可升級引導拉高口碑'
        : '部分遊客偏卡或受驚不足，建議啟用貴賓圓舞';

  v6.lastSettlementBreakdown = {
    baseRevenue,
    symphonyBonus: symphonyEst,
    relicAndMasteryBonus: relicEst,
    riftAndContractBonus: extraRev + contractCash,
    satisfactionKeyFactor: satFactor,
  };

  // Reset schedule act pointer for next session
  v6.schedule.currentAct = 1;

  return {
    ...report,
    ticketRevenue: report.ticketRevenue + extraRev + contractCash,
    netProfit: report.netProfit + extraRev + contractCash,
    satisfaction: Math.min(100, report.satisfaction + syn.satisfactionBonus),
  };
}
