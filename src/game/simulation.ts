import {
  ACHIEVEMENTS,
  ACTIVE_VENUE_THEME,
  AMBUSH_SPOTS,
  CHALLENGE_CONTRACTS,
  buildExpansionWaypoints,
  buildTourWaypoints,
  EXPANSION_BLUEPRINTS,
  GUEST_NAMES,
  GUEST_PANTS_PALETTE,
  GUEST_SEGMENTS,
  GUEST_SHIRT_PALETTE,
  INITIAL_COMPETITORS,
  INTERACTIVE_DECISION_EVENTS,
  INTERACTIVE_PROP_HOTSPOTS,
  PROP_SLOTS,
  LOAN_OFFERS,
  MERCH_CATALOG,
  SCARE_SCRIPTS,
  SEASONAL_THEMES,
  TECH_RESEARCH_CATALOG,
  WEATHER_CATALOG,
  MARKETING_CAMPAIGNS,
  MILESTONES,
  STAFF_ROSTER_CATALOG,
  UPGRADE_CATALOG,
} from './catalog';
import type {
  ActiveContractState,
  ActiveLoanState,
  BalanceState,
  BrandRating,
  CompetitorVenueState,
  ControlConsoleState,
  ExpansionPropTriggerState,
  ExpansionVenueDef,
  ExpansionVenueRunState,
  GameState,
  GuestAction,
  GuestReviewPost,
  GuestSegmentId,
  GuestState,
  InteractiveEventOption,
  InteractiveEventPrompt,
  MarketingCampaignId,
  FestivalId,
  InsurancePlanId,
  PowerGridState,
  PropSlotMode,
  PropTriggerState,
  RoomId,
  ScareScriptModeId,
  SeasonalThemeId,
  SessionDiagnostics,
  WeatherId,
  RandomEventNotice,
  SaveSlotMeta,
  SessionReport,
  SpeedMultiplier,
  StaffMember,
  UpgradeDef,
  VenueIncident,
  VenueMetrics,
  VenueStatus,
  VenueThemeId,
} from './types';
import {
  applyV5SettlementEffects,
  createInitialV5State,
  migrateV5State,
  V5_UPGRADES,
  V5_POLICIES,
  V5_RELICS,
} from './v5Systems';
import {
  applyV8SettlementEffects,
  computeV8Totals,
  createInitialV8State,
  migrateV8State,
  V8_UPGRADES,
} from './v8Systems';
import {
  applyV9SettlementEffects,
  canAscend,
  computeV9TalentBonuses,
  createInitialV9State,
  migrateV9State,
  V9_TALENTS,
} from './v9Systems';
import {
  applyV11SettlementEffects,
  createInitialV11State,
  migrateV11State,
} from './v11Systems';
import {
  applyMultiplexSettlementEffects,
  getUsherEscortTier,
  getWingForVenue,
  rescueLostGuests,
  triggerEscortSprint,
} from './multiplexSystem';
import {
  applyV15SettlementEffects,
  buyV15Batch,
  computeV15Totals,
  createInitialV15State,
  migrateV15State,
  V15_ITEMS,
} from './v15Systems';
import {
  applyV16SettlementEffects,
  advanceStaffMember,
  canScareMedium,
  createInitialV16Fields,
  MEDIUM_BOLDNESS,
  normalizeV16Fields,
  planSpecialGuests,
  reporterSnatchChance,
  studentPartyVerdict,
  TIMID_COUPLE_BOLDNESS,
} from './v16Systems';
import {
  createInitialV16_3State,
  normalizeV16_3State,
  syncDirectorMissions,
} from './v16_3Systems';
import {
  CURSED_RELIC_CATALOG,
  applyV16_4SettlementEffects,
  computeV16_4RelicBonuses,
  createInitialV16_4State,
  autoSocketBestRelics,
  normalizeV16_4State,
  tickNightCrisis,
  tickShowtime,
} from './v16_4Systems';
import {
  CATHEDRAL_SEALS,
  applyV16_5SettlementEffects,
  createInitialV16_5State,
  evaluateCathedralSeals,
  getSymphonyMovementDef,
  normalizeV16_5State,
  tickV16_5Systems,
} from './v16_5Systems';
import {
  applyV16_6SettlementEffects,
  createInitialV16_6State,
  normalizeV16_6State,
  tickV16_6Systems,
} from './v16_6Systems';
import {
  DIRECTOR_BOUNTIES,
  applyV16_7SettlementEffects,
  computeActiveResonances,
  createInitialV16_7State,
  normalizeV16_7State,
} from './v16_7Systems';
import {
  applyV16_8SettlementEffects,
  createInitialV16_8State,
  getNocturneFestivalDef,
  normalizeV16_8State,
  tickV16_8Systems,
} from './v16_8Systems';
import {
  applyV16_2SettlementEffects,
  createInitialV16_2State,
  PHANTOM_CODEX,
  getNightModifierDef,
  normalizeV16_2State,
  tickV16_2Systems,
} from './v16_2Systems';
import { buyV8Batch } from './v8Systems';
import { V9_GLOBAL_RIVALS, claimRivalBounty } from './v9Systems';
import { enableRecommendedPolicies } from './v5Systems';
import { runFleetTuneUp } from './v11Systems';
import {
  applyV4SettlementEffects,
  createInitialV4State,
  migrateV4State,
  V4_FACILITIES,
  V4_LEGEND_BADGES,
} from './v4Systems';
import {
  applyV3SettlementEffects,
  createInitialV3State,
  migrateV3State,
} from './v3Systems';
import {
  getCollisionWalls,
  GUEST_COLLISION_RADIUS,
  resolveWallCollisions,
} from './walls';

export const SAVE_STORAGE_PREFIX = 'haunt_tycoon_save_slot_';

/** Deterministic PRNG (Mulberry32) so tests & runs are reproducible when seeded */
export function nextRand(seed: number): { value: number; nextSeed: number } {
  let t = (seed + 0x6d2b79f5) | 0;
  const nextSeed = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextSeed };
}

export function createInitialPropsState(): PropTriggerState {
  return {
    wheelchairPos: 0,
    wheelchairActive: false,
    wheelchairTriggeredOnce: false,
    icuFlickerIntensity: 0.2,
    icuAlarmTimer: 0,
    pharmacyVialSlide: 0,
    pharmacyCabinetOpen: 0.2,
    pharmacyStage: 0,
    pharmacyDoorUnlocked: false,
    pharmacyDoorOpen: 0,
    archiveDoorUnlocked: false,
    archiveDoorOpen: 0,
    archiveExitWallUnlocked: false,
    archiveExitWallOpen: 0,
    returnPortalTheme: null,
    returnPortalCharge: 0,
    exitPortalPulse: 0,
    linenPopupHeight: 0,
    linenPopupTimer: 0,
    archiveTapePlaying: false,
    archiveTapeProgress: 0,
    archiveFlashTimer: 0,
    powerSurgeTimer: 0,
  };
}

export function createInitialExpansionProps(): ExpansionPropTriggerState {
  return {
    primaryPulse: 0,
    secondaryPulse: 0,
    finalePulse: 0,
    triggerCooldown: 0,
  };
}

export function createInitialConsoleState(): ControlConsoleState {
  return {
    manualScareCooldown: 0,
    intercomCooldown: 0,
    comboCount: 0,
    comboTimer: 0,
    lastActionNote: null,
  };
}

// === 存檔遷移邊界守門工具（壞資料只回退合法預設，不影響正常存檔） ===

/** 把未知值解析成有限數字；字串數字可正確轉換，物件／NaN／Infinity 回預設值 */
function finiteNumber(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** 有限數字並 clamp 到 [min, max] */
function clampFiniteNumber(raw: unknown, fallback: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, finiteNumber(raw, fallback)));
}

const WEATHER_IDS: readonly WeatherId[] = ['clear', 'rain', 'storm', 'blood_moon'];
const SEASONAL_THEME_IDS: readonly SeasonalThemeId[] = [
  'none',
  'summer_ghost',
  'halloween',
  'winter_asylum',
];
const INSURANCE_PLAN_IDS: readonly InsurancePlanId[] = ['none', 'basic', 'premium'];
const SCARE_SCRIPT_IDS: readonly ScareScriptModeId[] = ['balanced', 'crescendo', 'ambush', 'mystery'];
const CAMPAIGN_IDS: readonly MarketingCampaignId[] = [
  'none',
  'social_ads',
  'ghost_month',
  'influencer_collab',
];
const VENUE_STATUS_IDS: readonly VenueStatus[] = ['running', 'intermission', 'stopping', 'construction'];
const VENUE_THEME_IDS: readonly VenueThemeId[] = [
  'hospital',
  'manor',
  'lab',
  'morgue',
  'cinema',
  'subway',
  'cruise',
  'observatory',
  'amusement',
];
const BANNER_TONE_IDS: readonly RandomEventNotice['tone'][] = ['positive', 'negative', 'discovery'];
const WING_FOCUS_IDS: readonly GameState['wingFocus'][] = ['all', 'wing_a', 'wing_b', 'wing_c'];

/** 列舉白名單驗證：非法字串回對應預設值 */
function pickEnum<T extends string>(ids: readonly T[], raw: unknown, fallback: T): T {
  return typeof raw === 'string' && (ids as readonly string[]).includes(raw) ? (raw as T) : fallback;
}

const PROP_SLOT_MODES: readonly PropSlotMode[] = ['scare', 'atmosphere', 'guidance'];

/** 布林守門：僅 true 或字串 'true' 視為真；字串 "false"／0／null／undefined 一律 false */
function guardBool(raw: unknown): boolean {
  return raw === true || raw === 'true';
}

/** 可轉有限數字守門：排除 NaN／Infinity／非數字字串（字串 "1234" 視為合法） */
function finiteConvertible(raw: unknown): boolean {
  if (raw === null || raw === undefined) return false;
  const n = Number(raw);
  return Number.isFinite(n);
}

/** slotConfigs 逐值白名單守門：壞值回落該 slot 預設 mode；未知 slot id 不透傳 */
function normalizeSlotConfigs(raw: unknown): Record<string, PropSlotMode> {
  const out: Record<string, PropSlotMode> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const defaults = new Map(PROP_SLOTS.map((p) => [p.id, p.defaultMode] as const));
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const def = defaults.get(k);
    if (!def) continue;
    out[k] = pickEnum(PROP_SLOT_MODES, v, def);
  }
  return out;
}

/** 巢狀物件淺層守門：非純物件（含 null／陣列／字串）一律回 null */
function plainObjectOrNull<T>(raw: unknown): T | null {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as T) : null;
}

/** 字串守門：非字串回預設值 */
function asString(raw: unknown, fallback = ''): string {
  return typeof raw === 'string' ? raw : fallback;
}

/** 非負整數守門：NaN／Infinity／負值一律回落 0，其餘四捨五入 */
function nonNegativeInt(raw: unknown, fallback = 0): number {
  const n = finiteNumber(raw, fallback);
  return Math.max(0, Math.round(n));
}

/** 非負有限現金守門：購買／解鎖／雇用扣款前統一兜底，確保 NaN／Infinity／字串不繞過守衛 */
function guardCash(raw: unknown): number {
  return Math.max(0, finiteNumber(raw, 0));
}

/** 字串陣列守門：非陣列回落空陣列，過濾非字串條目 */
function guardStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
}

/** 客人列表守門：回傳保證為陣列的 GuestState[]（未經逐欄守門；用於即時迴圈前的形態兜底） */
function safeGuestList(raw: unknown): GuestState[] {
  return Array.isArray(raw) ? raw : [];
}

/** 員工列表守門：回傳保證為陣列的 StaffMember[]（未經逐欄守門；用於即時迴圈前的形態兜底） */
function safeStaffList(raw: unknown): StaffMember[] {
  return Array.isArray(raw) ? raw : [];
}

/** 結算報告列表守門：回傳保證為陣列的 SessionReport[]（用於即時迴圈前的形態兜底） */
function safeReportList(raw: unknown): SessionReport[] {
  return Array.isArray(raw) ? raw : [];
}

/** 客人即時數值欄位兜底：scareCount／stuckSeconds／photoCount 等進入聚合前夾成非負有限數 */
function safeGuestCount(raw: unknown, fallback = 0): number {
  return Math.max(0, finiteNumber(raw, fallback));
}

/** 場館主題陣列守門：僅保留合法 VenueThemeId，其餘回落空陣列 */
function guardVenueThemes(raw: unknown): VenueThemeId[] {
  return guardStringArray(raw).filter((x): x is VenueThemeId =>
    (VENUE_THEME_IDS as readonly string[]).includes(x),
  );
}

/** 選填有限數字守門：null／undefined／非有限值回 undefined（省略該欄），字串數字可轉換 */
function optFiniteNumber(raw: unknown): number | undefined {
  if (raw === null || raw === undefined) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

/** 巢狀合約狀態守門：必要字串欄位壞掉整筆回 null */
function normalizeContract(raw: unknown): ActiveContractState | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.contractId !== 'string') return null;
  return {
    contractId: obj.contractId,
    progress: Math.max(0, Math.round(finiteNumber(obj.progress, 0))),
    acceptedAtSession: Math.max(0, Math.round(finiteNumber(obj.acceptedAtSession, 0))),
  };
}

/** 巢狀貸款狀態守門：必要字串欄位壞掉整筆回 null；金額非負、期數非負整數 */
function normalizeLoan(raw: unknown): ActiveLoanState | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.offerId !== 'string' || typeof obj.name !== 'string') return null;
  return {
    offerId: obj.offerId,
    name: obj.name,
    remainingBalance: Math.max(0, finiteNumber(obj.remainingBalance, 0)),
    perSessionPayment: Math.max(0, finiteNumber(obj.perSessionPayment, 0)),
    sessionsLeft: nonNegativeInt(obj.sessionsLeft, 0),
  };
}

/** 事件選項守門：id 僅接受 'a'／'b'；選填數字不存在或非有限值時省略，不塞 NaN */
function normalizeOption(raw: unknown): InteractiveEventOption | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (obj.id !== 'a' && obj.id !== 'b') return null;
  const option: InteractiveEventOption = {
    id: obj.id,
    label: asString(obj.label),
    summary: asString(obj.summary),
    cashDelta: finiteNumber(obj.cashDelta, 0),
    reputationDelta: finiteNumber(obj.reputationDelta, 0),
  };
  if (typeof obj.durabilityDelta === 'number' && Number.isFinite(obj.durabilityDelta)) {
    option.durabilityDelta = obj.durabilityDelta;
  }
  if (typeof obj.satisfactionBonus === 'number' && Number.isFinite(obj.satisfactionBonus)) {
    option.satisfactionBonus = obj.satisfactionBonus;
  }
  return option;
}

/** 決策事件守門：兩個選項任一不合法，整個事件回 null */
function normalizePrompt(raw: unknown): InteractiveEventPrompt | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  const optionA = normalizeOption(obj.optionA);
  const optionB = normalizeOption(obj.optionB);
  if (!optionA || !optionB) return null;
  return {
    id: asString(obj.id),
    title: asString(obj.title),
    description: asString(obj.description),
    venueTheme: pickEnum(VENUE_THEME_IDS, obj.venueTheme, 'hospital'),
    optionA,
    optionB,
  };
}

/** 活動橫幅守門：tone 白名單回落 'positive'，sessionNumber 非負整數 */
function normalizeBanner(raw: unknown): RandomEventNotice | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  return {
    id: asString(obj.id),
    title: asString(obj.title),
    description: asString(obj.description),
    impactText: asString(obj.impactText),
    tone: pickEnum(BANNER_TONE_IDS, obj.tone, 'positive'),
    sessionNumber: nonNegativeInt(obj.sessionNumber, 0),
  };
}

// === staff / competitors / reviews 陣列元素層逐欄守門（兩條載入路徑複用） ===

const STAFF_ROLE_IDS: readonly StaffMember['role'][] = ['actor', 'technician'];
const STAFF_AI_STATE_IDS: readonly NonNullable<StaffMember['aiState']>[] = [
  'patrolling',
  'ambushing',
  'striking',
  'repairing',
  'resting',
];
const REVIEW_SOURCE_IDS: readonly GuestReviewPost['source'][] = ['gemini', 'local'];
const INCIDENT_KIND_IDS: readonly VenueIncident['kind'][] = ['blackout', 'broken_rig'];
const GUEST_ACTION_IDS: readonly GuestAction[] = [
  'registering',
  'walking',
  'investigating',
  'solving',
  'scared',
  'fleeing',
  'photographing',
  'stuck',
  'wrong_turn',
  'listening',
  'portal_transit',
  'evacuating',
  'exited',
];
const GUEST_SEGMENT_IDS: readonly GuestSegmentId[] = [
  'standard',
  'couple',
  'hardcore',
  'explorer',
  'influencer',
  'night_student',
  'vip',
  'reporter',
  'medium',
];
const ROOM_IDS: readonly RoomId[] = [
  'hub',
  'entry_corridor',
  'lobby',
  'corridor',
  'ward',
  'icu',
  'pharmacy',
  'archive_passage',
  'linen',
  'archive',
  'exit_corridor',
  'hidden',
];
const BALANCE_IDS: readonly BalanceState[] = ['剛好', '太嚇', '太卡'];

/** 成員守門：非純物件或 id 非字串整筆捨棄；選填 aiState／x／z／targetSpotId 非法即省略 */
function normalizeStaffMember(raw: unknown): StaffMember | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.id !== 'string') return null;
  const member: StaffMember = {
    id: obj.id,
    name: asString(obj.name),
    role: pickEnum(STAFF_ROLE_IDS, obj.role, 'actor'),
    title: asString(obj.title),
    assignedVenue: pickEnum(VENUE_THEME_IDS, obj.assignedVenue, 'hospital'),
    skill: clampFiniteNumber(obj.skill, 0, 0, 12),
    stamina: clampFiniteNumber(obj.stamina, 0, 0, 100),
    salaryPerSession: Math.max(0, finiteNumber(obj.salaryPerSession, 0)),
    resting: Boolean(obj.resting),
    cooldown: Math.max(0, finiteNumber(obj.cooldown, 0)),
    stress: clampFiniteNumber(obj.stress, 0, 0, 100),
    fearFlash: Math.max(0, finiteNumber(obj.fearFlash, 0)),
    noticeTurns: nonNegativeInt(obj.noticeTurns, 0),
  };
  if (typeof obj.quit === 'boolean') member.quit = obj.quit;
  const aiState = obj.aiState;
  if (typeof aiState === 'string' && STAFF_AI_STATE_IDS.includes(aiState as NonNullable<StaffMember['aiState']>)) {
    member.aiState = aiState as NonNullable<StaffMember['aiState']>;
  }
  if (typeof obj.x === 'number' && Number.isFinite(obj.x)) member.x = obj.x;
  if (typeof obj.z === 'number' && Number.isFinite(obj.z)) member.z = obj.z;
  if (typeof obj.targetSpotId === 'string') member.targetSpotId = obj.targetSpotId;
  return member;
}

/** 對手館別守門：非純物件或 id 非字串整筆捨棄；rating 夾 0..100，surpassed 布林 coerce */
function normalizeCompetitor(raw: unknown): CompetitorVenueState | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.id !== 'string') return null;
  return {
    id: obj.id,
    name: asString(obj.name),
    specialty: asString(obj.specialty),
    rating: clampFiniteNumber(obj.rating, 0, 0, 100),
    surpassed: Boolean(obj.surpassed),
  };
}

/** 住客評價守門：tags 濾除非字串；rating 夾 1..5；source／venueTheme 非法回落預設 */
function normalizeReview(raw: unknown): GuestReviewPost | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.id !== 'string') return null;
  const tags = Array.isArray(obj.tags)
    ? obj.tags.filter((t): t is string => typeof t === 'string')
    : [];
  return {
    id: obj.id,
    sessionNumber: nonNegativeInt(obj.sessionNumber, 0),
    venueTheme: pickEnum(VENUE_THEME_IDS, obj.venueTheme, 'hospital'),
    venueName: asString(obj.venueName),
    author: asString(obj.author),
    handle: asString(obj.handle),
    rating: clampFiniteNumber(obj.rating, 1, 1, 5),
    text: asString(obj.text),
    tags,
    source: pickEnum(REVIEW_SOURCE_IDS, obj.source, 'local'),
    timestamp: asString(obj.timestamp),
  };
}

/** 成員列表：非陣列回空陣列，壞元素過濾 */
function normalizeStaffList(raw: unknown): StaffMember[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeStaffMember)
    .filter((m): m is StaffMember => m !== null);
}

/** 評價列表：非陣列回空陣列，壞元素過濾 */
function normalizeReviewList(raw: unknown): GuestReviewPost[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeReview)
    .filter((r): r is GuestReviewPost => r !== null);
}

/**
 * 對手列表：保留既有行為差異——非陣列回 INITIAL_COMPETITORS 複製；
 * 陣列則逐元素守門並過濾壞元素。
 */
function normalizeCompetitorList(raw: unknown): CompetitorVenueState[] {
  if (!Array.isArray(raw)) return INITIAL_COMPETITORS.map((c) => ({ ...c }));
  return raw
    .map(normalizeCompetitor)
    .filter((c): c is CompetitorVenueState => c !== null);
}

/** 突發事故守門：非純物件或 id 非字串整筆捨棄；kind／venueTheme 白名單，進度與剩餘時間夾值 */
function normalizeIncident(raw: unknown): VenueIncident | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.id !== 'string') return null;
  return {
    id: obj.id,
    venueTheme: pickEnum(VENUE_THEME_IDS, obj.venueTheme, 'hospital'),
    kind: pickEnum(INCIDENT_KIND_IDS, obj.kind, 'broken_rig'),
    label: asString(obj.label),
    x: finiteNumber(obj.x, 0),
    z: finiteNumber(obj.z, 0),
    repairProgress: clampFiniteNumber(obj.repairProgress, 0, 0, 100),
    remainingSeconds: Math.max(0, finiteNumber(obj.remainingSeconds, 0)),
  };
}

/** 事故列表：非陣列回空陣列，壞元素過濾 */
function normalizeIncidentList(raw: unknown): VenueIncident[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeIncident)
    .filter((i): i is VenueIncident => i !== null);
}

/** 客人狀態守門：非純物件或 id 非字串整筆捨棄；即時旗標布林 coerce，區間數值夾值，選填欄非法省略 */
function normalizeGuest(raw: unknown): GuestState | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  if (typeof obj.id !== 'string') return null;
  const guest: GuestState = {
    id: obj.id,
    name: asString(obj.name),
    shirtColor: Math.max(0, finiteNumber(obj.shirtColor, 0)),
    pantsColor: Math.max(0, finiteNumber(obj.pantsColor, 0)),
    hairColor: Math.max(0, finiteNumber(obj.hairColor, 0)),
    boldness: clampFiniteNumber(obj.boldness, 0.5, 0, 1),
    puzzleSkill: clampFiniteNumber(obj.puzzleSkill, 0.5, 0, 1),
    curiosity: clampFiniteNumber(obj.curiosity, 0.5, 0, 1),
    x: finiteNumber(obj.x, 0),
    z: finiteNumber(obj.z, 0),
    rotationY: finiteNumber(obj.rotationY, 0),
    speed: Math.max(0, finiteNumber(obj.speed, 0)),
    waypointIndex: nonNegativeInt(obj.waypointIndex, 0),
    action: pickEnum(GUEST_ACTION_IDS, obj.action, 'walking'),
    actionTimer: Math.max(0, finiteNumber(obj.actionTimer, 0)),
    reactionCooldown: Math.max(0, finiteNumber(obj.reactionCooldown, 0)),
    scareCount: nonNegativeInt(obj.scareCount, 0),
    stuckSeconds: Math.max(0, finiteNumber(obj.stuckSeconds, 0)),
    photoCount: nonNegativeInt(obj.photoCount, 0),
    satisfactionContrib: finiteNumber(obj.satisfactionContrib, 0),
    hasFlashlight: Boolean(obj.hasFlashlight),
    flashPulse: Math.max(0, finiteNumber(obj.flashPulse, 0)),
    currentRoom: pickEnum(ROOM_IDS, obj.currentRoom, 'hub'),
    exited: Boolean(obj.exited),
  };
  if (typeof obj.segment === 'string' && GUEST_SEGMENT_IDS.includes(obj.segment as GuestSegmentId)) {
    guest.segment = obj.segment as GuestSegmentId;
  }
  if (typeof obj.justTeleported === 'boolean') guest.justTeleported = obj.justTeleported;
  if (typeof obj.carryingUmbrella === 'boolean') guest.carryingUmbrella = obj.carryingUmbrella;
  if (typeof obj.tookWrongTurn === 'boolean') guest.tookWrongTurn = obj.tookWrongTurn;
  if (typeof obj.timid === 'boolean') guest.timid = obj.timid;
  if (typeof obj.streamer === 'boolean') guest.streamer = obj.streamer;
  if (typeof obj.partyId === 'string') guest.partyId = obj.partyId;
  if (typeof obj.troublemakerId === 'string') guest.troublemakerId = obj.troublemakerId;
  if (obj.reporterState === 'observing' || obj.reporterState === 'snapping' || obj.reporterState === 'leaving') {
    guest.reporterState = obj.reporterState;
  }
  return guest;
}

/** 客人列表：非陣列回空陣列，壞元素過濾 */
function normalizeGuestList(raw: unknown): GuestState[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeGuest)
    .filter((g): g is GuestState => g !== null);
}

/** 結算報告守門：展示用途，核心數值有限守門與區間夾值；金流欄位保留可負值，選填欄非法省略 */
function normalizeReport(raw: unknown): SessionReport | null {
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return null;
  const highlights = Array.isArray(obj.guestHighlights)
    ? obj.guestHighlights.filter((t): t is string => typeof t === 'string')
    : [];
  const report: SessionReport = {
    sessionNumber: nonNegativeInt(obj.sessionNumber, 0),
    timestamp: asString(obj.timestamp),
    groupSize: nonNegativeInt(obj.groupSize, 0),
    wasForcedStop: Boolean(obj.wasForcedStop),
    satisfaction: clampFiniteNumber(obj.satisfaction, 50, 0, 100),
    durationSeconds: Math.max(0, finiteNumber(obj.durationSeconds, 0)),
    ticketRevenue: finiteNumber(obj.ticketRevenue, 0),
    souvenirRevenue: finiteNumber(obj.souvenirRevenue, 0),
    charterRevenue: finiteNumber(obj.charterRevenue, 0),
    maintenanceCost: finiteNumber(obj.maintenanceCost, 0),
    compensationCost: finiteNumber(obj.compensationCost, 0),
    netProfit: finiteNumber(obj.netProfit, 0),
    reputationBefore: finiteNumber(obj.reputationBefore, 0),
    reputationAfter: finiteNumber(obj.reputationAfter, 0),
    reputationDelta: finiteNumber(obj.reputationDelta, 0),
    balanceAtRun: pickEnum(BALANCE_IDS, obj.balanceAtRun, '剛好'),
    bottleneckRoom: asString(obj.bottleneckRoom),
    favoriteFeature: asString(obj.favoriteFeature),
    weakestFeature: asString(obj.weakestFeature),
    guestHighlights: highlights,
    upgradeSuggestion: asString(obj.upgradeSuggestion),
  };
  if (typeof obj.venueTheme === 'string' && VENUE_THEME_IDS.includes(obj.venueTheme as VenueThemeId)) {
    report.venueTheme = obj.venueTheme as VenueThemeId;
  }
  if (typeof obj.venueName === 'string') report.venueName = obj.venueName;
  const staffSalary = optFiniteNumber(obj.staffSalaryCost);
  if (staffSalary !== undefined) report.staffSalaryCost = staffSalary;
  const marketingCost = optFiniteNumber(obj.marketingCost);
  if (marketingCost !== undefined) report.marketingCost = marketingCost;
  if (typeof obj.suggestedUpgradeId === 'string') report.suggestedUpgradeId = obj.suggestedUpgradeId;
  const banner = normalizeBanner(obj.randomEvent);
  if (banner) report.randomEvent = banner;
  const comboPeak = optFiniteNumber(obj.manualComboPeak);
  if (comboPeak !== undefined) report.manualComboPeak = Math.max(0, comboPeak);
  const diag = plainObjectOrNull<Record<string, unknown>>(obj.diagnostics);
  if (diag) {
    report.diagnostics = {
      atmosphereScore: finiteNumber(diag.atmosphereScore, 0),
      scareScore: finiteNumber(diag.scareScore, 0),
      flowScore: finiteNumber(diag.flowScore, 0),
      valueScore: finiteNumber(diag.valueScore, 0),
    };
  }
  const loan = optFiniteNumber(obj.loanPayment);
  if (loan !== undefined) report.loanPayment = Math.max(0, loan);
  if (typeof obj.weatherAtRun === 'string' && WEATHER_IDS.includes(obj.weatherAtRun as WeatherId)) {
    report.weatherAtRun = obj.weatherAtRun as WeatherId;
  }
  const franchise = optFiniteNumber(obj.franchiseRevenue);
  if (franchise !== undefined) report.franchiseRevenue = franchise;
  return report;
}

/** 報告列表：非陣列回空陣列，壞元素過濾 */
function normalizeReportList(raw: unknown): SessionReport[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeReport)
    .filter((r): r is SessionReport => r !== null);
}

/** 控制台狀態淺層守門：計時／連擊數非負有限，提示字串守門，道具冷卻表逐欄有限數字 */
function normalizeConsoleState(raw: unknown): ControlConsoleState {
  const base = createInitialConsoleState();
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  if (!obj) return base;
  const out: ControlConsoleState = {
    ...base,
    manualScareCooldown: Math.max(0, finiteNumber(obj.manualScareCooldown, base.manualScareCooldown)),
    intercomCooldown: Math.max(0, finiteNumber(obj.intercomCooldown, base.intercomCooldown)),
    comboCount: nonNegativeInt(obj.comboCount, base.comboCount),
    comboTimer: Math.max(0, finiteNumber(obj.comboTimer, base.comboTimer)),
    lastActionNote: typeof obj.lastActionNote === 'string' ? obj.lastActionNote : null,
  };
  if (obj.propCooldowns && typeof obj.propCooldowns === 'object' && !Array.isArray(obj.propCooldowns)) {
    const cooldowns: Record<string, number> = {};
    for (const [k, v] of Object.entries(obj.propCooldowns)) {
      const n = Number(v);
      if (Number.isFinite(n)) cooldowns[k] = Math.max(0, n);
    }
    out.propCooldowns = cooldowns;
  }
  return out;
}

// === props 巢狀淺層守門 ===

const PROP_BOOL_KEYS = [
  'wheelchairActive',
  'wheelchairTriggeredOnce',
  'pharmacyDoorUnlocked',
  'archiveDoorUnlocked',
  'archiveExitWallUnlocked',
  'archiveTapePlaying',
] as const;

const PROP_SLIDER_KEYS = [
  'wheelchairPos',
  'icuFlickerIntensity',
  'pharmacyVialSlide',
  'pharmacyCabinetOpen',
  'pharmacyDoorOpen',
  'archiveDoorOpen',
  'archiveExitWallOpen',
  'returnPortalCharge',
  'exitPortalPulse',
  'linenPopupHeight',
  'archiveTapeProgress',
] as const;

const PROP_TIMER_KEYS = [
  'icuAlarmTimer',
  'linenPopupTimer',
  'archiveFlashTimer',
  'powerSurgeTimer',
] as const;

/** props 淺層守門：以 createInitialPropsState() 為基準逐欄覆蓋；整體壞型別回初始狀態 */
function normalizeProps(raw: unknown): PropTriggerState {
  const base = createInitialPropsState();
  const obj = plainObjectOrNull<Record<string, unknown>>(raw);
  const out: PropTriggerState = { ...base };
  if (!obj) return out;
  for (const k of PROP_BOOL_KEYS) {
    out[k] = Boolean(obj[k]);
  }
  for (const k of PROP_SLIDER_KEYS) {
    out[k] = clampFiniteNumber(obj[k], base[k], 0, 1);
  }
  for (const k of PROP_TIMER_KEYS) {
    out[k] = Math.max(0, finiteNumber(obj[k], base[k]));
  }
  const stage = Math.max(0, Math.min(2, Math.round(finiteNumber(obj.pharmacyStage, 0))));
  out.pharmacyStage = stage as 0 | 1 | 2;
  const themeRaw = obj.returnPortalTheme;
  out.returnPortalTheme =
    typeof themeRaw === 'string' && (VENUE_THEME_IDS as readonly string[]).includes(themeRaw)
      ? (themeRaw as VenueThemeId)
      : null;
  return out;
}

/**
 * 正規化擴館 run 集合：逐館檢查 guests 陣列、補 props／returnPortalTheme、必要數值欄位 coerce；
 * 沿用既有「未解鎖館別自動建 run」的邏輯。loadFromSlot 與 importSaveJson 兩路徑複用。
 */
function normalizeExpansionRuns(
  raw: unknown,
  unlockedVenues: VenueThemeId[],
  seedStart: number,
): {
  runs: Partial<Record<Exclude<VenueThemeId, 'hospital'>, ExpansionVenueRunState>>;
  nextSeed: number;
} {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, Partial<ExpansionVenueRunState> | undefined>)
      : {};
  const runs: Partial<Record<Exclude<VenueThemeId, 'hospital'>, ExpansionVenueRunState>> = {};
  for (const [k, v] of Object.entries(source)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      runs[k as Exclude<VenueThemeId, 'hospital'>] = v as ExpansionVenueRunState;
    }
  }
  let seed = seedStart;
  for (const v of unlockedVenues) {
    if (v !== 'hospital' && !runs[v]) {
      const created = createExpansionVenueRun(v, seed, 1);
      runs[v] = created.run;
      seed = created.nextSeed;
    }
  }
  for (const k of Object.keys(runs) as Exclude<VenueThemeId, 'hospital'>[]) {
    const r = runs[k];
    if (!r || typeof r !== 'object') continue;
    runs[k] = {
      ...r,
      themeId: r.themeId ?? k,
      guests: Array.isArray(r.guests) ? r.guests : [],
      props:
        r.props && typeof r.props === 'object' && !Array.isArray(r.props)
          ? { ...createInitialExpansionProps(), ...r.props }
          : createInitialExpansionProps(),
      sessionElapsed: Math.max(0, finiteNumber(r.sessionElapsed, 0)),
      intermissionTimer: Math.max(0, finiteNumber(r.intermissionTimer, 0)),
      sessionCount: Math.max(0, Math.round(finiteNumber(r.sessionCount, 0))),
      returnPortalCharge: clampFiniteNumber(r.returnPortalCharge, 0, 0, 1),
      exitPortalPulse: clampFiniteNumber(r.exitPortalPulse, 0, 0, 1),
      status: pickEnum(VENUE_STATUS_IDS, r.status, 'running'),
    };
  }
  return { runs, nextSeed: seed };
}

/**
 * Computes auto-balanced venue metrics strictly from purchased upgrades.
 * No manual terror/hint sliders exist — system translates facility mix into 剛好 / 太嚇 / 太卡.
 */
export function computeVenueMetrics(
  purchasedUpgrades: string[],
  themeId: VenueThemeId = 'hospital',
  slotConfigs?: Record<string, PropSlotMode>,
): VenueMetrics {
  const baseByTheme: Record<VenueThemeId, { atmo: number; scare: number; guide: number }> = {
    hospital: { atmo: 22, scare: 20, guide: 24 },
    morgue: { atmo: 38, scare: 42, guide: 34 },
    manor: { atmo: 42, scare: 32, guide: 40 },
    lab: { atmo: 46, scare: 48, guide: 38 },
    cinema: { atmo: 50, scare: 46, guide: 44 },
    subway: { atmo: 54, scare: 50, guide: 46 },
    cruise: { atmo: 58, scare: 54, guide: 50 },
    observatory: { atmo: 62, scare: 58, guide: 54 },
    amusement: { atmo: 52, scare: 48, guide: 42 },
  };
  const base = baseByTheme[themeId] ?? baseByTheme.hospital;
  let atmosphere = base.atmo;
  let scare = base.scare;
  let guidance = base.guide;
  let fogLevel = themeId === 'morgue' ? 1 : 0;
  let capacityBonus = 0;
  let linenUnlocked = false;
  let hiddenRoomUnlocked = false;
  let souvenirUnlocked = false;
  let charterUnlocked = false;

  if (slotConfigs) {
    for (const slot of PROP_SLOTS) {
      if (slot.venueTheme !== themeId) continue;
      const mode = slotConfigs[slot.id];
      if (!mode || mode === slot.defaultMode) continue;
      if (mode === 'scare') { scare += 8; atmosphere += 2; }
      else if (mode === 'atmosphere') { atmosphere += 10; }
      else if (mode === 'guidance') { guidance += 10; }
    }
  }
  const set = new Set(purchasedUpgrades);
  for (const up of UPGRADE_CATALOG) {
    if ((up.venueTheme ?? 'hospital') !== themeId) continue;
    if (!set.has(up.id)) continue;
    atmosphere += up.atmosphereDelta;
    scare += up.scareDelta;
    guidance += up.guidanceDelta;
    if (up.fogDelta) fogLevel += up.fogDelta;
    if (up.capacityBonus) capacityBonus += up.capacityBonus;
    if (up.unlocksRoom === 'linen') linenUnlocked = true;
    if (up.unlocksRoom === 'hidden') hiddenRoomUnlocked = true;
    if (up.unlocksSouvenir) souvenirUnlocked = true;
    if (up.unlocksCharter) charterUnlocked = true;
  }

  // Clamp fogLevel 0..3
  fogLevel = Math.min(3, Math.max(0, fogLevel));

  // Auto-balance judgment: 剛好 / 太嚇 / 太卡
  let balanceStatus: BalanceState = '剛好';
  let balanceNote = '恐怖張力與解謎引導節奏均衡，多數遊客能流暢完成全場。';

  // If scare outpaces atmosphere + guidance heavily -> 太嚇
  if (scare - atmosphere > 18 && scare > 38) {
    balanceStatus = '太嚇';
    balanceNote = '驚嚇強度高於氛圍鋪陳，部分遊客容易被嚇跑而錯過線索，建議補齊氛圍或引導升級。';
  } else if (guidance < 26 || (linenUnlocked && guidance < 36) || (scare + atmosphere) / 2 - guidance > 24) {
    balanceStatus = '太卡';
    balanceNote = '藥劑室謎題與走廊指引偏弱，遊客容易在配藥環節卡關，建議升級指示牌或處方提示。';
  }

  const minGroupSize = Math.min(4, 2 + Math.floor(capacityBonus / 2));
  const maxGroupSize = Math.min(5, 3 + capacityBonus);

  // Recommended ticket price scales with facility richness
  const richness = atmosphere + scare + guidance;
  const recommendedTicketPrice = Math.round((120 + richness * 1.15) / 10) * 10;

  // Maintenance cost scales gently by phase (hardware upkeep)
  const maintenancePerSession = 25 + purchasedUpgrades.length * 14 + (charterUnlocked ? 45 : 0);

  return {
    atmosphere,
    scare,
    guidance,
    fogLevel,
    balanceStatus,
    balanceNote,
    minGroupSize,
    maxGroupSize,
    recommendedTicketPrice,
    linenUnlocked,
    hiddenRoomUnlocked,
    souvenirUnlocked,
    charterUnlocked,
    maintenancePerSession,
  };
}

export function canPurchaseUpgrade(
  state: GameState,
  upgradeId: string,
): { allowed: boolean; reason?: string } {
  const def = UPGRADE_CATALOG.find((u) => u.id === upgradeId);
  if (!def) return { allowed: false, reason: '找不到升級項目' };

  const owned = Array.isArray(state.purchasedUpgrades) ? state.purchasedUpgrades : [];
  if (owned.includes(upgradeId)) {
    return { allowed: false, reason: '已完成安裝' };
  }

  const targetVenue: VenueThemeId = def.venueTheme ?? 'hospital';
  if (targetVenue !== 'hospital') {
    if (!(state.unlockedVenues ?? ['hospital']).includes(targetVenue)) {
      return { allowed: false, reason: '需先於總大廳解封對應分館方可安裝升級' };
    }
    const run = state.expansionRuns?.[targetVenue];
    const runStatus = run?.status ?? 'running';
    if (runStatus !== 'construction' && runStatus !== 'intermission') {
      return { allowed: false, reason: '該分館運行中，請先對本分館執行空檔停工或強制停工' };
    }
    const runGuests = Array.isArray(run?.guests) ? run!.guests : [];
    if (runGuests.some((g) => !g.exited)) {
      return { allowed: false, reason: '分館內仍有遊客，請待離場後再進行改裝' };
    }
  } else {
    if (state.venueStatus !== 'construction' && state.venueStatus !== 'intermission') {
      return { allowed: false, reason: '場次運行中鎖定硬體改裝，請先停工施工' };
    }
    const venueGuests = Array.isArray(state.guests) ? state.guests : [];
    if (venueGuests.some((g) => !g.exited)) {
      return { allowed: false, reason: '場內仍有遊客，請待離場或強制停工後再施工' };
    }
  }

  const discovered = Array.isArray(state.discoveredSpecials) ? state.discoveredSpecials : [];
  if (def.isSpecial && !discovered.includes(upgradeId)) {
    return { allowed: false, reason: '尚未透過事件或彩蛋解鎖此特殊槽位' };
  }

  for (const req of def.requires) {
    if (!owned.includes(req)) {
      const reqDef = UPGRADE_CATALOG.find((u) => u.id === req);
      return {
        allowed: false,
        reason: `需先解鎖前置項目：${reqDef ? reqDef.name : req}`,
      };
    }
  }

  const cash = finiteNumber(state.cash, 0);
  if (cash < def.cost) {
    return { allowed: false, reason: `資金不足（尚缺 $${def.cost - cash}）` };
  }

  return { allowed: true };
}

/** 派生午夜時段是否成立（不新增存檔欄位，從既有 state 推導） */
export function isMidnightActive(state: GameState): boolean {
  const banner = state.activeEventBanner;
  const bannerText = banner ? `${banner.title ?? ''} ${banner.description ?? ''}` : '';
  return (
    bannerText.includes('午夜') ||
    bannerText.includes('03:33') ||
    bannerText.includes('凌晨') ||
    state.sessionElapsed >= 45
  );
}

/** 派生靈媒驚嚇前置條件（不新增存檔欄位，從既有 state 推導） */
function deriveMediumConditions(state: GameState): { midnightActive: boolean; mirrorMazeActive: boolean } {
  const midnightActive = isMidnightActive(state);
  const mirrorMazeActive =
    state.activeVenue === 'amusement' ||
    (Array.isArray(state.unlockedVenues) && state.unlockedVenues.includes('amusement'));
  return { midnightActive, mirrorMazeActive };
}

export function createTourGroup(
  seedInput: number,
  metrics: VenueMetrics,
  sessionNumber: number,
  campaignId: MarketingCampaignId = 'none',
  opts: { reporterRisk?: number; adsTier?: number; securityLevel?: number; hasVipMember?: boolean } = {},
): { guests: GuestState[]; groupType: string; nextSeed: number } {
  let seed = seedInput;
  const campaign = MARKETING_CAMPAIGNS.find((c) => c.id === campaignId) ?? MARKETING_CAMPAIGNS[0];
  const segmentDef = GUEST_SEGMENTS[campaign.preferredSegment] ?? GUEST_SEGMENTS.standard;
  const rSize = nextRand(seed);
  seed = rSize.nextSeed;
  const span = Math.max(1, metrics.maxGroupSize - metrics.minGroupSize + 1);
  const baseSize = metrics.minGroupSize + Math.floor(rSize.value * span);
  const groupSize = Math.min(8, baseSize + (campaign.extraGuests > 0 ? Math.min(2, campaign.extraGuests) : 0));

  // 特殊客群抽樣標記（靈媒／記者／膽小情侶／VIP／學生團）
  const { plans } = planSpecialGuests(groupSize, seedInput, sessionNumber, {
    reporterRisk: opts.reporterRisk ?? 0,
    adsTier: opts.adsTier ?? 0,
    securityLevel: opts.securityLevel ?? 0,
    hasVipMember: opts.hasVipMember ?? false,
  });

  // Early stage: generic group; later sessions hint at emerging group types
  const groupTypes =
    sessionNumber < 4
      ? ['一般預約散客團']
      : ['一般預約散客團', '大學生探險團', '情侶雙人小團', '膽大拍照同好團'];
  const rType = nextRand(seed);
  seed = rType.nextSeed;
  const groupType = groupTypes[Math.floor(rType.value * groupTypes.length)];

  const guests: GuestState[] = [];
  for (let i = 0; i < groupSize; i++) {
    const plan = plans[i] ?? null;
    const effectiveSegment = plan?.segment ?? campaign.preferredSegment;
    const effDef = GUEST_SEGMENTS[effectiveSegment] ?? segmentDef;
    const r1 = nextRand(seed);
    seed = r1.nextSeed;
    const r2 = nextRand(seed);
    seed = r2.nextSeed;
    const r3 = nextRand(seed);
    seed = r3.nextSeed;

    const nameIdx = (sessionNumber * 3 + i * 5 + Math.floor(r1.value * 4)) % GUEST_NAMES.length;
    const shirtColor = GUEST_SHIRT_PALETTE[(sessionNumber + i) % GUEST_SHIRT_PALETTE.length];
    const pantsColor = GUEST_PANTS_PALETTE[(sessionNumber + i * 2) % GUEST_PANTS_PALETTE.length];

    const boldBase = plan?.timid
      ? TIMID_COUPLE_BOLDNESS
      : effectiveSegment === 'medium'
        ? MEDIUM_BOLDNESS
        : effDef.boldnessRange[0] + r1.value * (effDef.boldnessRange[1] - effDef.boldnessRange[0]);

    guests.push({
      id: `g_${sessionNumber}_${i}`,
      name: GUEST_NAMES[nameIdx],
      shirtColor,
      pantsColor,
      hairColor: i % 2 === 0 ? 0x1c1917 : 0x3a2c22,
      segment: effectiveSegment,
      boldness: boldBase,
      puzzleSkill: effDef.puzzleRange[0] + r2.value * (effDef.puzzleRange[1] - effDef.puzzleRange[0]),
      curiosity: effDef.curiosityRange[0] + r3.value * (effDef.curiosityRange[1] - effDef.curiosityRange[0]),
      x: -3.5 + (i % 2) * 0.6,
      z: 26.8 - Math.floor(i / 2) * 0.25,
      rotationY: Math.PI,
      speed: 2.15 + (i % 3) * 0.14,
      waypointIndex: 0,
      action: 'walking',
      actionTimer: 0,
      reactionCooldown: 0,
      scareCount: 0,
      stuckSeconds: 0,
      photoCount: 0,
      satisfactionContrib: 0,
      hasFlashlight: i === 0 || r3.value > 0.45,
      flashPulse: 0,
      currentRoom: 'hub',
      timid: plan?.timid ?? undefined,
      partyId: plan?.partyId,
      troublemakerId: plan?.troublemakerId,
      reporterState: plan?.reporterState,
      exited: false,
    });
  }

  return { guests, groupType, nextSeed: seed };
}

export function createInitialGameState(seed = 20261129): GameState {
  const initialUpgrades: string[] = [];
  const metrics = computeVenueMetrics(initialUpgrades);
  const { guests, groupType, nextSeed } = createTourGroup(seed, metrics, 1);

  return {
    cash: 1100,
    totalEarned: 0,
    reputation: 46,
    ticketPrice: 180,
    venueTicketPrices: {
      hospital: 180,
      morgue: 220,
      manor: 260,
      lab: 300,
      cinema: 360,
      subway: 420,
      cruise: 520,
      observatory: 650,
      amusement: 480,
    },
    comboPassEnabled: false,
    sessionCount: 0,
    totalGuestsServed: 0,
    venueStatus: 'running',
    speedMultiplier: 1,
    autoAssistEnabled: false,
    purchasedUpgrades: initialUpgrades,
    unlockedVenues: ['hospital'],
    activeVenue: 'hospital',
    expansionRuns: {},
    discoveredSpecials: [],
    completedMilestones: [],
    intermissionTimer: 0,
    sessionElapsed: 0,
    currentGroupType: groupType,
    guests,
    props: createInitialPropsState(),
    reports: [],
    activeEventBanner: null,
    pendingSettlementModal: null,
    staff: [],
    consoleState: createInitialConsoleState(),
    pendingDecisionEvent: null,
    activeCampaign: 'none',
    venueDurability: {
      hospital: 100,
      morgue: 100,
      manor: 100,
      lab: 100,
      cinema: 100,
      subway: 100,
      cruise: 100,
      observatory: 100,
      amusement: 100,
    },
    socialReviews: [],
    unlockedAchievements: [],
    activeContract: null,
    completedContracts: [],
    nightmareMode: false,
    autoRepairEnabled: false,
    vipInspectionActive: false,
    weather: 'clear',
    powerGrid: { capacityKw: 80, backupGeneratorOwned: false, upgradeLevel: 0 },
    safetyStationOwned: false,
    securityLevel: 0,
    activeLoan: null,
    seasonalTheme: 'none',
    competitors: INITIAL_COMPETITORS.map((c) => ({ ...c })),
    researchedMerch: [],
    scareScript: 'balanced',
    researchedTechs: [],
    signboardLevel: 0,
    curbsideServiceOwned: false,
    nightHour: 19,
    membershipProgramOwned: false,
    loyaltyMembers: 0,
    insurancePlan: 'none',
    festivalCooldown: 0,
    franchiseCount: 0,
    v3: createInitialV3State(),
    v4: createInitialV4State(),
    v5: createInitialV5State(),
    v8: createInitialV8State(),
    v9: createInitialV9State(),
    v11: createInitialV11State(),
    usherEscortLevel: 0,
    wrongTurnCount: 0,
    v15: createInitialV15State(),
    escortSprintTimer: 0,
    escortSprintCooldown: 0,
    wingFocus: 'all',
    autoInvestAllEnabled: false,
    multiplexVipPassLevel: 0,
    vipPassConversions: 0,
    ...createInitialV16Fields(),
    slotConfigs: {},
    activeIncidents: [],
    subwayCluesFound: 0,
    v16_2: createInitialV16_2State(),
    v16_3: createInitialV16_3State(seed),
    v16_4: createInitialV16_4State(),
    v16_5: createInitialV16_5State(),
    v16_6: createInitialV16_6State(),
    v16_7: createInitialV16_7State(),
    v16_8: createInitialV16_8State(),
    rngSeed: nextSeed,
  };
}

/** Creates a live background tour group & runtime state for an unlocked expansion venue */
export function createExpansionVenueRun(
  themeId: Exclude<VenueThemeId, 'hospital'>,
  seedInput: number,
  sessionNumber = 1,
): { run: ExpansionVenueRunState; nextSeed: number } {
  let seed = seedInput;
  const rSize = nextRand(seed);
  seed = rSize.nextSeed;
  const groupSize = 2 + Math.floor(rSize.value * 2); // 2-3 guests per expansion tour group
  const guests: GuestState[] = [];

  const themeOffset = themeId === 'manor' ? 2 : themeId === 'lab' ? 5 : 8;
  for (let i = 0; i < groupSize; i++) {
    const r1 = nextRand(seed);
    seed = r1.nextSeed;
    const r2 = nextRand(seed);
    seed = r2.nextSeed;
    const r3 = nextRand(seed);
    seed = r3.nextSeed;

    const nameIdx = (sessionNumber * 3 + themeOffset + i * 5) % GUEST_NAMES.length;
    const shirtColor = GUEST_SHIRT_PALETTE[(sessionNumber + themeOffset + i) % GUEST_SHIRT_PALETTE.length];
    const pantsColor = GUEST_PANTS_PALETTE[(sessionNumber + themeOffset + i * 2) % GUEST_PANTS_PALETTE.length];

    guests.push({
      id: `g_${themeId}_${sessionNumber}_${i}`,
      name: GUEST_NAMES[nameIdx],
      shirtColor,
      pantsColor,
      hairColor: (i + themeOffset) % 2 === 0 ? 0x1c1917 : 0x3a2c22,
      boldness: 0.3 + r1.value * 0.65,
      puzzleSkill: 0.4 + r2.value * 0.55,
      curiosity: 0.35 + r3.value * 0.6,
      x: -3.6 + (i % 2) * 0.72,
      z: 24.0 - Math.floor(i / 2) * 0.45,
      rotationY: Math.PI,
      speed: 1.78 + (i % 3) * 0.11,
      waypointIndex: 0,
      action: 'walking',
      actionTimer: 0,
      reactionCooldown: 0,
      scareCount: 0,
      stuckSeconds: 0,
      photoCount: 0,
      satisfactionContrib: 0,
      hasFlashlight: i === 0 || r3.value > 0.4,
      flashPulse: 0,
      currentRoom: 'hub',
      exited: false,
    });
  }

  return {
    run: {
      themeId,
      guests,
      sessionElapsed: 0,
      intermissionTimer: 0,
      status: 'running',
      sessionCount: sessionNumber - 1,
      returnPortalCharge: 0,
      exitPortalPulse: 0,
      props: createInitialExpansionProps(),
    },
    nextSeed: seed,
  };
}

/** Advances one unlocked expansion venue continuously in real time (even while player views another venue) */
function tickExpansionVenueRun(
  run: ExpansionVenueRunState,
  ticketPrice: number,
  dt: number,
  seedInput: number,
  researchedTechs: string[] = [],
  usherEscortLevel = 0,
  escortSprintActive = false,
): {
  nextRun: ExpansionVenueRunState;
  earnedCash: number;
  ticketRevenue: number;
  bonusRevenue: number;
  maintenanceCost: number;
  servedGuests: number;
  durationSeconds: number;
  totalScares: number;
  totalPhotos: number;
  completedSession: boolean;
  nextSeed: number;
} {
  let seed = seedInput;
  const baseProps: ExpansionPropTriggerState = run.props ?? createInitialExpansionProps();
  const nextProps: ExpansionPropTriggerState = {
    primaryPulse: Math.max(0, baseProps.primaryPulse - dt * 0.65),
    secondaryPulse: Math.max(0, baseProps.secondaryPulse - dt * 0.65),
    finalePulse: Math.max(0, baseProps.finalePulse - dt * 0.55),
    triggerCooldown: Math.max(0, baseProps.triggerCooldown - dt),
  };
  if (run.status === 'construction') {
    return {
      nextRun: { ...run, props: nextProps },
      earnedCash: 0,
      ticketRevenue: 0,
      bonusRevenue: 0,
      maintenanceCost: 0,
      servedGuests: 0,
      durationSeconds: 0,
      totalScares: 0,
      totalPhotos: 0,
      completedSession: false,
      nextSeed: seed,
    };
  }
  if (run.status === 'intermission') {
    const rem = run.intermissionTimer - dt;
    if (rem <= 0) {
      const created = createExpansionVenueRun(run.themeId, seed, run.sessionCount + 1);
      return {
        nextRun: {
          ...created.run,
          sessionCount: run.sessionCount,
        },
        earnedCash: 0,
        ticketRevenue: 0,
        bonusRevenue: 0,
        maintenanceCost: 0,
        servedGuests: 0,
        durationSeconds: 0,
        totalScares: 0,
        totalPhotos: 0,
        completedSession: false,
        nextSeed: created.nextSeed,
      };
    }
    return {
      nextRun: {
        ...run,
        intermissionTimer: rem,
        returnPortalCharge: Math.max(0, run.returnPortalCharge - dt * 1.4),
        exitPortalPulse: Math.max(0, run.exitPortalPulse - dt * 1.4),
      },
      earnedCash: 0,
      ticketRevenue: 0,
      bonusRevenue: 0,
      maintenanceCost: 0,
      servedGuests: 0,
      durationSeconds: 0,
      totalScares: 0,
      totalPhotos: 0,
      completedSession: false,
      nextSeed: seed,
    };
  }

  const waypoints = buildExpansionWaypoints(run.themeId);
  let allExited = true;

  const nextGuests = run.guests.map((guest, idx) => {
    if (guest.exited) return guest;
    allExited = false;
    const g: GuestState = { ...guest, justTeleported: false };
    if (g.flashPulse > 0) g.flashPulse = Math.max(0, g.flashPulse - dt * 2.5);

    const wp = waypoints[Math.min(g.waypointIndex, waypoints.length - 1)];
    g.currentRoom = wp.room;

    const angle = (idx / Math.max(1, run.guests.length)) * Math.PI * 2;
    const spread = wp.doorway ? 0.12 : 0.34;
    const targetX = wp.x + Math.cos(angle) * spread;
    const targetZ = wp.z + Math.sin(angle) * spread;
    const dx = targetX - g.x;
    const dz = targetZ - g.z;
    const dist = Math.hypot(dx, dz);

    if (g.actionTimer > 0) {
      g.actionTimer -= dt;
      if (g.actionTimer <= 0) {
        if (wp.actionHint === 'portal_enter') {
          const arriveWp = waypoints[Math.min(waypoints.length - 1, g.waypointIndex + 1)];
          g.x = arriveWp.x;
          g.z = arriveWp.z + ((idx % 3) - 1) * 0.2;
          g.rotationY = Math.PI / 2;
          g.justTeleported = true;
          g.action = 'walking';
          g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
          g.currentRoom = 'hub';
          return g;
        }
        g.action = 'walking';
        if (g.waypointIndex >= waypoints.length - 1) {
          g.exited = true;
          g.action = 'exited';
        } else {
          g.waypointIndex += 1;
        }
      }
      return g;
    }

    if (dist > 0.2) {
      const turnMult = researchedTechs.includes('tech_hyper_turnaround') ? 1.18 : 1.0;
      const isApproach = g.waypointIndex >= 2 && (g.currentRoom === 'hub' || g.currentRoom === 'entry_corridor');
      const sprintMult = escortSprintActive ? 1.4 : 1.0;
      const usherMult = isApproach ? getUsherEscortTier(usherEscortLevel).corridorSpeedMult * sprintMult : 1.0;
      const step = Math.min(dist, g.speed * turnMult * usherMult * dt);
      g.x += (dx / dist) * step;
      g.z += (dz / dist) * step;
      g.rotationY = Math.atan2(dx, dz);
      g.action = 'walking';
      return g;
    }

    const rRoll = nextRand(seed);
    seed = rRoll.nextSeed;

    if (wp.room === 'entry_corridor' && !g.tookWrongTurn) {
      const usherTier = getUsherEscortTier(usherEscortLevel);
      if (usherTier.wrongTurnChance > 0 && rRoll.value < usherTier.wrongTurnChance) {
        g.tookWrongTurn = true;
        g.action = 'wrong_turn';
        g.x += idx % 2 === 0 ? 0.5 : -0.5;
        g.actionTimer = 2.0;
        g.stuckSeconds += 2.0;
        return g;
      }
    }

    switch (wp.actionHint) {
      case 'register':
        g.action = 'registering';
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        g.rotationY = Math.PI;
        break;
      case 'pharmacy_puzzle':
        g.action = 'solving';
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        break;
      case 'archive_finale':
        g.action = rRoll.value < 0.45 ? 'scared' : 'listening';
        if (g.action === 'scared') g.scareCount += 1;
        g.actionTimer = wp.dwellBase;
        break;
      case 'inspect':
        g.action = rRoll.value < 0.4 ? 'photographing' : 'investigating';
        if (g.action === 'photographing') {
          g.photoCount += 1;
          g.flashPulse = 1.0;
        }
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        break;
      case 'portal_enter':
        g.action = 'portal_transit';
        g.actionTimer = wp.dwellBase;
        break;
      case 'portal_arrive':
        g.action = 'walking';
        g.actionTimer = 0.15;
        break;
      case 'exit':
        g.exited = true;
        g.action = 'exited';
        g.actionTimer = 0;
        break;
      default:
        g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
        break;
    }

    return g;
  });

  const anyInExitCorridor = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'exit_corridor',
  );
  const anyEmergingAtReturnPortal = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'hub' && g.waypointIndex >= waypoints.length - 3 && g.x < -8.0,
  );
  const returnPortalCharge =
    anyInExitCorridor || anyEmergingAtReturnPortal
      ? Math.min(1, run.returnPortalCharge + dt * 1.45)
      : Math.max(0, run.returnPortalCharge - dt * 1.25);
  const exitPortalPulse = anyInExitCorridor
    ? Math.min(1, run.exitPortalPulse + dt * 1.6)
    : Math.max(0, run.exitPortalPulse - dt * 1.2);

  if (allExited || nextGuests.every((g) => g.exited)) {
    const bp = EXPANSION_BLUEPRINTS.find((b) => b.themeId === run.themeId);
    const groupSize = Math.max(1, run.guests.length);
    const ticketRevenue = groupSize * ticketPrice;
    const bonusRevenue = bp?.passiveRevenueBonus ?? 240;
    const maintenanceCost = 85;
    const earnedCash = Math.max(0, ticketRevenue + bonusRevenue - maintenanceCost);
    const totalScares = nextGuests.reduce((acc, g) => acc + safeGuestCount(g?.scareCount, 0), 0);
    const totalPhotos = nextGuests.reduce((acc, g) => acc + safeGuestCount(g?.photoCount, 0), 0);
    const durationSeconds = Math.max(25, Math.round(run.sessionElapsed));
    const nextStatus = run.status === 'stopping' ? 'construction' : 'intermission';
    return {
      nextRun: {
        ...run,
        guests: [],
        status: nextStatus,
        intermissionTimer:
          nextStatus === 'construction'
            ? 0
            : researchedTechs.includes('tech_chrono_overclock')
              ? 2.0
              : 4.0,
        sessionElapsed: 0,
        sessionCount: run.sessionCount + 1,
        returnPortalCharge: 0,
        exitPortalPulse: 0,
        props: nextProps,
      },
      earnedCash,
      ticketRevenue,
      bonusRevenue,
      maintenanceCost,
      servedGuests: groupSize,
      durationSeconds,
      totalScares,
      totalPhotos,
      completedSession: true,
      nextSeed: seed,
    };
  }

  if (nextProps.triggerCooldown <= 0) {
    const anyScared = nextGuests.some((g) => !g.exited && (g.action === 'scared' || g.action === 'fleeing'));
    const anySolving = nextGuests.some((g) => !g.exited && (g.action === 'solving' || g.action === 'investigating'));
    const anyLate = nextGuests.some((g) => !g.exited && g.waypointIndex >= Math.max(2, waypoints.length - 5));
    if (anyScared) {
      nextProps.primaryPulse = 1;
      nextProps.triggerCooldown = 3.2;
    } else if (anyLate) {
      nextProps.finalePulse = 1;
      nextProps.triggerCooldown = 4.0;
    } else if (anySolving) {
      nextProps.secondaryPulse = 0.85;
      nextProps.triggerCooldown = 3.6;
    }
  }

  return {
    nextRun: {
      ...run,
      guests: nextGuests,
      sessionElapsed: run.sessionElapsed + dt,
      returnPortalCharge,
      exitPortalPulse,
      props: nextProps,
    },
    earnedCash: 0,
    ticketRevenue: 0,
    bonusRevenue: 0,
    maintenanceCost: 0,
    servedGuests: 0,
    durationSeconds: 0,
    totalScares: 0,
    totalPhotos: 0,
    completedSession: false,
    nextSeed: seed,
  };
}

/** Switches the active spatial-folded venue currently materialized behind the Hub Lobby */
export function switchActiveVenue(state: GameState, themeId: VenueThemeId): GameState {
  const unlocked = state.unlockedVenues ?? ['hospital'];
  if (!unlocked.includes(themeId)) return state;
  if (state.activeVenue === themeId) return state;
  return {
    ...state,
    activeVenue: themeId,
  };
}

/** Picks an actionable upgrade suggestion based on current venue state and bottlenecks */
export function pickUpgradeSuggestion(
  state: GameState,
  metrics: VenueMetrics,
  bottleneckRoom: string,
): { text: string; upgradeId?: string } {
  const purchased = new Set(state.purchasedUpgrades);
  const available = UPGRADE_CATALOG.filter((u) => {
    if (purchased.has(u.id)) return false;
    if (u.isSpecial && !state.discoveredSpecials.includes(u.id)) return false;
    return u.requires.every((r) => purchased.has(r));
  });

  if (available.length === 0) {
    return { text: '第一館核心硬體皆已完備，可穩定累積現金與口碑以邁向第二主題館。' };
  }

  // Priority 1: Address 太卡 bottleneck
  if (metrics.balanceStatus === '太卡' || bottleneckRoom.includes('藥劑室')) {
    const guide = available.find((u) => u.category === 'puzzle' && u.guidanceDelta > 0);
    if (guide) {
      return {
        text: `遊客於解謎與尋路環節耗時偏長，建議停工安裝「${guide.name}」（$${guide.cost}）改善流暢度。`,
        upgradeId: guide.id,
      };
    }
  }

  // Priority 2: Address 太嚇 imbalance
  if (metrics.balanceStatus === '太嚇') {
    const atmo = available.find((u) => u.category === 'atmosphere');
    if (atmo) {
      return {
        text: `驚嚇強度偏高導致部分遊客提前折返，建議先補齊「${atmo.name}」（$${atmo.cost}）平衡氛圍。`,
        upgradeId: atmo.id,
      };
    }
  }

  // Priority 3: Suggest special unlocked upgrade if discovered
  const special = available.find((u) => u.isSpecial);
  if (special) {
    return {
      text: `已發現特殊事件槽位「${special.name}」（$${special.cost}），施工導入將大幅拉升評價。`,
      upgradeId: special.id,
    };
  }

  // Priority 4: Suggest affordable high-impact upgrade (fog / linen / scare)
  const affordable = available.filter((u) => u.cost <= state.cash + 400);
  const pick = affordable[0] ?? available[0];
  return {
    text: `目前動線節奏穩定，建議於場次空檔導入「${pick.name}」（$${pick.cost}）擴大單團張力與票價空間。`,
    upgradeId: pick.id,
  };
}

export function settleSession(
  state: GameState,
  wasForcedStop: boolean,
): { nextState: GameState; report: SessionReport } {
  const metrics = computeVenueMetrics(state.purchasedUpgrades);
  const groupSize = Math.max(1, state.guests.length);
  const nextSessionNum = state.sessionCount + 1;
  let seed = state.rngSeed;

  // Roll variance & possible random event
  const rVar = nextRand(seed);
  seed = rVar.nextSeed;
  const variance = (rVar.value - 0.45) * 14; // slight positive skew

  const rEvt = nextRand(seed);
  seed = rEvt.nextSeed;

  let randomEvent: RandomEventNotice | undefined;
  let eventSatisfactionMod = 0;
  let eventCashMod = 0;
  let eventRepMod = 0;
  const discoveredSpecials = [...state.discoveredSpecials];

  if (!wasForcedStop) {
    // Check special easter-egg discoveries first
    if (nextSessionNum >= 3 && !discoveredSpecials.includes('special_hidden_room')) {
      discoveredSpecials.push('special_hidden_room');
      randomEvent = {
        id: `evt_disc_room_${nextSessionNum}`,
        title: '彩蛋事件：藥劑室暗門線索',
        description: '本團遊客在配藥櫃後方發現一道被封死的舊檢修門，似乎通往當年未公開的標本室。',
        impactText: '解鎖特殊升級槽位：隱藏房間「機密標本室」',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      };
    } else if (state.reputation >= 58 && !discoveredSpecials.includes('special_hidden_tape')) {
      discoveredSpecials.push('special_hidden_tape');
      randomEvent = {
        id: `evt_disc_tape_${nextSessionNum}`,
        title: '彩蛋事件：尋獲未編號母帶',
        description: '整理檔案室抽屜時翻出一捲標記「04號手術室」的備份錄音帶，揭露封院後的詭異細節。',
        impactText: '解鎖特殊升級槽位：隱藏劇情錄音帶',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      };
    } else if (
      state.reputation >= 72 &&
      metrics.linenUnlocked &&
      !discoveredSpecials.includes('special_ultimate_rig')
    ) {
      discoveredSpecials.push('special_ultimate_rig');
      randomEvent = {
        id: `evt_disc_rig_${nextSessionNum}`,
        title: '彩蛋事件：老技師機關藍圖',
        description: '配電箱內夾著一張舊醫院氣動連鎖與全館瞬斷設計圖，可改裝為第一館壓軸招牌機關。',
        impactText: '解鎖特殊升級槽位：壓軸終極機關',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      };
    } else if (rEvt.value < 0.16) {
      // Viral post positive event
      eventSatisfactionMod = 8;
      eventRepMod = 3;
      randomEvent = {
        id: `evt_viral_${nextSessionNum}`,
        title: '社群意外爆紅',
        description: '本團遊客在檔案室拍下的詭異光影短片獲得大量轉發，帶動廢棄醫院討論度。',
        impactText: '滿意度 +8 · 口碑額外 +3',
        tone: 'positive',
        sessionNumber: nextSessionNum,
      };
    } else if (rEvt.value > 0.86 && nextSessionNum >= 2) {
      // Minor equipment glitch
      eventCashMod = -75;
      eventSatisfactionMod = -5;
      randomEvent = {
        id: `evt_glitch_${nextSessionNum}`,
        title: '臨時設備檢修',
        description: '主走廊軌道感應器出現短暫卡頓，工作人員於空檔緊急更換繼電器。',
        impactText: '維修支出 -$75 · 滿意度 -5',
        tone: 'negative',
        sessionNumber: nextSessionNum,
      };
    } else if (rEvt.value > 0.74 && rEvt.value <= 0.86 && nextSessionNum >= 2) {
      // Picky guest group
      eventSatisfactionMod = -7;
      randomEvent = {
        id: `evt_picky_${nextSessionNum}`,
        title: '挑剔老手客團',
        description: '這組遊客曾挑戰過數十間鬼屋，對基礎嚇點反應較淡定，對細節挑剔度提高。',
        impactText: '滿意度 -7（寬鬆判定，不致大幅扣口碑）',
        tone: 'negative',
        sessionNumber: nextSessionNum,
      };
    }
  }

  // Price fairness factor
  const priceRatio = state.ticketPrice / Math.max(80, metrics.recommendedTicketPrice);
  const pricePenalty = priceRatio > 1.25 ? (priceRatio - 1.25) * 34 : priceRatio < 0.85 ? -4 : 0;

  // Balance factor
  const balanceBonus =
    metrics.balanceStatus === '剛好' ? 10 : metrics.balanceStatus === '太嚇' ? -5 : -8;

  // Guest telemetry aggregation
  const settledGuests = safeGuestList(state.guests);
  const totalScares = settledGuests.reduce((acc, g) => acc + safeGuestCount(g?.scareCount, 0), 0);
  const totalStuck = settledGuests.reduce((acc, g) => acc + safeGuestCount(g?.stuckSeconds, 0), 0);
  const totalPhotos = settledGuests.reduce((acc, g) => acc + safeGuestCount(g?.photoCount, 0), 0);

  let satisfaction = 56;
  if (wasForcedStop) {
    satisfaction = 32;
  } else {
    const facilityQuality = Math.min(34, (metrics.atmosphere + metrics.scare + metrics.guidance) * 0.16);
    const scareEngagement = Math.min(8, totalScares * 1.4);
    const stuckDrag = Math.min(12, totalStuck * 0.55);
    satisfaction = Math.round(
      Math.max(
        36,
        Math.min(
          98,
          50 +
            facilityQuality +
            balanceBonus +
            scareEngagement -
            stuckDrag -
            pricePenalty +
            variance +
            eventSatisfactionMod,
        ),
      ),
    );
  }

  // 1D 學生團判定：刺頭被壓制/嚇到則全團加分，否則帶頭起哄全團差評
  let partySatisfactionMod = 0;
  const partyIds = new Set(
    settledGuests.filter((g) => g && g.partyId).map((g) => g.partyId as string),
  );
  for (const pid of partyIds) {
    const members = settledGuests.filter((g) => g && g.partyId === pid);
    const trouble = members.find((m) => m && m.troublemakerId);
    const troublemakerScared = trouble
      ? safeGuestCount(trouble.scareCount, 0) > 0 || trouble.action === 'fleeing' || trouble.action === 'scared'
      : true;
    const verdict = studentPartyVerdict(troublemakerScared);
    partySatisfactionMod += verdict === 'satisfied' ? 3 : -5;
  }
  if (!wasForcedStop) {
    satisfaction = Math.max(20, Math.min(100, satisfaction + partySatisfactionMod));
  }

  // 1B 記者偷拍得手判定：保安跟監與廣告引流降低得手機率
  let reporterRng = nextRand(state.rngSeed);
  let reportersCaught = 0;
  for (const g of settledGuests) {
    if (!g || g.segment !== 'reporter' || g.exited) continue;
    const chance = reporterSnatchChance(state.securityLevel ?? 0, state.ads?.tier ?? 0);
    if (reporterRng.value < chance) {
      reportersCaught += 1;
      g.reporterState = 'leaving';
    }
    reporterRng = nextRand(reporterRng.nextSeed);
  }

  // Revenue calculation
  const grossTickets = groupSize * state.ticketPrice;
  const ticketRevenue = wasForcedStop ? 0 : grossTickets;
  const compensationCost = wasForcedStop ? grossTickets + groupSize * 45 : 0;

  let souvenirRevenue = 0;
  if (!wasForcedStop && metrics.souvenirUnlocked) {
    souvenirRevenue = Math.round(groupSize * (38 + (satisfaction / 100) * 42));
  }

  let charterRevenue = 0;
  if (!wasForcedStop && metrics.charterUnlocked && state.reputation >= 65) {
    charterRevenue = Math.round(320 + state.reputation * 2.5);
  }
  // Passive chain-brand ticket & cross-hall synergy revenue from unlocked expansion venues
  if (!wasForcedStop && state.unlockedVenues && state.unlockedVenues.length > 1) {
    for (const bp of EXPANSION_BLUEPRINTS) {
      if (bp.themeId !== 'hospital' && state.unlockedVenues.includes(bp.themeId)) {
        charterRevenue += bp.passiveRevenueBonus;
      }
    }
  }

  const maintenanceCost = wasForcedStop ? Math.round(metrics.maintenancePerSession * 0.5) : metrics.maintenancePerSession;
  const netProfit =
    ticketRevenue + souvenirRevenue + charterRevenue - maintenanceCost - compensationCost + eventCashMod;

  // Reputation adjustment (post-session only, big rises / small dips, lenient failure)
  let repDelta = 0;
  if (wasForcedStop) {
    repDelta = -4;
  } else if (satisfaction >= 82) {
    repDelta = 5 + Math.floor((satisfaction - 82) / 5);
  } else if (satisfaction >= 70) {
    repDelta = 3;
  } else if (satisfaction >= 58) {
    repDelta = 1;
  } else if (satisfaction >= 48) {
    repDelta = 0;
  } else {
    repDelta = -2; // Lenient failure: small dip only
  }
  repDelta += eventRepMod;

  const reputationBefore = state.reputation;
  const reputationAfter = Math.max(15, Math.min(100, reputationBefore + repDelta));

  // Diagnostic highlights
  const bottleneckRoom =
    totalStuck > 4 || metrics.balanceStatus === '太卡'
      ? '藥劑室 / 配藥房（處方編碼與擺盤）'
      : metrics.linenUnlocked
        ? '雜物間 / 布草房（窄道會車減速）'
        : '主走廊病房交界處';

  const favoriteFeature = state.purchasedUpgrades.includes('scare_archive_flash')
    ? '事故檔案室錄音與尾段閃光演出'
    : state.purchasedUpgrades.includes('scare_linen_popup')
      ? '布草房窄道機械跳臉點'
      : state.purchasedUpgrades.includes('atmo_fog_1')
        ? '主走廊冷綠日光燈與貼地薄霧'
        : '主走廊輪椅自動滑動機關';

  const weakestFeature =
    metrics.balanceStatus === '太卡'
      ? '藥劑室解謎線索提示不足'
      : metrics.balanceStatus === '太嚇'
        ? '走廊與病房氛圍緩衝不足'
        : !metrics.souvenirUnlocked
          ? '出口動線單調，尚無周邊販售緩衝'
          : '部分病房細節仍有擴充空間';

  const guestHighlights: string[] = [];
  if (wasForcedStop) {
    guestHighlights.push(`工作人員中途介入引導 ${groupSize} 位遊客離場，已退還全額門票與補償金。`);
  } else {
    guestHighlights.push(
      `本團共 ${groupSize} 人完成動線，累計觸發有效驚嚇 ${totalScares} 次，現場拍照留念 ${totalPhotos} 次。`,
    );
    const boldest = [...settledGuests].sort((a, b) => b.boldness - a.boldness)[0];
    const timid = [...settledGuests].sort((a, b) => a.boldness - b.boldness)[0];
    if (timid && timid.scareCount > 0) {
      guestHighlights.push(`${timid.name} 在驚嚇機關觸發時率先後退躲避，對現場壓迫感印象最深。`);
    }
    if (boldest && boldest.id !== timid?.id) {
      guestHighlights.push(`${boldest.name} 主動留在藥劑室核對處方與病歷，帶領隊友順利解鎖檔案室。`);
    }
  }

  const draftCash = Math.max(0, guardCash(state.cash) + finiteNumber(netProfit, 0));
  const draftState: GameState = {
    ...state,
    cash: draftCash,
    totalEarned: nonNegativeInt(state.totalEarned, 0) + Math.max(0, finiteNumber(ticketRevenue, 0) + finiteNumber(souvenirRevenue, 0) + finiteNumber(charterRevenue, 0)),
    reputation: reputationAfter,
    sessionCount: nextSessionNum,
    totalGuestsServed: state.totalGuestsServed + (wasForcedStop ? 0 : groupSize),
    discoveredSpecials,
    rngSeed: seed,
  };

  // Check newly completed milestones
  const completedMilestones = [...state.completedMilestones];
  let milestoneBonusCash = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draftState)) {
      completedMilestones.push(ms.id);
      milestoneBonusCash += ms.rewardCash;
    }
  }
  draftState.cash += milestoneBonusCash;
  draftState.completedMilestones = completedMilestones;

  const suggestion = pickUpgradeSuggestion(draftState, metrics, bottleneckRoom);

  const now = new Date();
  const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const report: SessionReport = {
    sessionNumber: nextSessionNum,
    venueTheme: 'hospital',
    venueName: '第一館 · 廢棄醫院',
    timestamp,
    groupSize,
    wasForcedStop,
    satisfaction,
    durationSeconds: Math.max(12, Math.round(state.sessionElapsed)),
    ticketRevenue,
    souvenirRevenue,
    charterRevenue,
    maintenanceCost,
    compensationCost,
    netProfit: netProfit + milestoneBonusCash,
    reputationBefore,
    reputationAfter,
    reputationDelta: reputationAfter - reputationBefore,
    balanceAtRun: metrics.balanceStatus,
    bottleneckRoom,
    favoriteFeature,
    weakestFeature,
    guestHighlights,
    upgradeSuggestion: suggestion.text,
    suggestedUpgradeId: suggestion.upgradeId,
    randomEvent,
  };

  const nextVenueStatus =
    wasForcedStop || state.venueStatus === 'stopping' ? 'construction' : 'intermission';

  // v0.8 & v0.9: Staff salary/stamina, marketing cost, durability decay & decision event trigger
  let staffSalaryCost = 0;
  let hasTech = false;
  let techRepairBoost = 0;
  const nextStaff = safeStaffList(state.staff).map((m) => {
    if (!m) return null;
    let stamina = clampFiniteNumber(m.stamina, 0, 0, 100);
    let resting = Boolean(m.resting);
    if (resting) {
      stamina = Math.min(100, stamina + 35);
    } else if (m.assignedVenue === 'hospital') {
      staffSalaryCost += Math.max(0, finiteNumber(m.salaryPerSession, 0));
      if (m.role === 'technician') {
        hasTech = true;
        if (clampFiniteNumber(m.skill, 0, 0, 12) >= 9) techRepairBoost += 8;
      }
      stamina = Math.max(0, stamina - 14);
      resting = stamina < 15 ? true : false;
    }
    const stressInput = m.resting
      ? { resting: true, actorStress: 0, techStress: 0 }
      : {
          resting: false,
          actorStress: m.role === 'actor' ? 10 : 0,
          techStress: m.role === 'technician' ? 8 : 0,
        };
    return advanceStaffMember({ ...m, stamina, resting }, stressInput);
  }).filter((m): m is StaffMember => m !== null);

  const campaignDef =
    MARKETING_CAMPAIGNS.find((c) => c.id === (state.activeCampaign ?? 'none')) ??
    MARKETING_CAMPAIGNS[0];
  const marketingCost = wasForcedStop ? 0 : campaignDef.costPerSession;

  const curHospDur = state.venueDurability?.hospital ?? 100;
  const hasZeroWear = (state.researchedTechs ?? []).includes('tech_zero_wear_servos');
  const v8WearFactor = 1 - computeV8Totals(state).wearReductionPct / 100;
  const v15WearFactor = 1 - computeV15Totals(state).wearReductionPct / 100;
  const rawDecay = (wasForcedStop ? 3 : 8) * (state.nightmareMode ? 2 : 1) * (hasZeroWear ? 0.7 : 1.0) * v8WearFactor * v15WearFactor;
  const decay = hasTech ? Math.max(2, Math.round(rawDecay * 0.45)) : Math.max(1, Math.round(rawDecay));
  const nextHospDur = Math.max(10, Math.min(100, curHospDur - decay + techRepairBoost));

  report.staffSalaryCost = staffSalaryCost;
  report.marketingCost = marketingCost;
  const nightmareBonus = state.nightmareMode && !wasForcedStop ? Math.round(report.ticketRevenue * 0.35) : 0;
  report.ticketRevenue += nightmareBonus;
  report.netProfit = report.netProfit + nightmareBonus - staffSalaryCost - marketingCost;
  report.manualComboPeak = state.consoleState?.comboCount ?? 0;

  let nextPendingDecision = state.pendingDecisionEvent ?? null;
  if (!wasForcedStop && !nextPendingDecision && nextSessionNum >= 2 && nextSessionNum % 2 === 0) {
    const pick = INTERACTIVE_DECISION_EVENTS[(nextSessionNum / 2 - 1) % INTERACTIVE_DECISION_EVENTS.length];
    nextPendingDecision = { ...pick, venueTheme: 'hospital' };
  }

  const nextState: GameState = {
    ...draftState,
    cash: Math.max(0, draftState.cash + nightmareBonus - staffSalaryCost - marketingCost),
    staff: nextStaff.filter((m) => !m.quit),
    venueDurability: {
      ...(state.venueDurability ?? { hospital: 100, morgue: 100, manor: 100, lab: 100, cinema: 100, subway: 100, cruise: 100, observatory: 100 }),
      hospital: nextHospDur,
    },
    pendingDecisionEvent: nextPendingDecision,
    venueStatus: nextVenueStatus,
    intermissionTimer:
      nextVenueStatus === 'intermission'
        ? (state.researchedTechs ?? []).includes('tech_chrono_overclock')
          ? 2.25
          : 4.5
        : 0,
    sessionElapsed: 0,
    guests: [],
    props: createInitialPropsState(),
    reports: [report, ...safeReportList(state.reports)].slice(0, 15),
    activeEventBanner: randomEvent ?? state.activeEventBanner,
    pendingSettlementModal: null,
  };

  // 1B 記者偷拍得手：累計曝光風險並小幅扣聲譽（既有 ads.reporterRisk 欄位，不動存檔守門）
  if (reportersCaught > 0) {
    nextState.ads = {
      ...nextState.ads,
      reporterRisk: Math.max(0, Math.min(1, (nextState.ads?.reporterRisk ?? 0) + reportersCaught * 0.12)),
    };
    nextState.reputation = Math.max(0, nextState.reputation - reportersCaught * 2);
  }

  // v1.4: VIP Mystery Inspector reward & next-session scheduling + Auto-Repair
  let v14State: GameState = {
    ...nextState,
    vipInspectionActive: false,
  };
  if (state.vipInspectionActive && !wasForcedStop) {
    if (report.satisfaction >= 82) {
      v14State = {
        ...v14State,
        cash: v14State.cash + 650,
        reputation: Math.min(100, v14State.reputation + 6),
        activeEventBanner: {
          id: `vip_pass_${nextSessionNum}`,
          title: 'VIP 神秘評審團高度讚賞！',
          description: '匿名評審給予五星好評並刊登專題推薦。',
          impactText: '獲得榮譽獎金 +$650 · 品牌口碑 +6',
          tone: 'positive',
          sessionNumber: nextSessionNum,
        },
      };
    } else {
      v14State = {
        ...v14State,
        activeEventBanner: {
          id: `vip_miss_${nextSessionNum}`,
          title: 'VIP 神秘評審團完成私訪',
          description: '評審認為體驗仍有進步空間（需滿意度 82 以上方可獲獎）。',
          impactText: '建議加強引導升級或善用中控驚嚇連擊',
          tone: 'discovery',
          sessionNumber: nextSessionNum,
        },
      };
    }
  } else if (!wasForcedStop && nextSessionNum >= 3 && nextSessionNum % 4 === 0) {
    v14State = {
      ...v14State,
      vipInspectionActive: true,
      activeEventBanner: {
        id: `vip_incoming_${nextSessionNum}`,
        title: '預告：下場將迎來 VIP 神秘評審團私訪',
        description: '知名密室評審即將匿名入場體驗，請保持設備狀態與節奏流暢！',
        impactText: '下場滿意度達 82 以上將獲 +$650 與口碑 +6',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      },
    };
  }

  if (v14State.autoRepairEnabled) {
    for (const v of v14State.unlockedVenues ?? ['hospital']) {
      if ((v14State.venueDurability?.[v] ?? 100) < 65) {
        const repRes = repairVenueEquipment(v14State, v);
        if (repRes.ok) v14State = repRes.nextState;
      }
    }
  }

  // v2.0: Weather, Power Grid, Merch, Seasonal, Script, Tech R&D, Loan Repayment, Competitors & 4-Axis Diagnostics
  const techs = new Set(v14State.researchedTechs ?? []);
  const weatherDef = WEATHER_CATALOG.find((w) => w.id === (v14State.weather ?? 'clear')) ?? WEATHER_CATALOG[0];
  const seasonDef = SEASONAL_THEMES.find((t) => t.id === (v14State.seasonalTheme ?? 'none')) ?? SEASONAL_THEMES[0];
  const scriptDef = SCARE_SCRIPTS.find((sc) => sc.id === (v14State.scareScript ?? 'balanced')) ?? SCARE_SCRIPTS[0];

  // Extra revenue from weather, season, online booking tech & researched merchandise
  let v20CashDelta = 0;
  let v20RepDelta = 0;
  if (!wasForcedStop) {
    const revMult =
      (weatherDef.revenueMultiplier - 1) +
      seasonDef.revenueBonus +
      (techs.has('tech_online_booking') ? 0.1 : 0) +
      (techs.has('tech_chrono_overclock') && (v14State.speedMultiplier ?? 1) >= 8 ? 0.08 : 0) +
      (techs.has('tech_ai_scare_sync') ? 0.06 : 0) +
      (v14State.signboardLevel ?? 0) * 0.06 +
      ((v14State.nightHour ?? 19) >= 22 && (v14State.nightHour ?? 19) <= 24 ? 0.12 : 0) +
      (v14State.membershipProgramOwned ? Math.min(0.24, Math.floor((v14State.loyaltyMembers ?? 0) / 10) * 0.02) : 0);
    const revExtra = Math.round(report.ticketRevenue * revMult);
    v20CashDelta += revExtra;
    report.ticketRevenue += revExtra;

    const merchPerGuest = (v14State.researchedMerch ?? []).reduce((sum, id) => {
      const m = MERCH_CATALOG.find((x) => x.id === id);
      return sum + (m ? m.revenuePerGuest : 0);
    }, 0);
    if (merchPerGuest > 0) {
      const merchRev = merchPerGuest * groupSize;
      report.souvenirRevenue += merchRev;
      v20CashDelta += merchRev;
    }

    if (techs.has('tech_viral_clips')) v20RepDelta += 1;
    const franchiseRoyalty = (v14State.franchiseCount ?? 0) * 280;
    if (franchiseRoyalty > 0) {
      v20CashDelta += franchiseRoyalty;
      report.franchiseRevenue = franchiseRoyalty;
    }
    if (v14State.safetyStationOwned) {
      report.satisfaction = Math.min(100, report.satisfaction + 3);
    }
    if (hasVenueStaffSynergy(v14State, 'hospital')) {
      report.satisfaction = Math.min(100, report.satisfaction + 4);
    }
    if (v14State.curbsideServiceOwned && (v14State.weather === 'rain' || v14State.weather === 'storm')) {
      report.satisfaction = Math.min(100, report.satisfaction + 4);
    }
    if (techs.has('tech_smart_queue')) {
      report.satisfaction = Math.min(100, report.satisfaction + 4);
    }
    if (techs.has('tech_ai_scare_sync')) {
      report.satisfaction = Math.min(100, report.satisfaction + 3);
    }
    report.satisfaction = Math.max(20, Math.min(100, report.satisfaction + scriptDef.satisfactionBonus));
  } else if ((v14State.securityLevel ?? 0) > 0 && report.compensationCost > 0) {
    const discount = Math.min(0.6, (v14State.securityLevel ?? 0) * 0.2);
    const savedComp = Math.round(report.compensationCost * discount);
    report.compensationCost -= savedComp;
    v20CashDelta += savedComp;
  }

  // Power grid overload check
  const insPlan = v14State.insurancePlan ?? 'none';
  const insPremium = insPlan === 'premium' ? 75 : insPlan === 'basic' ? 35 : 0;
  const insMitigation = insPlan === 'premium' ? 0.85 : insPlan === 'basic' ? 0.5 : 0;
  if (!wasForcedStop && insPremium > 0) {
    v20CashDelta -= insPremium;
    report.maintenanceCost += insPremium;
  }
  if (wasForcedStop && insMitigation > 0 && report.compensationCost > 0) {
    const insSaved = Math.round(report.compensationCost * insMitigation);
    report.compensationCost -= insSaved;
    v20CashDelta += insSaved;
  }

  const pLoad = computePowerLoad(v14State);
  if (pLoad.overloaded && !v14State.powerGrid.backupGeneratorOwned && !wasForcedStop) {
    const rawBlackoutFee = 120;
    const finalFee = Math.round(rawBlackoutFee * (1 - insMitigation));
    v20CashDelta -= finalFee;
    report.maintenanceCost += finalFee;
  }

  const nextNightHour = ((v14State.nightHour ?? 19) - 19 + 1) % 8 + 19; // 19..26 (19:00..02:00)
  const gainedMembers =
    v14State.membershipProgramOwned && !wasForcedStop && report.satisfaction >= 80
      ? Math.max(1, Math.round(groupSize * 0.75))
      : 0;
  const nextLoyaltyMembers = (v14State.loyaltyMembers ?? 0) + gainedMembers;

  // Loan installment repayment
  let nextLoan = v14State.activeLoan ?? null;
  let loanPayment = 0;
  if (nextLoan && !wasForcedStop) {
    loanPayment = Math.min(nextLoan.remainingBalance, nextLoan.perSessionPayment);
    v20CashDelta -= loanPayment;
    const remBal = nextLoan.remainingBalance - loanPayment;
    const remSess = nextLoan.sessionsLeft - 1;
    nextLoan = remBal <= 0 || remSess <= 0
      ? null
      : { ...nextLoan, remainingBalance: remBal, sessionsLeft: remSess };
  }

  // Rotate weather every 3 sessions
  const weatherOrder: WeatherId[] = ['clear', 'rain', 'storm', 'blood_moon'];
  const nextWeather: WeatherId =
    !wasForcedStop && nextSessionNum % 3 === 0
      ? weatherOrder[(weatherOrder.indexOf(v14State.weather ?? 'clear') + 1) % weatherOrder.length]
      : (v14State.weather ?? 'clear');

  // Update city competitors & check surpassed bonus
  const brandNow = computeBrandStarRating(v14State);
  let nextBanner = v14State.activeEventBanner;
  const nextCompetitors = (v14State.competitors ?? INITIAL_COMPETITORS).map((comp) => {
    const grown = Math.min(96, comp.rating + (nextSessionNum % 4 === 0 ? 1 : 0));
    if (!comp.surpassed && brandNow.score > grown) {
      v20CashDelta += 500;
      v20RepDelta += 3;
      nextBanner = {
        id: `surpass_${comp.id}_${nextSessionNum}`,
        title: `市占超越：擊敗同城競品「${comp.name}」！`,
        description: `本館品牌實力（${brandNow.score}）正式超越對手（${grown}）。`,
        impactText: '獲得市占紅利 +$500 · 口碑 +3',
        tone: 'positive',
        sessionNumber: nextSessionNum,
      };
      return { ...comp, rating: grown, surpassed: true };
    }
    return { ...comp, rating: grown };
  });

  report.netProfit += v20CashDelta;
  report.loanPayment = loanPayment;
  report.weatherAtRun = v14State.weather ?? 'clear';
  report.diagnostics = computeSessionDiagnostics(
    metrics,
    v14State.ticketPrice,
    report.satisfaction,
    weatherDef.atmosphereBonus + seasonDef.atmosphereBonus,
  );

  v14State = {
    ...v14State,
    cash: Math.max(0, v14State.cash + v20CashDelta),
    reputation: Math.min(100, v14State.reputation + v20RepDelta),
    activeLoan: nextLoan,
    weather: nextWeather,
    nightHour: nextNightHour,
    loyaltyMembers: nextLoyaltyMembers,
    festivalCooldown: Math.max(0, (v14State.festivalCooldown ?? 0) - 1),
    competitors: nextCompetitors,
    activeEventBanner: nextBanner,
  };

  const withV3 = applyV3SettlementEffects(v14State, report, wasForcedStop, brandNow.stars);
  const withV4 = applyV4SettlementEffects(withV3, report, wasForcedStop);
  let withV5 = applyV5SettlementEffects(withV4, report, wasForcedStop);
  withV5 = applyV8SettlementEffects(withV5, report, wasForcedStop);
  withV5 = applyV9SettlementEffects(withV5, report, wasForcedStop);
  withV5 = applyV11SettlementEffects(withV5, report, wasForcedStop);
  withV5 = applyMultiplexSettlementEffects(withV5, report, wasForcedStop);
  withV5 = applyV15SettlementEffects(withV5, report, wasForcedStop);
  withV5 = applyV16SettlementEffects(withV5, report, wasForcedStop);
  if (!wasForcedStop) {
    const v162Res = applyV16_2SettlementEffects(withV5, report);
    withV5 = v162Res.state;
    Object.assign(report, v162Res.report);
    const v164Cloned: GameState = {
      ...withV5,
      v16_4: withV5.v16_4 ? { ...withV5.v16_4, venueMastery: { ...withV5.v16_4.venueMastery } } : createInitialV16_4State(),
    };
    applyV16_4SettlementEffects(v164Cloned, report);
    v164Cloned.v16_5 = v164Cloned.v16_5 ? { ...v164Cloned.v16_5, unlockedSealIds: [...v164Cloned.v16_5.unlockedSealIds] } : createInitialV16_5State();
    applyV16_5SettlementEffects(v164Cloned, report);
    v164Cloned.v16_6 = v164Cloned.v16_6 ? normalizeV16_6State(v164Cloned.v16_6) : createInitialV16_6State();
    const v166Report = applyV16_6SettlementEffects(v164Cloned, report);
    report.ticketRevenue = v166Report.ticketRevenue;
    report.netProfit = v166Report.netProfit;
    report.satisfaction = v166Report.satisfaction;
    v164Cloned.v16_7 = v164Cloned.v16_7 ? normalizeV16_7State(v164Cloned.v16_7) : createInitialV16_7State();
    const v167Report = applyV16_7SettlementEffects(v164Cloned, report);
    report.ticketRevenue = v167Report.ticketRevenue;
    report.netProfit = v167Report.netProfit;
    report.satisfaction = v167Report.satisfaction;
    v164Cloned.v16_8 = v164Cloned.v16_8 ? normalizeV16_8State(v164Cloned.v16_8) : createInitialV16_8State();
    const v168Report = applyV16_8SettlementEffects(v164Cloned, report);
    report.ticketRevenue = v168Report.ticketRevenue;
    report.netProfit = v168Report.netProfit;
    report.satisfaction = v168Report.satisfaction;
    withV5 = v164Cloned;
  }
  if (withV5.autoInvestAllEnabled && !wasForcedStop) {
    const b15 = buyV15Batch(withV5, 2);
    if (b15.ok) withV5 = b15.nextState;
    const b8 = buyV8Batch(withV5, 1);
    if (b8.ok) withV5 = b8.nextState;
  }
  if (!wasForcedStop && report.satisfaction >= 82 && (withV5.subwayCluesFound ?? 0) < 3 && withV5.reputation >= 78) {
    const nextClues = (withV5.subwayCluesFound ?? 0) + 1;
    withV5 = {
      ...withV5,
      subwayCluesFound: nextClues,
      activeEventBanner: {
        id: `subway_clue_${nextClues}`,
        title: `發現隱藏月台線索（${nextClues} / 3）`,
        description: '遊客於地下深處拾獲 1979 年廢棄地鐵票根，暗示第六座折疊空間的存在。',
        impactText: nextClues >= 3 ? '已集齊第六館「廢棄地鐵站」完整前導藍圖！' : '持續維持高滿意度以發掘更多秘密',
        tone: 'discovery',
        sessionNumber: nextSessionNum,
      },
    };
  }
  const evaluatedState = evaluateAchievementsAndContracts(withV5, report);
  return { nextState: evaluatedState, report };
}

export interface StepCallbacks {
  onScareTrigger?: (kind: 'wheelchair' | 'icu' | 'linen' | 'archive_flash' | 'blackout') => void;
  onSessionSettled?: (report: SessionReport) => void;
}

const EXPANSION_REPORT_COPY: Record<
  Exclude<VenueThemeId, 'hospital'>,
  {
    venueName: string;
    bottleneckRoom: string;
    favoriteFeature: string;
    weakestFeature: string;
    suggestion: string;
  }
> = {
  cinema: {
    venueName: '第五主題館 · 荒廢老戲院',
    bottleneckRoom: '後台化妝間',
    favoriteFeature: '35mm 放映室光束與大舞台紅幕謝幕',
    weakestFeature: '二樓放映室樓梯間偏暗',
    suggestion: '建議升級「大舞台紅幕驟落與聚光燈追焦」提升謝幕震撼感。',
  },
  subway: {
    venueName: '第六主題館 · 廢棄地鐵站',
    bottleneckRoom: '幽靈末班車廂與深軌轉轍區',
    favoriteFeature: '幽靈列車頭燈暴閃與地下行控室紅光號誌',
    weakestFeature: '深軌月台邊緣照明偏暗',
    suggestion: '建議升級「站內失真報站廣播與月台導引燈」提升解謎流暢度。',
  },
  cruise: {
    venueName: '第七主題館 · 沉沒深海郵輪',
    bottleneckRoom: '12 度傾斜艙道與鍋爐輪機室',
    favoriteFeature: '深海舷窗巨影、大宴會廳吊燈墜閃與艦橋求救劇本',
    weakestFeature: '傾斜甲板初段遊客需要時間適應平衡感',
    suggestion: '建議升級「12 度視覺錯覺傾斜艙道與導引扶手」兼顧震撼與流暢。',
  },
  observatory: {
    venueName: '第八主題館 · 廢棄天文觀測塔',
    bottleneckRoom: '古星圖檔案廊與穹頂望遠鏡台',
    favoriteFeature: '旋轉黃銅星象儀、星紫穹頂極光與全食日蝕黑幕',
    weakestFeature: '星象座標解謎區需加強地面光導提示',
    suggestion: '建議升級「螢光星座地面導引圖譜」大幅提升觀測塔翻台效率。',
  },
  amusement: {
    venueName: '第九主題館 · 廢棄遊樂園',
    bottleneckRoom: '鏡迷宮錯位廊道與尖叫鬼屋全黑動線',
    favoriteFeature: '鏽蝕過山車、停擺旋轉木馬與紫紅霓虹園區氛圍',
    weakestFeature: '鏡面錯位與全黑廊道容易造成團員卡關',
    suggestion: '建議升級「園區地面導引燈串與手電筒光束補給」改善迷路體驗。',
  },
  manor: {
    venueName: '第二館 · 古宅深院',
    bottleneckRoom: '西廂書齋與機關藏寶密室（銅鎖暗門轉折）',
    favoriteFeature: '中堂祠堂大廳燭火演出與機關暗門揭密',
    weakestFeature: '青石前庭與轎廳間照明略暗，部分團員放慢腳步',
    suggestion: '古宅深院解謎路線長且口碑穩定，可適度微調門票價格提升單場收益。',
  },
  lab: {
    venueName: '第三館 · 地下實驗室',
    bottleneckRoom: '零號樣本密室與隔離牢間（高壓氣閘分段）',
    favoriteFeature: '培養槽主廳六座發光樣本槽與紅色警示燈突襲',
    weakestFeature: '洗消檢疫更衣間至監控中樞動線緊湊，易形成短暫駐足',
    suggestion: '地下實驗室驚嚇密度極高，保持票價與口碑同步成長可最大化場次報酬。',
  },
  morgue: {
    venueName: '擴充翼 · 停屍間高壓翼',
    bottleneckRoom: '零下冷庫 -8°C 與無名密庫（寒霧低能見度）',
    favoriteFeature: '冷凍停屍櫃廳寒霧循環與法醫解剖主室壓迫場景',
    weakestFeature: '收屍登記哨與遺體清洗間距離出口較遠，整體探索耗時偏長',
    suggestion: '停屍間高壓翼已進入穩定高壓營運期，適合與主館並行累積現金與聲望。',
  },
};

/** Ticks every unlocked expansion venue continuously regardless of which venue the player is viewing */
function stepAllExpansionVenues(
  state: GameState,
  dt: number,
  callbacks?: StepCallbacks,
): GameState {
  const unlocked = state.unlockedVenues ?? ['hospital'];
  const expThemes = unlocked.filter(
    (t): t is Exclude<VenueThemeId, 'hospital'> => t !== 'hospital',
  );
  if (expThemes.length === 0) return state;

  let seed = state.rngSeed;
  let cashDelta = 0;
  let grossRevenueDelta = 0;
  let servedDelta = 0;
  let sessionDelta = 0;
  let repCurrent = state.reputation;
  let nextReports = safeReportList(state.reports);
  const nextRuns: Partial<Record<Exclude<VenueThemeId, 'hospital'>, ExpansionVenueRunState>> = {
    ...(state.expansionRuns ?? {}),
  };

  for (const theme of expThemes) {
    let run = nextRuns[theme];
    if (!run) {
      const created = createExpansionVenueRun(theme, seed, 1);
      run = created.run;
      seed = created.nextSeed;
    }
    const venuePrice = state.venueTicketPrices?.[theme] ?? state.ticketPrice;
    const comboMult = state.comboPassEnabled && unlocked.length >= 2 ? 1.12 : 1.0;
    const venueMetrics = computeVenueMetrics(state.purchasedUpgrades, theme);
    const upgradeBonusMult = 1 + Math.max(0, (venueMetrics.atmosphere + venueMetrics.scare - 75) / 260);
    const effectivePrice = Math.round(venuePrice * comboMult * upgradeBonusMult);
    const res = tickExpansionVenueRun(run, effectivePrice, dt, seed, state.researchedTechs ?? [], state.usherEscortLevel ?? 0, (state.escortSprintTimer ?? 0) > 0);
    nextRuns[theme] = res.nextRun;
    seed = res.nextSeed;
    if (res.completedSession) {
      cashDelta += res.earnedCash;
      grossRevenueDelta += res.ticketRevenue + res.bonusRevenue;
      servedDelta += res.servedGuests;
      sessionDelta += 1;

      const repBefore = repCurrent;
      const repGain = res.nextRun.sessionCount % 2 === 0 ? 1 : 0;
      repCurrent = Math.min(100, repBefore + repGain);

      const copy = EXPANSION_REPORT_COPY[theme];
      const now = new Date();
      const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const satisfaction = Math.min(96, 76 + Math.min(12, res.totalScares * 2 + res.totalPhotos));
      const expReport: SessionReport = {
        sessionNumber: state.sessionCount + sessionDelta,
        venueTheme: theme,
        venueName: copy.venueName,
        timestamp,
        groupSize: res.servedGuests,
        wasForcedStop: false,
        satisfaction,
        durationSeconds: res.durationSeconds,
        ticketRevenue: res.ticketRevenue,
        souvenirRevenue: 0,
        charterRevenue: res.bonusRevenue,
        maintenanceCost: res.maintenanceCost,
        compensationCost: 0,
        netProfit: res.earnedCash,
        reputationBefore: repBefore,
        reputationAfter: repCurrent,
        reputationDelta: repCurrent - repBefore,
        balanceAtRun: '剛好',
        bottleneckRoom: copy.bottleneckRoom,
        favoriteFeature: copy.favoriteFeature,
        weakestFeature: copy.weakestFeature,
        guestHighlights: [
          `本團共 ${res.servedGuests} 人完整走訪「${copy.venueName}」全區域，累計觸發驚嚇 ${res.totalScares} 次、拍照 ${res.totalPhotos} 次。`,
          '團員經由出口折疊傳送門平安返回總大廳西側回程門離場。',
        ],
        upgradeSuggestion: copy.suggestion,
      };
      nextReports = [expReport, ...nextReports].slice(0, 15);
      callbacks?.onSessionSettled?.(expReport);
    }
  }

  let nextDurability = state.venueDurability ?? { hospital: 100, morgue: 100, manor: 100, lab: 100, cinema: 100, subway: 100, cruise: 100, observatory: 100 };
  let nextStaff = Array.isArray(state.staff) ? state.staff : [];
  if (sessionDelta > 0) {
    const durCopy = { ...nextDurability };
    for (const theme of expThemes) {
      const prevSession = state.expansionRuns?.[theme]?.sessionCount ?? 0;
      const curSession = nextRuns[theme]?.sessionCount ?? 0;
      if (curSession > prevSession) {
        let expTech = false;
        let expSalary = 0;
        nextStaff = nextStaff.map((m) => {
          if (m.assignedVenue !== theme) return m;
          if (m.resting) return { ...m, stamina: Math.min(100, m.stamina + 30) };
          expSalary += m.salaryPerSession;
          if (m.role === 'technician') expTech = true;
          const st = Math.max(0, m.stamina - 12);
          return { ...m, stamina: st, resting: st < 15 };
        });
        cashDelta -= expSalary;
        const decay = expTech ? 3 : 7;
        durCopy[theme] = Math.max(10, (durCopy[theme] ?? 100) - decay);
      }
    }
    nextDurability = durCopy;
  }

  return {
    ...state,
    cash: Math.max(0, guardCash(state.cash) + finiteNumber(cashDelta, 0)),
    totalEarned: nonNegativeInt(state.totalEarned, 0) + Math.max(0, finiteNumber(grossRevenueDelta, 0)),
    totalGuestsServed: state.totalGuestsServed + servedDelta,
    sessionCount: state.sessionCount + sessionDelta,
    reputation: repCurrent,
    reports: nextReports,
    expansionRuns: nextRuns,
    staff: nextStaff,
    venueDurability: nextDurability,
    rngSeed: seed,
  };
}

/**
 * Pure simulation tick advancing Hall-1 tour guests, mechanical triggers, pharmacy 2-stage puzzle,
 * archive finale lighting/tape, intermission, AND all unlocked expansion venues continuously in parallel.
 */
export function toggleAutoAssist(state: GameState): GameState {
  const nextEnabled = !state.autoAssistEnabled;
  return {
    ...state,
    autoAssistEnabled: nextEnabled,
    consoleState: {
      ...(state.consoleState ?? createInitialConsoleState()),
      lastActionNote: nextEnabled
        ? 'AI 中控託管已開啟（自動救援卡關並連擊驚嚇）'
        : 'AI 中控託管已關閉',
    },
  };
}

export function stepSimulation(
  state: GameState,
  rawDt: number,
  callbacks?: StepCallbacks,
): GameState {
  const totalDt = Math.min(rawDt, 0.05) * state.speedMultiplier;
  if (totalDt <= 0) return state;
  const MAX_SUBSTEP = 0.25;
  const steps = Math.max(1, Math.ceil(totalDt / MAX_SUBSTEP));
  const subDt = totalDt / steps;
  let cur = state;
  for (let i = 0; i < steps; i++) {
    cur = stepSimulationSingle(cur, subDt, callbacks);
  }
  return cur;
}

function stepSimulationSingle(
  state: GameState,
  dt: number,
  callbacks?: StepCallbacks,
): GameState {
  if (state.consoleState) {
    const cs = state.consoleState;
    const nextComboTimer = Math.max(0, cs.comboTimer - dt);
    state = {
      ...state,
      consoleState: {
        ...cs,
        manualScareCooldown: Math.max(0, cs.manualScareCooldown - dt),
        intercomCooldown: Math.max(0, cs.intercomCooldown - dt),
        comboTimer: nextComboTimer,
        comboCount: nextComboTimer <= 0 ? 0 : cs.comboCount,
        propCooldowns: Object.fromEntries(
          Object.entries(cs.propCooldowns ?? {})
            .map(([k, v]) => [k, Math.max(0, v - dt)])
            .filter(([, v]) => (v as number) > 0),
        ),
      },
    };
  }
  state = tickStaffAndIncidents(state, dt);
  state = tickV16_2Systems(state, dt);
  if (state.v16_4) {
    const nextV164 = { ...state.v16_4, activeCrisis: state.v16_4.activeCrisis ? { ...state.v16_4.activeCrisis } : null };
    state = { ...state, v16_4: nextV164 };
    tickShowtime(state, dt);
    tickNightCrisis(state, dt);
  }
  if (state.v16_5) {
    const nextV165 = { ...state.v16_5, unlockedSealIds: [...state.v16_5.unlockedSealIds] };
    state = { ...state, v16_5: nextV165 };
    tickV16_5Systems(state, dt);
    if (state.v16_6) {
      state = { ...state, v16_6: normalizeV16_6State(state.v16_6) };
    } else {
      state = { ...state, v16_6: createInitialV16_6State() };
    }
    tickV16_6Systems(state, dt);
    if (state.v16_8) {
      state = { ...state, v16_8: normalizeV16_8State(state.v16_8) };
    } else {
      state = { ...state, v16_8: createInitialV16_8State() };
    }
    tickV16_8Systems(state, dt);
    evaluateCathedralSeals(state);
  }
  if ((state.escortSprintTimer ?? 0) > 0 || (state.escortSprintCooldown ?? 0) > 0) {
    state = {
      ...state,
      escortSprintTimer: Math.max(0, (state.escortSprintTimer ?? 0) - dt),
      escortSprintCooldown: Math.max(0, (state.escortSprintCooldown ?? 0) - dt),
    };
  }

  // v6.2: Auto-assist live console (ideal for 8x/16x/32x ultra-fast operations)
  if (state.autoAssistEnabled && state.consoleState) {
    const venue = state.activeVenue ?? 'hospital';
    const activeList =
      venue === 'hospital'
        ? state.guests.filter((g) => !g.exited)
        : (state.expansionRuns?.[venue]?.guests.filter((g) => !g.exited) ?? []);
    if (activeList.length > 0) {
      if (activeList.some((g) => g.action === 'wrong_turn')) {
        const rescueRes = rescueLostGuests(state);
        if (rescueRes.ok) state = rescueRes.nextState;
      }
      if ((state.usherEscortLevel ?? 0) >= 1 && (state.escortSprintCooldown ?? 0) <= 0) {
        const sprintRes = triggerEscortSprint(state);
        if (sprintRes.ok) state = sprintRes.nextState;
      }
      if (state.consoleState.intercomCooldown <= 0 && activeList.some((g) => g.action === 'stuck')) {
        const hintRes = sendIntercomHint(state);
        if (hintRes.ok) state = hintRes.nextState;
      }
      if (state.consoleState.manualScareCooldown <= 0) {
        const scareRes = triggerManualScare(state);
        if (scareRes.ok) state = scareRes.nextState;
      }
    }
  }

  // Always tick all unlocked expansion venues continuously in the background!
  const withExp = stepAllExpansionVenues(state, dt, callbacks);

  // Construction mode: Hall-1 paused for upgrades (unlocked expansion venues still ran above!)
  if (withExp.venueStatus === 'construction') {
    return withExp;
  }

  const metrics = computeVenueMetrics(withExp.purchasedUpgrades);

  // Intermission between tour groups (Hall-1)
  if (withExp.venueStatus === 'intermission') {
    const nextTimer = withExp.intermissionTimer - dt;
    if (nextTimer <= 0) {
      const { guests, groupType, nextSeed } = createTourGroup(
        withExp.rngSeed,
        metrics,
        withExp.sessionCount + 1,
        withExp.activeCampaign ?? 'none',
        {
          reporterRisk: withExp.ads?.reporterRisk ?? 0,
          adsTier: withExp.ads?.tier ?? 0,
          securityLevel: withExp.securityLevel ?? 0,
          hasVipMember: (withExp.vipMembers?.length ?? 0) > 0,
        },
      );
      return {
        ...withExp,
        venueStatus: 'running',
        intermissionTimer: 0,
        sessionElapsed: 0,
        currentGroupType: groupType,
        guests,
        props: createInitialPropsState(),
        rngSeed: nextSeed,
      };
    }
    return {
      ...withExp,
      intermissionTimer: nextTimer,
    };
  }

  // Active running or scheduled stopping state (Hall-1 continues on top of withExp)
  state = withExp;
  const waypoints = buildTourWaypoints(metrics.linenUnlocked, metrics.hiddenRoomUnlocked);
  const collisionWalls = getCollisionWalls(metrics.linenUnlocked, metrics.hiddenRoomUnlocked);
  const props: PropTriggerState = { ...state.props };
  let seed = state.rngSeed;

  // Decay active timers
  if (props.icuAlarmTimer > 0) props.icuAlarmTimer = Math.max(0, props.icuAlarmTimer - dt);
  if (props.linenPopupTimer > 0) {
    props.linenPopupTimer = Math.max(0, props.linenPopupTimer - dt);
    props.linenPopupHeight = Math.min(1, props.linenPopupHeight + dt * 5.0);
  } else {
    props.linenPopupHeight = Math.max(0, props.linenPopupHeight - dt * 1.8);
  }
  if (props.archiveFlashTimer > 0) {
    props.archiveFlashTimer = Math.max(0, props.archiveFlashTimer - dt);
  }
  if (props.powerSurgeTimer > 0) {
    props.powerSurgeTimer = Math.max(0, props.powerSurgeTimer - dt);
  }

  // Animate wheelchair slide when active
  if (props.wheelchairActive) {
    const slideSpeed = state.purchasedUpgrades.includes('scare_wheelchair') ? 0.72 : 0.42;
    props.wheelchairPos = Math.min(1, props.wheelchairPos + dt * slideSpeed);
    if (props.wheelchairPos >= 1) {
      props.wheelchairActive = false;
    }
  }

  // Subtle pharmacy cabinet/vial oscillation when guests in pharmacy
  const anyInPharmacy = safeGuestList(state.guests).some((g) => !g.exited && g.currentRoom === 'pharmacy');
  if (anyInPharmacy) {
    props.pharmacyVialSlide = Math.min(1, props.pharmacyVialSlide + dt * 0.25);
    props.pharmacyCabinetOpen = 0.25 + Math.sin(state.sessionElapsed * 1.3) * 0.12;
  }

  // Archive tape playback progression
  const anyInArchive = safeGuestList(state.guests).some(
    (g) => !g.exited && g.currentRoom === 'archive' && g.action === 'listening',
  );
  if (anyInArchive) {
    props.archiveTapePlaying = true;
    const prevProg = props.archiveTapeProgress;
    props.archiveTapeProgress = Math.min(1, props.archiveTapeProgress + dt * 0.28);
    if (prevProg < 0.78 && props.archiveTapeProgress >= 0.78) {
      props.archiveFlashTimer = 1.4;
      callbacks?.onScareTrigger?.('archive_flash');
      if (state.purchasedUpgrades.includes('special_ultimate_rig')) {
        props.powerSurgeTimer = 2.4;
        callbacks?.onScareTrigger?.('blackout');
      }
    }
  } else {
    props.archiveTapePlaying = false;
  }

  let allExited = true;
  let wrongTurnsThisTick = 0;
  const stateGuestList = safeGuestList(state.guests);
  const nextGuests: GuestState[] = stateGuestList.map((guest, idx) => {
    if (guest.exited) return guest;
    allExited = false;

    const g: GuestState = { ...guest, justTeleported: false };
    if (g.reactionCooldown > 0) g.reactionCooldown = Math.max(0, g.reactionCooldown - dt);
    if (g.flashPulse > 0) g.flashPulse = Math.max(0, g.flashPulse - dt * 2.5);

    const wp = waypoints[Math.min(g.waypointIndex, waypoints.length - 1)];
    g.currentRoom = wp.room;

    // Offset each guest slightly around waypoint so they form a natural cluster without clipping doorways or walls
    const angle = (idx / Math.max(1, stateGuestList.length)) * Math.PI * 2;
    const spread = wp.doorway
      ? 0.14
      : wp.actionHint === 'linen_scare' ||
          wp.room === 'entry_corridor' ||
          wp.room === 'exit_corridor' ||
          wp.room === 'archive_passage'
        ? 0.22
        : 0.44;
    const rawTargetX = wp.x + Math.cos(angle) * spread;
    const rawTargetZ = wp.z + Math.sin(angle) * spread;
    const safeTarget = resolveWallCollisions(
      rawTargetX,
      rawTargetZ,
      GUEST_COLLISION_RADIUS,
      collisionWalls,
    );

    const dx = safeTarget.x - g.x;
    const dz = safeTarget.z - g.z;
    const dist = Math.hypot(dx, dz);

    // Handle active dwell/action timer at waypoint
    if (g.actionTimer > 0) {
      g.actionTimer -= dt;
      if (g.action === 'stuck') {
        g.stuckSeconds += dt;
        g.rotationY += dt * 1.4;
      }
      if (wp.actionHint === 'pharmacy_puzzle' && (g.action === 'solving' || g.action === 'stuck')) {
        // Advance 2-stage pharmacy puzzle visual indicator and unlock Pharmacy Auto-Door #1 on completion
        if (props.pharmacyStage === 0 && g.actionTimer < 2.2) {
          props.pharmacyStage = 1;
        } else if (props.pharmacyStage === 1 && g.actionTimer < 0.75) {
          props.pharmacyStage = 2;
          props.pharmacyDoorUnlocked = true;
        }
      }
      if (g.actionTimer <= 0) {
        if (wp.actionHint === 'pharmacy_puzzle') {
          props.pharmacyStage = 2;
          props.pharmacyDoorUnlocked = true;
        }
        if (wp.actionHint === 'archive_unlock_check') {
          // Archive Door stays closed until guests reach it after prior tasks; wait until leaves slide open!
          if (!props.pharmacyDoorUnlocked) {
            g.actionTimer = 0.25;
            return g;
          }
          props.archiveDoorUnlocked = true;
          if (props.archiveDoorOpen < 0.72) {
            g.actionTimer = 0.12;
            return g;
          }
        }
        if (wp.actionHint === 'archive_finale') {
          // Completing the Archive finale unlocks the concealed Wall-Door leading into the Exit Corridor!
          props.archiveExitWallUnlocked = true;
          if (props.archiveExitWallOpen < 0.65) {
            g.actionTimer = 0.14;
            return g;
          }
        }
        if (wp.actionHint === 'portal_teleport') {
          // Spatial-folding teleport from Hospital Exit Portal to color-matched Far-Left Hub Return Portal (-12.55, 21.0)!
          g.x = -12.55;
          g.z = 21.0 + ((idx % 3) - 1) * 0.22;
          g.rotationY = Math.PI / 2;
          g.justTeleported = true;
          g.action = 'walking';
          g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
          g.currentRoom = 'hub';
          return g;
        }
        g.action = 'walking';
        if (g.waypointIndex >= waypoints.length - 1) {
          g.exited = true;
          g.action = 'exited';
        } else {
          g.waypointIndex += 1;
        }
      }
      return g;
    }

    // Move toward target waypoint with circle-vs-AABB wall collision resolution
    if (dist > 0.2) {
      const turnMult = (state.researchedTechs ?? []).includes('tech_hyper_turnaround') ? 1.18 : 1.0;
      const isApproachCorridor =
        g.waypointIndex >= 2 && (g.currentRoom === 'hub' || g.currentRoom === 'entry_corridor');
      const sprintMult = (state.escortSprintTimer ?? 0) > 0 ? 1.4 : 1.0;
      const focusMult = state.wingFocus === 'wing_a' ? 1.18 : 1.0;
      const usherMult = isApproachCorridor
        ? getUsherEscortTier(state.usherEscortLevel).corridorSpeedMult *
          computeV15Totals(state).corridorSpeedBoostMult *
          sprintMult *
          focusMult
        : 1.0;
      const moveSpeed = (g.action === 'fleeing' ? g.speed * 1.45 : g.speed) * turnMult * usherMult;
      const step = Math.min(dist, moveSpeed * dt);
      const nextX = g.x + (dx / dist) * step;
      const nextZ = g.z + (dz / dist) * step;
      const resolved = resolveWallCollisions(
        nextX,
        nextZ,
        GUEST_COLLISION_RADIUS,
        collisionWalls,
      );
      g.x = resolved.x;
      g.z = resolved.z;
      g.rotationY = Math.atan2(dx, dz);
      if (g.action !== 'fleeing') {
        g.action = 'walking';
      }
      return g;
    }

    // Arrived at waypoint — choose individualized behavior
    const rRoll = nextRand(seed);
    seed = rRoll.nextSeed;

    // v13.0: Unescorted guests at multiplex corridor fork risk taking a wrong turn
    if (wp.room === 'entry_corridor' && !g.tookWrongTurn) {
      const usherTier = getUsherEscortTier(state.usherEscortLevel);
      if (usherTier.wrongTurnChance > 0 && rRoll.value < usherTier.wrongTurnChance) {
        g.tookWrongTurn = true;
        g.action = 'wrong_turn';
        g.x += idx % 2 === 0 ? 0.55 : -0.55;
        g.actionTimer = 2.2;
        g.stuckSeconds += 2.2;
        g.satisfactionContrib -= 3;
        wrongTurnsThisTick += 1;
        return g;
      }
    }

    switch (wp.actionHint) {
      case 'register':
        g.action = 'registering';
        g.actionTimer = wp.dwellBase * (0.85 + rRoll.value * 0.3);
        g.rotationY = Math.PI;
        break;

      case 'scare_corridor': {
        if (!props.wheelchairTriggeredOnce || rRoll.value < 0.35) {
          props.wheelchairActive = true;
          if (!props.wheelchairTriggeredOnce) {
            props.wheelchairPos = 0;
            props.wheelchairTriggeredOnce = true;
            callbacks?.onScareTrigger?.('wheelchair');
          }
        }
        const { midnightActive, mirrorMazeActive } = deriveMediumConditions(state);
        const scareThreshold = 0.45 + (metrics.scare / 140) * 0.45;
        const isMedium = g.segment === 'medium';
        const mediumReady = !isMedium || canScareMedium(midnightActive, mirrorMazeActive);
        if (!mediumReady) {
          // 靈媒未滿足午夜事件＋鏡迷宮雙條件前，維持冷靜旁觀
          g.action = 'investigating';
          g.actionTimer = 1.2;
        } else if (g.boldness < scareThreshold) {
          g.action = g.boldness < 0.42 ? 'fleeing' : 'scared';
          g.scareCount += 1;
          g.actionTimer = g.action === 'fleeing' ? 0.8 : 1.5;
          if (g.timid && g.action === 'fleeing') {
            // 膽小情侶受驚同步撤離
            for (const partner of stateGuestList) {
              if (partner.id !== g.id && partner.timid && !partner.exited) {
                partner.action = 'fleeing';
                partner.actionTimer = 0.8;
              }
            }
          }
        } else if (g.curiosity > 0.55) {
          g.action = 'photographing';
          g.photoCount += 1;
          g.flashPulse = 1.0;
          g.actionTimer = 1.3;
          if (g.segment === 'reporter') g.reporterState = 'snapping';
        } else {
          g.action = 'investigating';
          g.actionTimer = 1.2;
        }
        break;
      }

      case 'icu_observe': {
        if (state.purchasedUpgrades.includes('scare_icu_monitor') && props.icuAlarmTimer <= 0) {
          props.icuAlarmTimer = 2.6;
          props.icuFlickerIntensity = 1.0;
          callbacks?.onScareTrigger?.('icu');
        }
        if (props.icuAlarmTimer > 0 && g.boldness < 0.65) {
          g.action = 'scared';
          g.scareCount += 1;
          g.actionTimer = 1.5;
        } else if (rRoll.value < g.curiosity) {
          g.action = 'photographing';
          g.photoCount += 1;
          g.flashPulse = 1.0;
          g.actionTimer = 1.4;
        } else {
          g.action = 'investigating';
          g.actionTimer = wp.dwellBase;
        }
        break;
      }

      case 'pharmacy_puzzle': {
        // Mandatory 2-stage puzzle: Code Match -> Prescription Sorting
        const guidanceEase = Math.max(0.45, 1.35 - metrics.guidance * 0.011);
        const stuckChance = Math.max(0.06, 0.52 - metrics.guidance * 0.008 - g.puzzleSkill * 0.25);
        if (rRoll.value < stuckChance) {
          g.action = 'stuck';
          g.actionTimer = wp.dwellBase * guidanceEase * 1.15;
        } else {
          g.action = 'solving';
          g.actionTimer = wp.dwellBase * guidanceEase * (1.1 - g.puzzleSkill * 0.3);
        }
        break;
      }

      case 'linen_scare': {
        if (state.purchasedUpgrades.includes('scare_linen_popup') || rRoll.value < 0.55) {
          props.linenPopupTimer = 2.0;
          callbacks?.onScareTrigger?.('linen');
          if (g.boldness < 0.78) {
            g.action = g.boldness < 0.45 ? 'fleeing' : 'scared';
            g.scareCount += 1;
            g.actionTimer = 1.4;
            break;
          }
        }
        g.action = 'investigating';
        g.actionTimer = 1.2;
        break;
      }

      case 'archive_unlock_check':
        g.action = 'investigating';
        g.actionTimer = props.archiveDoorUnlocked ? 0.18 : wp.dwellBase;
        g.rotationY = Math.PI;
        if (props.pharmacyDoorUnlocked) {
          props.archiveDoorUnlocked = true;
        }
        break;

      case 'archive_finale':
        g.action = 'listening';
        g.actionTimer = wp.dwellBase;
        if (state.purchasedUpgrades.includes('scare_archive_flash') && g.boldness < 0.7) {
          g.scareCount += 1;
        }
        break;

      case 'portal_teleport':
        g.action = 'portal_transit';
        g.actionTimer = wp.dwellBase;
        g.rotationY = 0;
        props.returnPortalTheme = ACTIVE_VENUE_THEME;
        props.returnPortalCharge = Math.max(props.returnPortalCharge, 0.85);
        props.exitPortalPulse = 1.0;
        break;

      case 'hidden_discover':
        g.action = 'photographing';
        g.photoCount += 1;
        g.flashPulse = 1.0;
        g.actionTimer = wp.dwellBase;
        break;

      case 'inspect':
        g.action = rRoll.value < 0.35 ? 'photographing' : 'investigating';
        if (g.action === 'photographing') {
          g.photoCount += 1;
          g.flashPulse = 1.0;
        }
        g.actionTimer = wp.dwellBase * (0.8 + rRoll.value * 0.4);
        break;

      case 'exit':
        g.exited = true;
        g.action = 'exited';
        g.actionTimer = 0;
        break;

      default:
        g.waypointIndex = Math.min(waypoints.length - 1, g.waypointIndex + 1);
        break;
    }

    return g;
  });

  // Update Automatic Sliding Doors (#1 Pharmacy->Ward, #2 Archive Passage->Archive)
  const nearPharmacyDoor = nextGuests.some(
    (g) => !g.exited && Math.hypot(g.x - -6.0, g.z - -1.1) < 2.25,
  );
  if (props.pharmacyDoorUnlocked && nearPharmacyDoor) {
    props.pharmacyDoorOpen = Math.min(1, props.pharmacyDoorOpen + dt * 2.8);
  } else {
    props.pharmacyDoorOpen = Math.max(0, props.pharmacyDoorOpen - dt * 2.2);
  }

  const nearArchiveDoor = nextGuests.some(
    (g) => !g.exited && Math.hypot(g.x - 9.15, g.z - 2.0) < 2.45,
  );
  if (props.archiveDoorUnlocked && nearArchiveDoor) {
    props.archiveDoorOpen = Math.min(1, props.archiveDoorOpen + dt * 2.6);
  } else {
    props.archiveDoorOpen = Math.max(0, props.archiveDoorOpen - dt * 2.0);
  }

  // Concealed Exit Corridor Wall-Door (X = 14.0, Z = -4.2):
  // Sealed flush like a solid wall until Archive finale completes, then retracts into wall pocket while guests pass!
  const nearExitWallDoor = nextGuests.some(
    (g) =>
      !g.exited &&
      ((g.currentRoom === 'archive' && g.x > 10.0) ||
        (g.currentRoom === 'exit_corridor' && Math.hypot(g.x - 14.0, g.z - -4.2) < 3.6)),
  );
  if (props.archiveExitWallUnlocked && nearExitWallDoor) {
    props.archiveExitWallOpen = Math.min(1, props.archiveExitWallOpen + dt * 1.65);
  } else {
    props.archiveExitWallOpen = Math.max(0, props.archiveExitWallOpen - dt * 1.25);
  }

  // Color-Synced Spatial-Folding Return Portal:
  // As soon as guests step into the Exit Corridor (BEFORE arriving at the Exit Portal),
  // Hub's Far-Left Return Portal shifts to match the active venue's Exit Portal color and charges up!
  const anyInExitCorridor = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'exit_corridor',
  );
  const anyEmergingFromReturnPortal = nextGuests.some(
    (g) => !g.exited && g.currentRoom === 'hub' && g.waypointIndex >= waypoints.length - 4 && g.x < -8.0,
  );
  if (anyInExitCorridor || anyEmergingFromReturnPortal) {
    props.returnPortalTheme = ACTIVE_VENUE_THEME;
    props.returnPortalCharge = Math.min(1, props.returnPortalCharge + dt * 1.4);
    props.exitPortalPulse = anyInExitCorridor
      ? Math.min(1, props.exitPortalPulse + dt * 1.6)
      : Math.max(0.2, props.exitPortalPulse - dt * 1.0);
  } else {
    props.returnPortalCharge = Math.max(0, props.returnPortalCharge - dt * 1.2);
    props.exitPortalPulse = Math.max(0, props.exitPortalPulse - dt * 1.2);
    if (props.returnPortalCharge <= 0.01) {
      props.returnPortalTheme = null;
    }
  }

  const nextElapsed = state.sessionElapsed + dt;

  // Check if all guests have exited
  if (allExited || nextGuests.every((g) => g.exited)) {
    const intermediateState: GameState = {
      ...state,
      sessionElapsed: nextElapsed,
      guests: nextGuests,
      props,
      rngSeed: seed,
    };
    const { nextState, report } = settleSession(intermediateState, false);
    callbacks?.onSessionSettled?.(report);
    return nextState;
  }

  return {
    ...state,
    sessionElapsed: nextElapsed,
    guests: nextGuests,
    props,
    wrongTurnCount: (state.wrongTurnCount ?? 0) + wrongTurnsThisTick,
    consoleState:
      wrongTurnsThisTick > 0
        ? {
            ...state.consoleState,
            lastActionNote: '客團無人帶路在走廊岔口走錯路！升級「大廳領路帶位員」可提速並防迷路',
          }
        : state.consoleState,
    rngSeed: seed,
  };
}

/** Graceful stop: no penalty! If currently between groups, enters construction immediately. */
export function requestGracefulStop(state: GameState): GameState {
  if (state.venueStatus === 'construction') return state;
  if (state.venueStatus === 'intermission' || safeGuestList(state.guests).every((g) => g.exited)) {
    return {
      ...state,
      venueStatus: 'construction',
      intermissionTimer: 0,
      guests: [],
      props: createInitialPropsState(),
    };
  }
  return {
    ...state,
    venueStatus: 'stopping',
  };
}

/** Forced emergency stop: escorts guests out immediately, refunds tickets + compensation, small rep dip. */
export function executeForcedStop(state: GameState): { nextState: GameState; report: SessionReport | null } {
  if (state.venueStatus === 'construction') {
    return { nextState: state, report: null };
  }
  if (state.venueStatus === 'intermission' || safeGuestList(state.guests).length === 0) {
    return {
      nextState: {
        ...state,
        venueStatus: 'construction',
        intermissionTimer: 0,
        guests: [],
      },
      report: null,
    };
  }
  const { nextState, report } = settleSession(state, true);
  return { nextState, report };
}

/** Resume venue operations from construction/stopping */
export function resumeOperations(state: GameState): GameState {
  if (state.venueStatus === 'running') return state;
  if (state.venueStatus === 'stopping') {
    return { ...state, venueStatus: 'running' };
  }
  const metrics = computeVenueMetrics(state.purchasedUpgrades);
  const { guests, groupType, nextSeed } = createTourGroup(
    state.rngSeed,
    metrics,
    state.sessionCount + 1,
    state.activeCampaign ?? 'none',
    {
      reporterRisk: state.ads?.reporterRisk ?? 0,
      adsTier: state.ads?.tier ?? 0,
      securityLevel: state.securityLevel ?? 0,
      hasVipMember: (state.vipMembers?.length ?? 0) > 0,
    },
  );
  return {
    ...state,
    venueStatus: 'running',
    intermissionTimer: 0,
    sessionElapsed: 0,
    currentGroupType: groupType,
    guests,
    props: createInitialPropsState(),
    rngSeed: nextSeed,
  };
}

/** Purchase an upgrade when allowed */
export function purchaseUpgrade(
  state: GameState,
  upgradeId: string,
): { nextState: GameState; ok: boolean; error?: string; upgrade?: UpgradeDef } {
  const check = canPurchaseUpgrade(state, upgradeId);
  if (!check.allowed) {
    return { nextState: state, ok: false, error: check.reason };
  }
  const def = UPGRADE_CATALOG.find((u) => u.id === upgradeId)!;
  const nextPurchased = [...guardStringArray(state.purchasedUpgrades), upgradeId];
  const draft: GameState = {
    ...state,
    cash: guardCash(state.cash) - def.cost,
    purchasedUpgrades: nextPurchased,
  };

  // Check milestones unlocked by upgrade purchase
  const completedMilestones = [...draft.completedMilestones];
  let bonus = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draft)) {
      completedMilestones.push(ms.id);
      bonus += ms.rewardCash;
    }
  }

  return {
    nextState: {
      ...draft,
      cash: draft.cash + bonus,
      completedMilestones,
    },
    ok: true,
    upgrade: def,
  };
}

/** Back-office operation: adjust ticket price anytime, even while running */
export function setTicketPrice(state: GameState, price: number): GameState {
  const clamped = Math.max(80, Math.min(600, Math.round(price / 10) * 10));
  return {
    ...state,
    ticketPrice: clamped,
    venueTicketPrices: {
      ...(state.venueTicketPrices ?? { hospital: 180, morgue: 220, manor: 260, lab: 300, cinema: 360, subway: 420, cruise: 520, observatory: 650 }),
      hospital: clamped,
    },
  };
}

/** v0.7: Set independent ticket price for any venue */
export function setVenueTicketPrice(
  state: GameState,
  themeId: VenueThemeId,
  price: number,
): GameState {
  const clamped = Math.max(80, Math.min(650, Math.round(price / 10) * 10));
  const nextPrices = {
    ...(state.venueTicketPrices ?? { hospital: state.ticketPrice, morgue: 220, manor: 260, lab: 300, cinema: 360, subway: 420, cruise: 520, observatory: 650 }),
    [themeId]: clamped,
  };
  return {
    ...state,
    ticketPrice: themeId === 'hospital' ? clamped : state.ticketPrice,
    venueTicketPrices: nextPrices,
  };
}

/** v0.7: Toggle multi-venue combo pass */
export function toggleComboPass(state: GameState): GameState {
  return {
    ...state,
    comboPassEnabled: !state.comboPassEnabled,
  };
}

/** v0.7: Per-venue graceful stop (allows upgrading one expansion while others stay open) */
export function requestVenueGracefulStop(state: GameState, themeId: VenueThemeId): GameState {
  if (themeId === 'hospital') return requestGracefulStop(state);
  const run = state.expansionRuns?.[themeId];
  if (!run || run.status === 'construction') return state;
  const nextRun: ExpansionVenueRunState =
    run.status === 'intermission' || run.guests.every((g) => g.exited)
      ? { ...run, status: 'construction', intermissionTimer: 0, guests: [] }
      : { ...run, status: 'stopping' };
  return {
    ...state,
    expansionRuns: { ...state.expansionRuns, [themeId]: nextRun },
  };
}

/** v0.7: Per-venue forced stop */
export function executeVenueForcedStop(
  state: GameState,
  themeId: VenueThemeId,
): { nextState: GameState; report: SessionReport | null } {
  if (themeId === 'hospital') return executeForcedStop(state);
  const run = state.expansionRuns?.[themeId];
  if (!run || run.status === 'construction') return { nextState: state, report: null };
  const hadGuests = run.guests.some((g) => !g.exited);
  const penalty = hadGuests ? 160 : 0;
  const nextRun: ExpansionVenueRunState = {
    ...run,
    status: 'construction',
    intermissionTimer: 0,
    guests: [],
  };
  return {
    nextState: {
      ...state,
      cash: Math.max(0, state.cash - penalty),
      reputation: hadGuests ? Math.max(0, state.reputation - 2) : state.reputation,
      expansionRuns: { ...state.expansionRuns, [themeId]: nextRun },
    },
    report: null,
  };
}

/** v0.7: Per-venue resume operations */
export function resumeVenueOperations(state: GameState, themeId: VenueThemeId): GameState {
  if (themeId === 'hospital') return resumeOperations(state);
  const run = state.expansionRuns?.[themeId];
  if (!run || run.status === 'running') return state;
  if (run.status === 'stopping') {
    return {
      ...state,
      expansionRuns: { ...state.expansionRuns, [themeId]: { ...run, status: 'running' } },
    };
  }
  const created = createExpansionVenueRun(themeId, state.rngSeed, run.sessionCount + 1);
  return {
    ...state,
    expansionRuns: { ...state.expansionRuns, [themeId]: created.run },
    rngSeed: created.nextSeed,
  };
}

// === v0.8 Staff, Live Control Console & Interactive Decision Events ===

export function hireStaff(
  state: GameState,
  staffId: string,
  assignedVenue: VenueThemeId = state.activeVenue,
): { nextState: GameState; ok: boolean; error?: string; member?: StaffMember } {
  const def = STAFF_ROSTER_CATALOG.find((s) => s.id === staffId);
  if (!def) return { nextState: state, ok: false, error: '找不到人員資料' };
  const existing = Array.isArray(state.staff) ? state.staff : [];
  if (existing.some((m) => m.id === staffId)) {
    return { nextState: state, ok: false, error: '該名人員已在團隊中' };
  }
  const cash = guardCash(state.cash);
  if (cash < def.hireCost) {
    return { nextState: state, ok: false, error: `資金不足（尚缺 $${def.hireCost - Math.round(cash)}）` };
  }
  const targetVenue = (state.unlockedVenues ?? ['hospital']).includes(assignedVenue)
    ? assignedVenue
    : 'hospital';
  const member: StaffMember = {
    id: def.id,
    name: def.name,
    role: def.role,
    title: def.title,
    assignedVenue: targetVenue,
    skill: def.skill,
    stamina: 100,
    salaryPerSession: def.salaryPerSession,
    resting: false,
    cooldown: 0,
    stress: 0,
    fearFlash: 0,
    noticeTurns: 0,
    quit: false,
  };
  const draft: GameState = {
    ...state,
    cash: cash - def.hireCost,
    staff: [...existing, member],
  };
  const completedMilestones = [...draft.completedMilestones];
  let bonus = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draft)) {
      completedMilestones.push(ms.id);
      bonus += ms.rewardCash;
    }
  }
  return {
    nextState: { ...draft, cash: draft.cash + bonus, completedMilestones },
    ok: true,
    member,
  };
}

export function assignStaffVenue(
  state: GameState,
  staffId: string,
  venueTheme: VenueThemeId,
): GameState {
  if (!(state.unlockedVenues ?? ['hospital']).includes(venueTheme)) return state;
  return {
    ...state,
    staff: (state.staff ?? []).map((m) =>
      m.id === staffId ? { ...m, assignedVenue: venueTheme } : m,
    ),
  };
}

export function toggleStaffRest(state: GameState, staffId: string): GameState {
  return {
    ...state,
    staff: (state.staff ?? []).map((m) =>
      m.id === staffId ? { ...m, resting: !m.resting } : m,
    ),
  };
}

/** v0.8: Operator manually triggers a scare pulse in the active venue for combo & satisfaction bonus */
export function triggerManualScare(
  state: GameState,
): { nextState: GameState; ok: boolean; comboCount: number; note: string } {
  const cs = state.consoleState ?? createInitialConsoleState();
  if (cs.manualScareCooldown > 0) {
    return { nextState: state, ok: false, comboCount: cs.comboCount, note: '機關冷卻中' };
  }
  const venue = state.activeVenue ?? 'hospital';
  const hasTech = (state.staff ?? []).some(
    (s) => s.role === 'technician' && !s.resting && s.assignedVenue === venue,
  );
  const baseCooldown = hasTech ? 6.0 : 8.0;
  const hasAiSync = (state.researchedTechs ?? []).includes('tech_ai_scare_sync');
  const cooldown = hasAiSync ? Number((baseCooldown * 0.65).toFixed(2)) : baseCooldown;
  const nextCombo = cs.comboTimer > 0 ? cs.comboCount + 1 : 1;
  const bonus = 3.2 + Math.min(4, nextCombo * 1.1);

  if (venue === 'hospital') {
    const activeGuests = safeGuestList(state.guests).filter((g) => !g.exited);
    if (activeGuests.length === 0) {
      return { nextState: state, ok: false, comboCount: cs.comboCount, note: '目前館內無客團' };
    }
    const nextGuests = safeGuestList(state.guests).map((g) =>
      g.exited
        ? g
        : {
            ...g,
            action: 'scared' as const,
            actionTimer: Math.max(g.actionTimer, 1.3),
            scareCount: safeGuestCount(g.scareCount, 0) + 1,
            satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + bonus,
          },
    );
    const nextProps: PropTriggerState = {
      ...state.props,
      wheelchairActive: true,
      archiveFlashTimer: Math.max(state.props.archiveFlashTimer, 1.4),
      icuFlickerIntensity: 1.0,
    };
    const note =
      nextCombo >= 2
        ? `中控手動觸發成功 · 驚嚇連擊 x${nextCombo}`
        : '中控手動觸發機關 · 客團驚呼連連';
    return {
      nextState: {
        ...state,
        guests: nextGuests,
        props: nextProps,
        consoleState: {
          ...cs,
          manualScareCooldown: cooldown,
          comboCount: nextCombo,
          comboTimer: hasVenueStaffSynergy(state, venue) ? 24 : 18,
          lastActionNote: note,
        },
      },
      ok: true,
      comboCount: nextCombo,
      note,
    };
  }

  const run = state.expansionRuns?.[venue];
  if (!run || run.guests.every((g) => g.exited)) {
    return { nextState: state, ok: false, comboCount: cs.comboCount, note: '目前分館無客團' };
  }
  const nextGuests = safeGuestList(run.guests).map((g) =>
    g.exited
      ? g
      : {
          ...g,
          action: 'scared' as const,
          actionTimer: Math.max(g.actionTimer, 1.2),
          scareCount: safeGuestCount(g.scareCount, 0) + 1,
          satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + bonus,
        },
  );
  const nextRun: ExpansionVenueRunState = {
    ...run,
    guests: nextGuests,
    props: {
      ...(run.props ?? createInitialExpansionProps()),
      primaryPulse: 1,
      secondaryPulse: 0.9,
      triggerCooldown: 2.0,
    },
  };
  const note =
    nextCombo >= 2
      ? `分館中控觸發成功 · 驚嚇連擊 x${nextCombo}`
      : '分館機關手動觸發成功';
  return {
    nextState: {
      ...state,
      expansionRuns: { ...state.expansionRuns, [venue]: nextRun },
      consoleState: {
        ...cs,
        manualScareCooldown: cooldown,
        comboCount: nextCombo,
        comboTimer: 18,
        lastActionNote: note,
      },
    },
    ok: true,
    comboCount: nextCombo,
    note,
  };
}

/** v0.8: Operator sends an intercom voice hint to unstuck guests and lift satisfaction */
export function sendIntercomHint(
  state: GameState,
): { nextState: GameState; ok: boolean; rescuedCount: number; note: string } {
  const cs = state.consoleState ?? createInitialConsoleState();
  if (cs.intercomCooldown > 0) {
    return { nextState: state, ok: false, rescuedCount: 0, note: '對講機冷卻中' };
  }
  const venue = state.activeVenue ?? 'hospital';
  let rescued = 0;

  if (venue === 'hospital') {
    const nextGuests = safeGuestList(state.guests).map((g) => {
      if (g.exited) return g;
      if (g.action === 'stuck' || g.action === 'solving') {
        rescued += 1;
        return {
          ...g,
          action: 'walking' as const,
          actionTimer: 0,
          satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + 4.5,
        };
      }
      return { ...g, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + 1.2 };
    });
    const note =
      rescued > 0
        ? `對講機即時引導 · 協助 ${rescued} 位遊客解開卡關`
        : '對講機播報語音線索 · 提升客團探索流暢度';
    return {
      nextState: {
        ...state,
        guests: nextGuests,
        consoleState: {
          ...cs,
          intercomCooldown: 10,
          lastActionNote: note,
        },
      },
      ok: true,
      rescuedCount: rescued,
      note,
    };
  }

  const run = state.expansionRuns?.[venue];
  if (!run) {
    return { nextState: state, ok: false, rescuedCount: 0, note: '目前分館無客團' };
  }
  const nextGuests = safeGuestList(run.guests).map((g) => {
    if (g.exited) return g;
    if (g.action === 'stuck' || g.action === 'solving') {
      rescued += 1;
      return { ...g, action: 'walking' as const, actionTimer: 0, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + 4.5 };
    }
    return { ...g, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + 1.2 };
  });
  const note =
    rescued > 0
      ? `分館對講機提示 · 協助 ${rescued} 位遊客突破瓶頸`
      : '分館播報語音導引 · 維持順暢節奏';
  return {
    nextState: {
      ...state,
      expansionRuns: { ...state.expansionRuns, [venue]: { ...run, guests: nextGuests } },
      consoleState: {
        ...cs,
        intercomCooldown: 10,
        lastActionNote: note,
      },
    },
    ok: true,
    rescuedCount: rescued,
    note,
  };
}

/** v0.8: Resolve an active 2-choice operator decision event */
export function resolveInteractiveEvent(
  state: GameState,
  choice: 'a' | 'b',
): GameState {
  const prompt = state.pendingDecisionEvent;
  if (!prompt) return state;
  const opt = choice === 'a' ? prompt.optionA : prompt.optionB;
  const targetVenue = prompt.venueTheme;
  const curDur = state.venueDurability?.[targetVenue] ?? 100;
  const nextDur = Math.max(10, Math.min(100, curDur + finiteNumber(opt.durabilityDelta ?? 0, 0)));
  const nextGuests =
    opt.satisfactionBonus && targetVenue === 'hospital'
      ? safeGuestList(state.guests).map((g) =>
          g.exited ? g : { ...g, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + finiteNumber(opt.satisfactionBonus, 0) },
        )
      : state.guests;

  return {
    ...state,
    cash: Math.max(0, guardCash(state.cash) + finiteNumber(opt.cashDelta, 0)),
    reputation: Math.max(0, Math.min(100, finiteNumber(state.reputation, 0) + finiteNumber(opt.reputationDelta, 0))),
    venueDurability: {
      ...(state.venueDurability ?? { hospital: 100, morgue: 100, manor: 100, lab: 100, cinema: 100, subway: 100, cruise: 100, observatory: 100 }),
      [targetVenue]: nextDur,
    },
    guests: nextGuests,
    pendingDecisionEvent: null,
    activeEventBanner: {
      id: `${prompt.id}_${choice}`,
      title: `決策執行：${opt.label}`,
      description: prompt.title,
      impactText: opt.summary,
      tone: opt.reputationDelta >= 2 || opt.cashDelta > 0 ? 'positive' : 'discovery',
      sessionNumber: state.sessionCount + 1,
    },
  };
}

/** v0.9: Select marketing campaign */
export function setMarketingCampaign(
  state: GameState,
  campaignId: MarketingCampaignId,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = MARKETING_CAMPAIGNS.find((c) => c.id === campaignId);
  if (!def) return { nextState: state, ok: false, error: '找不到行銷方案' };
  if (state.reputation < def.reputationReq) {
    return {
      nextState: state,
      ok: false,
      error: `需達口碑 ${def.reputationReq} 方可啟動此檔期`,
    };
  }
  return {
    nextState: { ...state, activeCampaign: campaignId },
    ok: true,
  };
}

/** v0.9: Repair venue equipment durability back to 100% */
export function repairVenueEquipment(
  state: GameState,
  themeId: VenueThemeId,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const curDur = state.venueDurability?.[themeId] ?? 100;
  if (curDur >= 99) {
    return { nextState: state, ok: false, cost: 0, error: '設備狀態良好，無須保養' };
  }
  const missing = 100 - curDur;
  const hasTech = (Array.isArray(state.staff) ? state.staff : []).some(
    (s) => s.role === 'technician' && !s.resting && s.assignedVenue === themeId,
  );
  const rawCost = Math.max(60, Math.round(missing * 4.5));
  const cost = hasTech ? Math.round(rawCost * 0.6) : rawCost;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      venueDurability: {
        ...(state.venueDurability ?? { hospital: 100, morgue: 100, manor: 100, lab: 100, cinema: 100, subway: 100, cruise: 100, observatory: 100 }),
        [themeId]: 100,
      },
    },
    ok: true,
    cost,
  };
}

/** v0.9: Append a generated social review post to the feed */
export function appendSocialReview(state: GameState, review: GuestReviewPost): GameState {
  const prev = state.socialReviews ?? [];
  return {
    ...state,
    socialReviews: [review, ...prev.filter((r) => r.id !== review.id)].slice(0, 20),
  };
}

export function getSegmentSummary(campaignId: MarketingCampaignId): string {
  const camp = MARKETING_CAMPAIGNS.find((c) => c.id === campaignId) ?? MARKETING_CAMPAIGNS[0];
  return GUEST_SEGMENTS[camp.preferredSegment].label;
}

/** Check whether an expansion venue / wing meets its dual cash + reputation threshold */
export function canUnlockExpansionVenue(
  state: GameState,
  themeId: VenueThemeId,
): { allowed: boolean; reason?: string; venue?: ExpansionVenueDef } {
  const venue = EXPANSION_BLUEPRINTS.find((v) => v.themeId === themeId);
  if (!venue) return { allowed: false, reason: '找不到對應分館藍圖' };
  const unlocked = Array.isArray(state.unlockedVenues) ? state.unlockedVenues : ['hospital'];
  if (unlocked.includes(themeId)) {
    return { allowed: false, reason: '此折疊場域已解封營運中', venue };
  }
  const rep = finiteNumber(state.reputation, 0);
  if (rep < venue.requiredReputation) {
    return {
      allowed: false,
      reason: `口碑未達門檻（需 ${venue.requiredReputation}，目前 ${rep}）`,
      venue,
    };
  }
  const cash = guardCash(state.cash);
  if (cash < venue.requiredCash) {
    return {
      allowed: false,
      reason: `現金資金不足（尚缺 $${(venue.requiredCash - cash).toLocaleString()}）`,
      venue,
    };
  }
  return { allowed: true, venue };
}

/** Unseal a spatial-fold portal in the Hub Lobby and activate its expansion wing/hall */
export function unlockExpansionVenue(
  state: GameState,
  themeId: VenueThemeId,
): { nextState: GameState; ok: boolean; error?: string; venue?: ExpansionVenueDef } {
  const check = canUnlockExpansionVenue(state, themeId);
  if (!check.allowed || !check.venue) {
    return { nextState: state, ok: false, error: check.reason, venue: check.venue };
  }
  const venue = check.venue;
  const nextUnlocked = [...guardVenueThemes(state.unlockedVenues), themeId];
  const nextRep = Math.min(100, finiteNumber(state.reputation, 0) + venue.reputationBonus);
  let nextSeed = state.rngSeed;
  const nextExpansionRuns = { ...(state.expansionRuns ?? {}) };
  if (themeId !== 'hospital' && !nextExpansionRuns[themeId]) {
    const created = createExpansionVenueRun(themeId, nextSeed, 1);
    nextExpansionRuns[themeId] = created.run;
    nextSeed = created.nextSeed;
  }

  const clueDiscount = themeId === 'subway' && (state.subwayCluesFound ?? 0) >= 3 ? 4000 : 0;
  const effectiveCost = Math.max(0, venue.requiredCash - clueDiscount);
  const draft: GameState = {
    ...state,
    cash: Math.max(0, guardCash(state.cash) - effectiveCost),
    reputation: nextRep,
    unlockedVenues: nextUnlocked,
    expansionRuns: nextExpansionRuns,
    rngSeed: nextSeed,
  };

  const completedMilestones = [...draft.completedMilestones];
  let bonus = 0;
  for (const ms of MILESTONES) {
    if (!completedMilestones.includes(ms.id) && ms.check(draft)) {
      completedMilestones.push(ms.id);
      bonus += ms.rewardCash;
    }
  }

  return {
    nextState: {
      ...draft,
      cash: draft.cash + bonus,
      completedMilestones,
    },
    ok: true,
    venue,
  };
}

/**
 * 除錯／一鍵開放入口：一次性解鎖所有可解鎖內容（場館、擴館項目、各階段升級、
 * VIP 聯票、研究圖鑑、V5/V8/V9/V15 全集等）。
 *
 * 守門紀律：本函式只填寫既有 state 欄位，不變更 canPurchaseUpgrade /
 * canUnlockExpansionVenue 等判定守衛，不動購買、結算、解鎖判定邏輯；
 * 經營數值（cash / reputation / totalEarned 等）保留原狀。解鎖結果隨既有
 * 存檔欄位往返保存，不新增存檔欄位。
 */
export function unlockAllContent(state: GameState): GameState {
  const allVenues: VenueThemeId[] = [
    'hospital',
    'manor',
    'lab',
    'morgue',
    'cinema',
    'subway',
    'cruise',
    'observatory',
    'amusement',
  ];

  const v4Levels: Record<string, number> = {};
  for (const facility of V4_FACILITIES) {
    v4Levels[facility.id] = facility.maxLevel;
  }

  return {
    ...state,
    purchasedUpgrades: UPGRADE_CATALOG.map((u) => u.id),
    unlockedVenues: allVenues,
    researchedMerch: MERCH_CATALOG.map((m) => m.id),
    researchedTechs: TECH_RESEARCH_CATALOG.map((t) => t.id),
    safetyStationOwned: true,
    membershipProgramOwned: true,
    curbsideServiceOwned: true,
    signboardLevel: 3,
    powerGrid: { ...state.powerGrid, backupGeneratorOwned: true, upgradeLevel: 3 },
    multiplexVipPassLevel: 3,
    usherEscortLevel: 3,
    securityLevel: 3,
    v3: {
      ...state.v3,
      vipFastPassOwned: true,
      shuttleBusOwned: true,
      streetPhotoSpotOwned: true,
      prOfficeOwned: true,
      subscriptionBoxOwned: true,
      photoStudioLevel: 3,
      breakroomLevel: 3,
      costumeLevel: 3,
      streetPartnerLevel: 3,
    },
    v4: {
      ...state.v4,
      levels: v4Levels,
      bondIssued: true,
      legendBadges: V4_LEGEND_BADGES.map((b) => b.id),
    },
    v5: {
      ...state.v5,
      ownedUpgrades: V5_UPGRADES.map((u) => u.id),
      activePolicies: V5_POLICIES.map((p) => p.id),
      unlockedRelics: V5_RELICS.map((r) => r.id),
    },
    v8: { ...state.v8, ownedIds: V8_UPGRADES.map((u) => u.id) },
    v9: { ...state.v9, ownedTalentIds: V9_TALENTS.map((t) => t.id) },
    v16_4: {
      ...(state.v16_4 ?? createInitialV16_4State()),
      ectoplasmShards: Math.max(99, state.v16_4?.ectoplasmShards ?? 0),
      totalShardsEarned: Math.max(99, state.v16_4?.totalShardsEarned ?? 0),
      forgedRelicIds: CURSED_RELIC_CATALOG.map((r) => r.id),
    },
    v16_5: {
      ...(state.v16_5 ?? createInitialV16_5State()),
      harmonyCharge: 100,
      unlockedSealIds: CATHEDRAL_SEALS.map((seal) => seal.id),
    },
    v16_6: {
      ...(state.v16_6 ?? createInitialV16_6State()),
      riftBossesDefeated: Math.max(5, state.v16_6?.riftBossesDefeated ?? 0),
      wingContractsCompleted: Math.max(3, state.v16_6?.wingContractsCompleted ?? 0),
    },
    v16_7: {
      ...(state.v16_7 ?? createInitialV16_7State()),
      claimedBountyIds: DIRECTOR_BOUNTIES.map((b) => b.id),
      peakResonanceCount: 6,
    },
    v16_8: {
      ...(state.v16_8 ?? createInitialV16_8State()),
      overdriveCount: Math.max(3, state.v16_8?.overdriveCount ?? 0),
      festivalSessionsCompleted: Math.max(5, state.v16_8?.festivalSessionsCompleted ?? 0),
    },
    v15: { ...state.v15, ownedIds: V15_ITEMS.map((i) => i.id) },
  };
}

/**
 * 測試版本專用：一進入遊戲即解鎖全九大主題館、全升級、全聖物、全圖鑑、全慶典與充裕測試資金。
 */
export function createTestBuildUnlockedState(seed = 20261129): GameState {
  const unlocked = unlockAllContent(createInitialGameState(seed));
  unlocked.cash = Math.max(999999, unlocked.cash);
  unlocked.reputation = 100;
  unlocked.totalEarned = Math.max(2500000, unlocked.totalEarned);
  unlocked.v16_2 = {
    ...unlocked.v16_2,
    codexUnlockedIds: PHANTOM_CODEX.map((c) => c.id),
  };
  unlocked.v16_4 = {
    ...unlocked.v16_4,
    ectoplasmShards: Math.max(999, unlocked.v16_4.ectoplasmShards),
    totalShardsEarned: Math.max(999, unlocked.v16_4.totalShardsEarned),
  };
  autoSocketBestRelics(unlocked);
  return unlocked;
}


// === 4-Slot Save / Load System (Slot 1 = Auto, Slots 2-4 = Manual) ===
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface StoredSavePayload {
  savedAt: string;
  state: GameState;
}

export const SLOT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: '欄位 1：自動存檔位',
  2: '欄位 2：手動存檔位一',
  3: '欄位 3：手動存檔位二',
  4: '欄位 4：手動存檔位三',
};

export function saveToSlot(
  slotId: 1 | 2 | 3 | 4,
  state: GameState,
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
): SaveSlotMeta | null {
  if (!storage) return null;
  const now = new Date();
  const savedAt = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(
    now.getDate(),
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;

  // Do not persist transient modal popup inside save
  const cleanState: GameState = {
    ...state,
    pendingSettlementModal: null,
  };
  const payload: StoredSavePayload = { savedAt, state: cleanState };
  try {
    storage.setItem(`${SAVE_STORAGE_PREFIX}${slotId}`, JSON.stringify(payload));
    return {
      slotId,
      label: SLOT_LABELS[slotId],
      isAuto: slotId === 1,
      savedAt,
      cash: cleanState.cash,
      reputation: cleanState.reputation,
      sessionCount: cleanState.sessionCount,
      upgradeCount: cleanState.purchasedUpgrades.length,
    };
  } catch {
    return null;
  }
}

export function loadFromSlot(
  slotId: 1 | 2 | 3 | 4,
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
): GameState | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSavePayload;
    if (!parsed || !parsed.state) {
      return null;
    }
    const st = parsed.state;
    const unlockedVenues: VenueThemeId[] =
      Array.isArray(st.unlockedVenues) && st.unlockedVenues.length > 0
        ? st.unlockedVenues
        : ['hospital'];
    const activeVenue: VenueThemeId =
      st.activeVenue && unlockedVenues.includes(st.activeVenue)
        ? st.activeVenue
        : 'hospital';
    const seed = finiteNumber(st.rngSeed, 20261129);
    const base = createInitialGameState(seed);
    const { runs: expansionRuns, nextSeed } = normalizeExpansionRuns(
      st.expansionRuns,
      unlockedVenues,
      seed,
    );
    return {
      ...base,
      ...st,
      cash: finiteNumber(st.cash, 0),
      reputation: finiteNumber(st.reputation, 0),
      totalEarned: Math.max(0, finiteNumber(st.totalEarned, 0)),
      totalGuestsServed: Math.max(0, Math.round(finiteNumber(st.totalGuestsServed, 0))),
      sessionCount: Math.max(0, Math.round(finiteNumber(st.sessionCount, 0))),
      ticketPrice: Math.max(80, Math.min(600, finiteNumber(st.ticketPrice, 180))),
      venueStatus: pickEnum(VENUE_STATUS_IDS, st.venueStatus, 'running'),
      guests: normalizeGuestList(st.guests),
      purchasedUpgrades: Array.isArray(st.purchasedUpgrades) ? st.purchasedUpgrades : [],
      discoveredSpecials: Array.isArray(st.discoveredSpecials) ? st.discoveredSpecials : [],
      completedMilestones: Array.isArray(st.completedMilestones) ? st.completedMilestones : [],
      reports: normalizeReportList(st.reports),
      venueTicketPrices: {
        hospital: clampFiniteNumber(st.venueTicketPrices?.hospital ?? st.ticketPrice, 180, 1, 9999),
        morgue: clampFiniteNumber(st.venueTicketPrices?.morgue, 220, 1, 9999),
        manor: clampFiniteNumber(st.venueTicketPrices?.manor, 260, 1, 9999),
        lab: clampFiniteNumber(st.venueTicketPrices?.lab, 300, 1, 9999),
        cinema: clampFiniteNumber(st.venueTicketPrices?.cinema, 360, 1, 9999),
        subway: clampFiniteNumber(st.venueTicketPrices?.subway, 420, 1, 9999),
        cruise: clampFiniteNumber(st.venueTicketPrices?.cruise, 520, 1, 9999),
        observatory: clampFiniteNumber(st.venueTicketPrices?.observatory, 650, 1, 9999),
        amusement: clampFiniteNumber(st.venueTicketPrices?.amusement, 480, 1, 9999),
      },
      comboPassEnabled: guardBool(st.comboPassEnabled),
      unlockedVenues,
      activeVenue,
      expansionRuns,
      staff: normalizeStaffList(st.staff),
      consoleState: normalizeConsoleState(st.consoleState),
      pendingDecisionEvent: normalizePrompt(st.pendingDecisionEvent),
      activeEventBanner: normalizeBanner(st.activeEventBanner),
      venueDurability: {
        hospital: clampFiniteNumber(st.venueDurability?.hospital, 100, 0, 100),
        morgue: clampFiniteNumber(st.venueDurability?.morgue, 100, 0, 100),
        manor: clampFiniteNumber(st.venueDurability?.manor, 100, 0, 100),
        lab: clampFiniteNumber(st.venueDurability?.lab, 100, 0, 100),
        cinema: clampFiniteNumber(st.venueDurability?.cinema, 100, 0, 100),
        subway: clampFiniteNumber(st.venueDurability?.subway, 100, 0, 100),
        cruise: clampFiniteNumber(st.venueDurability?.cruise, 100, 0, 100),
        observatory: clampFiniteNumber(st.venueDurability?.observatory, 100, 0, 100),
        amusement: clampFiniteNumber(st.venueDurability?.amusement, 100, 0, 100),
      },
      socialReviews: normalizeReviewList(st.socialReviews),
      unlockedAchievements: Array.isArray(st.unlockedAchievements) ? st.unlockedAchievements : [],
      activeContract: normalizeContract(st.activeContract),
      completedContracts: Array.isArray(st.completedContracts) ? st.completedContracts : [],
      nightmareMode: guardBool(st.nightmareMode),
      autoRepairEnabled: guardBool(st.autoRepairEnabled),
      vipInspectionActive: guardBool(st.vipInspectionActive),
      weather: pickEnum(WEATHER_IDS, st.weather, 'clear'),
      activeCampaign: pickEnum(CAMPAIGN_IDS, st.activeCampaign, 'none'),
      powerGrid: {
        capacityKw: Math.max(0, finiteNumber(st.powerGrid?.capacityKw, 80)),
        backupGeneratorOwned: guardBool(st.powerGrid?.backupGeneratorOwned),
        upgradeLevel: Math.max(0, Math.round(finiteNumber(st.powerGrid?.upgradeLevel, 0))),
      },
      safetyStationOwned: guardBool(st.safetyStationOwned),
      securityLevel: clampFiniteNumber(st.securityLevel, 0, 0, 3),
      activeLoan: normalizeLoan(st.activeLoan),
      seasonalTheme: pickEnum(SEASONAL_THEME_IDS, st.seasonalTheme, 'none'),
      competitors: normalizeCompetitorList(st.competitors),
      researchedMerch: Array.isArray(st.researchedMerch) ? st.researchedMerch : [],
      scareScript: pickEnum(SCARE_SCRIPT_IDS, st.scareScript, 'balanced'),
      researchedTechs: Array.isArray(st.researchedTechs) ? st.researchedTechs : [],
      signboardLevel: clampFiniteNumber(st.signboardLevel, 0, 0, 3),
      curbsideServiceOwned: guardBool(st.curbsideServiceOwned),
      nightHour: clampFiniteNumber(st.nightHour, 19, 19, 26),
      membershipProgramOwned: guardBool(st.membershipProgramOwned),
      loyaltyMembers: Math.max(0, Math.round(finiteNumber(st.loyaltyMembers, 0))),
      insurancePlan: pickEnum(INSURANCE_PLAN_IDS, st.insurancePlan, 'none'),
      festivalCooldown: Math.max(0, Math.round(finiteNumber(st.festivalCooldown, 0))),
      franchiseCount: Math.max(0, Math.round(finiteNumber(st.franchiseCount, 0))),
      v3: migrateV3State(st.v3),
      v4: migrateV4State(st.v4),
      v5: migrateV5State(st.v5),
      v8: migrateV8State(st.v8),
      v9: migrateV9State(st.v9),
      v11: migrateV11State(st.v11),
      usherEscortLevel: Math.max(0, Math.min(3, Math.round(finiteNumber(st.usherEscortLevel, 0)))) as 0 | 1 | 2 | 3,
      wrongTurnCount: Math.max(0, finiteNumber(st.wrongTurnCount, 0)),
      v15: migrateV15State(st.v15),
      escortSprintTimer: Math.max(0, finiteNumber(st.escortSprintTimer, 0)),
      escortSprintCooldown: Math.max(0, finiteNumber(st.escortSprintCooldown, 0)),
      wingFocus: pickEnum(WING_FOCUS_IDS, st.wingFocus, 'all'),
      autoInvestAllEnabled: guardBool(st.autoInvestAllEnabled),
      multiplexVipPassLevel: Math.max(0, Math.min(3, Math.round(finiteNumber(st.multiplexVipPassLevel, 0)))) as 0 | 1 | 2 | 3,
      vipPassConversions: nonNegativeInt(st.vipPassConversions, 0),
      ...normalizeV16Fields(st),
      slotConfigs: normalizeSlotConfigs(st.slotConfigs),
      activeIncidents: normalizeIncidentList(st.activeIncidents),
      subwayCluesFound: clampFiniteNumber(st.subwayCluesFound, 0, 0, 3),
      v16_2: normalizeV16_2State(st.v16_2),
      v16_5: normalizeV16_5State((st as unknown as Record<string, unknown>).v16_5),
      v16_6: normalizeV16_6State((st as unknown as Record<string, unknown>).v16_6),
      v16_7: normalizeV16_7State((st as unknown as Record<string, unknown>).v16_7),
      v16_8: normalizeV16_8State((st as unknown as Record<string, unknown>).v16_8),
      autoAssistEnabled: guardBool(st.autoAssistEnabled),
      speedMultiplier: ([1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024].includes(Number(st.speedMultiplier)) ? Number(st.speedMultiplier) : 1) as SpeedMultiplier,
      rngSeed: nextSeed,
      props: normalizeProps(st.props),
      sessionElapsed: Math.max(0, finiteNumber(st.sessionElapsed, 0)),
      intermissionTimer: Math.max(0, finiteNumber(st.intermissionTimer, 0)),
      currentGroupType:
        typeof st.currentGroupType === 'string' && st.currentGroupType
          ? st.currentGroupType
          : base.currentGroupType,
      pendingSettlementModal: null,
    };
  } catch {
    return null;
  }
}

export function getSaveSlotsMetadata(
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
): SaveSlotMeta[] {
  const slots: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
  return slots.map((slotId) => {
    const empty: SaveSlotMeta = {
      slotId,
      label: SLOT_LABELS[slotId],
      isAuto: slotId === 1,
      savedAt: null,
      cash: 0,
      reputation: 0,
      sessionCount: 0,
      upgradeCount: 0,
    };
    if (!storage) return empty;
    try {
      const raw = storage.getItem(`${SAVE_STORAGE_PREFIX}${slotId}`);
      if (!raw) return empty;
      const parsed = JSON.parse(raw) as StoredSavePayload;
      if (!parsed?.state) return empty;
      return {
        slotId,
        label: SLOT_LABELS[slotId],
        isAuto: slotId === 1,
        savedAt: parsed.savedAt,
        cash: parsed.state.cash,
        reputation: parsed.state.reputation,
        sessionCount: parsed.state.sessionCount,
        upgradeCount: parsed.state.purchasedUpgrades?.length ?? 0,
      };
    } catch {
      return empty;
    }
  });
}

// === v1.2 Brand Star Rating, Challenge Contracts & Achievements ===

export function computeBrandStarRating(state: GameState): BrandRating {
  const repPart = Math.min(40, (state.reputation / 100) * 40);
  const venuePart = Math.min(24, ((state.unlockedVenues?.length ?? 1) - 1) * 8);
  const upPart = Math.min(18, state.purchasedUpgrades.length * 1.5);
  const achPart = Math.min(12, (state.unlockedAchievements?.length ?? 0) * 1.5);
  const earnPart = Math.min(6, (state.totalEarned / 15000) * 6);
  const score = Math.round(Math.min(100, repPart + venuePart + upPart + achPart + earnPart));
  const stars: 1 | 2 | 3 | 4 | 5 =
    score >= 86 ? 5 : score >= 68 ? 4 : score >= 48 ? 3 : score >= 28 ? 2 : 1;
  const titles: Record<1 | 2 | 3 | 4 | 5, string> = {
    1: '一星 · 新銳試營運館',
    2: '二星 · 巷弄口碑密室',
    3: '三星 · 城市話題驚魂館',
    4: '四星 · 跨館空間折疊名店',
    5: '五星 · 傳奇驚魂連鎖帝國',
  };
  return { stars, score, title: titles[stars] };
}

export function evaluateAchievementsAndContracts(
  state: GameState,
  settledReport?: SessionReport,
): GameState {
  let cash = state.cash;
  let reputation = state.reputation;
  let activeContract: ActiveContractState | null = state.activeContract ?? null;
  const completedContracts = [...(state.completedContracts ?? [])];
  let banner = state.activeEventBanner;

  // 1. Progress active challenge contract on session settlement
  if (settledReport && activeContract) {
    const def = CHALLENGE_CONTRACTS.find((c) => c.id === activeContract!.contractId);
    if (def) {
      let matched = false;
      if (def.kind === 'high_satisfaction' && settledReport.satisfaction >= def.threshold) matched = true;
      if (def.kind === 'manual_combo' && (settledReport.manualComboPeak ?? 0) >= def.threshold) matched = true;
      if (def.kind === 'profit_target' && settledReport.netProfit >= def.threshold) matched = true;
      if (def.kind === 'zero_stuck' && settledReport.balanceAtRun === '剛好') matched = true;

      if (matched) {
        const nextProgress = activeContract.progress + 1;
        if (nextProgress >= def.targetCount) {
          cash += def.rewardCash;
          reputation = Math.min(100, reputation + def.rewardReputation);
          if (!completedContracts.includes(def.id)) completedContracts.push(def.id);
          activeContract = null;
          banner = {
            id: `contract_done_${def.id}_${settledReport.sessionNumber}`,
            title: `挑戰合約達成：${def.title}`,
            description: def.description,
            impactText: `獲得獎金 +$${def.rewardCash} · 口碑 +${def.rewardReputation}`,
            tone: 'positive',
            sessionNumber: settledReport.sessionNumber,
          };
        } else {
          activeContract = { ...activeContract, progress: nextProgress };
        }
      }
    }
  }

  // 2. Check all achievements
  const draft: GameState = {
    ...state,
    cash,
    reputation,
    activeContract,
    completedContracts,
    activeEventBanner: banner,
  };
  const unlocked = [...(state.unlockedAchievements ?? [])];
  let achBonus = 0;
  for (const ach of ACHIEVEMENTS) {
    if (!unlocked.includes(ach.id) && ach.check(draft)) {
      unlocked.push(ach.id);
      achBonus += ach.rewardCash;
    }
  }
  return {
    ...draft,
    cash: draft.cash + achBonus,
    unlockedAchievements: unlocked,
  };
}

export function acceptChallengeContract(
  state: GameState,
  contractId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = CHALLENGE_CONTRACTS.find((c) => c.id === contractId);
  if (!def) return { nextState: state, ok: false, error: '找不到挑戰合約' };
  if (state.activeContract) {
    return { nextState: state, ok: false, error: '已有進行中的合約，請先完成或放棄' };
  }
  return {
    nextState: {
      ...state,
      activeContract: {
        contractId: def.id,
        progress: 0,
        acceptedAtSession: state.sessionCount,
      },
    },
    ok: true,
  };
}

export function abandonChallengeContract(state: GameState): GameState {
  return {
    ...state,
    activeContract: null,
  };
}

// === v1.3 Nightmare Mode, Event Banner Dismiss & Cross-Device Save JSON Export/Import ===

export function toggleNightmareMode(state: GameState): GameState {
  return {
    ...state,
    nightmareMode: !state.nightmareMode,
  };
}

export function dismissEventBanner(state: GameState): GameState {
  return {
    ...state,
    activeEventBanner: null,
  };
}

export function exportSaveJson(state: GameState): string {
  return JSON.stringify(
    {
      version: '1.3.0',
      exportedAt: new Date().toISOString(),
      state: { ...state, pendingSettlementModal: null },
    },
    null,
    2,
  );
}

export function importSaveJson(
  rawJson: string,
): { ok: boolean; state?: GameState; error?: string } {
  try {
    const parsed = JSON.parse(rawJson) as { state?: Partial<GameState> };
    const st = parsed?.state;
    const cashValid = finiteConvertible(st?.cash);
    const repValid = finiteConvertible(st?.reputation);
    if (!st || !cashValid || !repValid) {
      return { ok: false, error: '存檔格式無效，缺少必要欄位' };
    }
    const base = createInitialGameState(st.rngSeed ?? 20261129);
    const unlockedVenues: VenueThemeId[] =
      Array.isArray(st.unlockedVenues) && st.unlockedVenues.length > 0
        ? st.unlockedVenues
        : ['hospital'];
    const activeVenue: VenueThemeId =
      st.activeVenue && unlockedVenues.includes(st.activeVenue) ? st.activeVenue : 'hospital';
    const seed = finiteNumber(st.rngSeed, 20261129);
    const { runs: expansionRuns, nextSeed } = normalizeExpansionRuns(
      st.expansionRuns,
      unlockedVenues,
      seed,
    );
    const migrated: GameState = {
      ...base,
      ...st,
      cash: finiteNumber(st.cash, 0),
      reputation: finiteNumber(st.reputation, 0),
      totalEarned: Math.max(0, finiteNumber(st.totalEarned, 0)),
      totalGuestsServed: Math.max(0, Math.round(finiteNumber(st.totalGuestsServed, 0))),
      sessionCount: Math.max(0, Math.round(finiteNumber(st.sessionCount, 0))),
      ticketPrice: Math.max(80, Math.min(600, finiteNumber(st.ticketPrice, 180))),
      venueStatus: pickEnum(VENUE_STATUS_IDS, st.venueStatus, 'running'),
      guests: normalizeGuestList(st.guests),
      purchasedUpgrades: Array.isArray(st.purchasedUpgrades) ? st.purchasedUpgrades : [],
      discoveredSpecials: Array.isArray(st.discoveredSpecials) ? st.discoveredSpecials : [],
      completedMilestones: Array.isArray(st.completedMilestones) ? st.completedMilestones : [],
      reports: normalizeReportList(st.reports),
      unlockedVenues,
      activeVenue,
      expansionRuns,
      venueTicketPrices: {
        hospital: clampFiniteNumber(st.venueTicketPrices?.hospital ?? st.ticketPrice, 180, 1, 9999),
        morgue: clampFiniteNumber(st.venueTicketPrices?.morgue, 220, 1, 9999),
        manor: clampFiniteNumber(st.venueTicketPrices?.manor, 260, 1, 9999),
        lab: clampFiniteNumber(st.venueTicketPrices?.lab, 300, 1, 9999),
        cinema: clampFiniteNumber(st.venueTicketPrices?.cinema, 360, 1, 9999),
        subway: clampFiniteNumber(st.venueTicketPrices?.subway, 420, 1, 9999),
        cruise: clampFiniteNumber(st.venueTicketPrices?.cruise, 520, 1, 9999),
        observatory: clampFiniteNumber(st.venueTicketPrices?.observatory, 650, 1, 9999),
        amusement: clampFiniteNumber(st.venueTicketPrices?.amusement, 480, 1, 9999),
      },
      venueDurability: {
        hospital: clampFiniteNumber(st.venueDurability?.hospital, 100, 0, 100),
        morgue: clampFiniteNumber(st.venueDurability?.morgue, 100, 0, 100),
        manor: clampFiniteNumber(st.venueDurability?.manor, 100, 0, 100),
        lab: clampFiniteNumber(st.venueDurability?.lab, 100, 0, 100),
        cinema: clampFiniteNumber(st.venueDurability?.cinema, 100, 0, 100),
        subway: clampFiniteNumber(st.venueDurability?.subway, 100, 0, 100),
        cruise: clampFiniteNumber(st.venueDurability?.cruise, 100, 0, 100),
        observatory: clampFiniteNumber(st.venueDurability?.observatory, 100, 0, 100),
        amusement: clampFiniteNumber(st.venueDurability?.amusement, 100, 0, 100),
      },
      comboPassEnabled: guardBool(st.comboPassEnabled),
      staff: normalizeStaffList(st.staff),
      socialReviews: normalizeReviewList(st.socialReviews),
      unlockedAchievements: Array.isArray(st.unlockedAchievements) ? st.unlockedAchievements : [],
      completedContracts: Array.isArray(st.completedContracts) ? st.completedContracts : [],
      activeContract: normalizeContract(st.activeContract),
      pendingDecisionEvent: normalizePrompt(st.pendingDecisionEvent),
      activeEventBanner: normalizeBanner(st.activeEventBanner),
      nightmareMode: guardBool(st.nightmareMode),
      autoRepairEnabled: guardBool(st.autoRepairEnabled),
      vipInspectionActive: guardBool(st.vipInspectionActive),
      weather: pickEnum(WEATHER_IDS, st.weather, 'clear'),
      activeCampaign: pickEnum(CAMPAIGN_IDS, st.activeCampaign, 'none'),
      powerGrid: {
        capacityKw: Math.max(0, finiteNumber(st.powerGrid?.capacityKw, 80)),
        backupGeneratorOwned: guardBool(st.powerGrid?.backupGeneratorOwned),
        upgradeLevel: Math.max(0, Math.round(finiteNumber(st.powerGrid?.upgradeLevel, 0))),
      },
      safetyStationOwned: guardBool(st.safetyStationOwned),
      securityLevel: clampFiniteNumber(st.securityLevel, 0, 0, 3),
      activeLoan: normalizeLoan(st.activeLoan),
      seasonalTheme: pickEnum(SEASONAL_THEME_IDS, st.seasonalTheme, 'none'),
      competitors: normalizeCompetitorList(st.competitors),
      researchedMerch: Array.isArray(st.researchedMerch) ? st.researchedMerch : [],
      scareScript: pickEnum(SCARE_SCRIPT_IDS, st.scareScript, 'balanced'),
      researchedTechs: Array.isArray(st.researchedTechs) ? st.researchedTechs : [],
      signboardLevel: clampFiniteNumber(st.signboardLevel, 0, 0, 3),
      curbsideServiceOwned: guardBool(st.curbsideServiceOwned),
      nightHour: clampFiniteNumber(st.nightHour, 19, 19, 26),
      membershipProgramOwned: guardBool(st.membershipProgramOwned),
      loyaltyMembers: Math.max(0, Math.round(finiteNumber(st.loyaltyMembers, 0))),
      insurancePlan: pickEnum(INSURANCE_PLAN_IDS, st.insurancePlan, 'none'),
      festivalCooldown: Math.max(0, Math.round(finiteNumber(st.festivalCooldown, 0))),
      franchiseCount: Math.max(0, Math.round(finiteNumber(st.franchiseCount, 0))),
      v3: migrateV3State(st.v3),
      v4: migrateV4State(st.v4),
      v5: migrateV5State(st.v5),
      v8: migrateV8State(st.v8),
      v9: migrateV9State(st.v9),
      v11: migrateV11State(st.v11),
      usherEscortLevel: Math.max(0, Math.min(3, Math.round(finiteNumber(st.usherEscortLevel, 0)))) as 0 | 1 | 2 | 3,
      wrongTurnCount: Math.max(0, finiteNumber(st.wrongTurnCount, 0)),
      v15: migrateV15State(st.v15),
      escortSprintTimer: Math.max(0, finiteNumber(st.escortSprintTimer, 0)),
      escortSprintCooldown: Math.max(0, finiteNumber(st.escortSprintCooldown, 0)),
      wingFocus: pickEnum(WING_FOCUS_IDS, st.wingFocus, 'all'),
      autoInvestAllEnabled: guardBool(st.autoInvestAllEnabled),
      multiplexVipPassLevel: Math.max(0, Math.min(3, Math.round(finiteNumber(st.multiplexVipPassLevel, 0)))) as 0 | 1 | 2 | 3,
      vipPassConversions: nonNegativeInt(st.vipPassConversions, 0),
      ...normalizeV16Fields(st),
      slotConfigs: normalizeSlotConfigs(st.slotConfigs),
      activeIncidents: normalizeIncidentList(st.activeIncidents),
      subwayCluesFound: clampFiniteNumber(st.subwayCluesFound, 0, 0, 3),
      v16_2: normalizeV16_2State(st.v16_2),
      v16_5: normalizeV16_5State((st as unknown as Record<string, unknown>).v16_5),
      v16_6: normalizeV16_6State((st as unknown as Record<string, unknown>).v16_6),
      v16_7: normalizeV16_7State((st as unknown as Record<string, unknown>).v16_7),
      v16_8: normalizeV16_8State((st as unknown as Record<string, unknown>).v16_8),
      autoAssistEnabled: guardBool(st.autoAssistEnabled),
      speedMultiplier: ([1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024].includes(Number(st.speedMultiplier)) ? Number(st.speedMultiplier) : 1) as SpeedMultiplier,
      rngSeed: nextSeed,
      props: normalizeProps(st.props),
      consoleState: normalizeConsoleState(st.consoleState),
      sessionElapsed: Math.max(0, finiteNumber(st.sessionElapsed, 0)),
      intermissionTimer: Math.max(0, finiteNumber(st.intermissionTimer, 0)),
      currentGroupType:
        typeof st.currentGroupType === 'string' && st.currentGroupType
          ? st.currentGroupType
          : base.currentGroupType,
      pendingSettlementModal: null,
    };
    return { ok: true, state: migrated };
  } catch {
    return { ok: false, error: '無法解析 JSON 檔案，請確認檔案未損毀' };
  }
}


// === v1.4 Staff Training & Auto-Repair Schedule ===

export function trainStaffMember(
  state: GameState,
  staffId: string,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const member = (Array.isArray(state.staff) ? state.staff : []).find((m) => m.id === staffId);
  if (!member) return { nextState: state, ok: false, cost: 0, error: '找不到該名人員' };
  if (member.skill >= 12) {
    return { nextState: state, ok: false, cost: 0, error: '已達最高技能等級 Lv.12' };
  }
  const cost = 260 + (member.skill - 6) * 110;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost}）` };
  }
  const nextStaff = (Array.isArray(state.staff) ? state.staff : []).map((m) =>
    m.id === staffId
      ? { ...m, skill: m.skill + 1, stamina: Math.min(100, m.stamina + 15) }
      : m,
  );
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      staff: nextStaff,
    },
    ok: true,
    cost,
  };
}

export function toggleAutoRepair(state: GameState): GameState {
  return {
    ...state,
    autoRepairEnabled: !state.autoRepairEnabled,
  };
}

// === v2.0 12 Deep Tycoon Mechanics Functions ===

export function computePowerLoad(state: GameState): {
  loadKw: number;
  capacityKw: number;
  overloaded: boolean;
  utilizationPct: number;
} {
  const venueCount = state.unlockedVenues?.length ?? 1;
  const upgradeKw = state.purchasedUpgrades.length * 6;
  const venueKw = venueCount * 22;
  const rawLoad = venueKw + upgradeKw + (state.seasonalTheme !== 'none' ? 10 : 0);
  const hasEnergyTech = (state.researchedTechs ?? []).includes('tech_energy_recovery');
  const hasZeroWear = (state.researchedTechs ?? []).includes('tech_zero_wear_servos');
  const nightPowerMult = getNightModifierDef(state.v16_2?.nightModifier).powerLoadMult;
  const loadMult = (hasEnergyTech ? 0.8 : 1.0) * (hasZeroWear ? 0.85 : 1.0) * nightPowerMult;
  const v8PowerSaved = computeV8Totals(state).powerSavedKw;
  const v15PowerSaved = computeV15Totals(state).powerSavedKw;
  const relicPowerMult = 1 - computeV16_4RelicBonuses(state).globalPowerSavePct / 100;
  const symPowerMult = 1 - getSymphonyMovementDef(state.v16_5?.activeMovement).powerSavePct / 100;
  const resPowerMult = 1 - computeActiveResonances(state).powerSavePct / 100;
  const festPowerMult = 1 - getNocturneFestivalDef(state.v16_8?.activeFestival).powerSavePct / 100;
  const loadKw = Math.max(10, Math.round(rawLoad * loadMult * relicPowerMult * symPowerMult * resPowerMult * festPowerMult) - v8PowerSaved - v15PowerSaved);
  const solarKw = (state.v4?.levels?.v4_solar_panels ?? 0) * 15;
  const v9CapKw = computeV9TalentBonuses(state.v9).powerCapacityBonusKw;
  const capacityKw = (state.powerGrid?.capacityKw ?? 80) + solarKw + v9CapKw;
  return {
    loadKw,
    capacityKw,
    overloaded: loadKw > capacityKw,
    utilizationPct: Math.min(150, Math.round((loadKw / Math.max(1, capacityKw)) * 100)),
  };
}

export function upgradePowerGrid(
  state: GameState,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const pg = state.powerGrid ?? { capacityKw: 80, backupGeneratorOwned: false, upgradeLevel: 0 };
  if (pg.upgradeLevel >= 3) {
    return { nextState: state, ok: false, cost: 0, error: '配電容量已達最高等級 Lv.3' };
  }
  const cost = 550 + pg.upgradeLevel * 450;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      powerGrid: {
        ...pg,
        capacityKw: pg.capacityKw + 45,
        upgradeLevel: pg.upgradeLevel + 1,
      },
    },
    ok: true,
    cost,
  };
}

export function buyBackupGenerator(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string } {
  const pg = state.powerGrid ?? { capacityKw: 80, backupGeneratorOwned: false, upgradeLevel: 0 };
  if (pg.backupGeneratorOwned) {
    return { nextState: state, ok: false, error: '已安裝柴油備用發電機' };
  }
  const cost = 980;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      powerGrid: { ...pg, backupGeneratorOwned: true },
    },
    ok: true,
  };
}

export function buySafetyStation(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string } {
  if (state.safetyStationOwned) {
    return { nextState: state, ok: false, error: '已建置場外醫護急救站' };
  }
  const cost = 820;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      safetyStationOwned: true,
    },
    ok: true,
  };
}

export function upgradeSecurityLevel(
  state: GameState,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const lv = clampFiniteNumber(state.securityLevel, 0, 0, 3);
  if (lv >= 3) {
    return { nextState: state, ok: false, cost: 0, error: '安全監控與疏散演練已達滿級 Lv.3' };
  }
  const cost = 480 + lv * 380;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      securityLevel: lv + 1,
    },
    ok: true,
    cost,
  };
}

export function takeBusinessLoan(
  state: GameState,
  offerId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  if (state.activeLoan) {
    return { nextState: state, ok: false, error: '尚有未清償貸款，請先還清後再申請' };
  }
  const offer = LOAN_OFFERS.find((o) => o.id === offerId);
  if (!offer) return { nextState: state, ok: false, error: '找不到貸款方案' };
  if (finiteNumber(state.reputation, 0) < offer.reputationReq) {
    return { nextState: state, ok: false, error: `需達口碑 ${offer.reputationReq} 方可申請` };
  }
  const perSessionPayment = Math.round(offer.totalRepayment / offer.sessions);
  return {
    nextState: {
      ...state,
      cash: guardCash(state.cash) + Math.max(0, finiteNumber(offer.principal, 0)),
      activeLoan: {
        offerId: offer.id,
        name: offer.name,
        remainingBalance: offer.totalRepayment,
        perSessionPayment,
        sessionsLeft: offer.sessions,
      },
    },
    ok: true,
  };
}

export function repayLoanEarly(
  state: GameState,
): { nextState: GameState; ok: boolean; paid: number; error?: string } {
  const loan = state.activeLoan;
  if (!loan) return { nextState: state, ok: false, paid: 0, error: '目前無進行中貸款' };
  // 5% early payoff interest discount
  const payoff = Math.round(Math.max(0, finiteNumber(loan.remainingBalance, 0)) * 0.95);
  const cash = guardCash(state.cash);
  if (cash < payoff) {
    return { nextState: state, ok: false, paid: payoff, error: `資金不足（提前清償需 $${payoff}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - payoff,
      activeLoan: null,
    },
    ok: true,
    paid: payoff,
  };
}

export function setSeasonalTheme(
  state: GameState,
  themeId: SeasonalThemeId,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = SEASONAL_THEMES.find((t) => t.id === themeId);
  if (!def) return { nextState: state, ok: false, error: '找不到季慶佈置' };
  if (state.seasonalTheme === themeId) return { nextState: state, ok: true };
  const cash = guardCash(state.cash);
  if (cash < def.setupCost) {
    return { nextState: state, ok: false, error: `資金不足（佈置費 $${def.setupCost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - def.setupCost,
      seasonalTheme: themeId,
    },
    ok: true,
  };
}

export function researchMerchItem(
  state: GameState,
  merchId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = MERCH_CATALOG.find((m) => m.id === merchId);
  if (!def) return { nextState: state, ok: false, error: '找不到商品研發項目' };
  const researchedMerch = guardStringArray(state.researchedMerch);
  if (researchedMerch.includes(merchId)) {
    return { nextState: state, ok: false, error: '該商品已上架販售' };
  }
  const cash = guardCash(state.cash);
  if (cash < def.researchCost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${def.researchCost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - def.researchCost,
      researchedMerch: [...researchedMerch, merchId],
    },
    ok: true,
  };
}

export function setScareScript(state: GameState, scriptId: ScareScriptModeId): GameState {
  return {
    ...state,
    scareScript: scriptId,
  };
}

export function researchTech(
  state: GameState,
  techId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = TECH_RESEARCH_CATALOG.find((t) => t.id === techId);
  if (!def) return { nextState: state, ok: false, error: '找不到研發項目' };
  const researchedTechs = guardStringArray(state.researchedTechs);
  if (researchedTechs.includes(techId)) {
    return { nextState: state, ok: false, error: '該項科技已研發完成' };
  }
  const cash = guardCash(state.cash);
  if (cash < def.cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${def.cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - def.cost,
      researchedTechs: [...researchedTechs, techId],
    },
    ok: true,
  };
}

export function computeSessionDiagnostics(
  metrics: VenueMetrics,
  ticketPrice: number,
  satisfaction: number,
  envAtmoBonus = 0,
): SessionDiagnostics {
  const atmosphereScore = Math.min(100, Math.round(metrics.atmosphere + envAtmoBonus));
  const scareScore = Math.min(100, Math.round(metrics.scare * 1.15));
  const flowScore = Math.min(
    100,
    Math.round(metrics.guidance * 1.2 + (metrics.balanceStatus === '剛好' ? 14 : 0)),
  );
  const priceRatio = ticketPrice / Math.max(80, metrics.recommendedTicketPrice);
  const valueScore = Math.max(
    25,
    Math.min(100, Math.round(105 - Math.max(0, priceRatio - 0.85) * 65 + (satisfaction - 70) * 0.25)),
  );
  return { atmosphereScore, scareScore, flowScore, valueScore };
}

// === v2.2 Streetfront Neon Signboard, Curbside Service & Smart Advisor ===

export function upgradeSignboard(
  state: GameState,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const lv = clampFiniteNumber(state.signboardLevel, 0, 0, 3);
  if (lv >= 3) {
    return { nextState: state, ok: false, cost: 0, error: '臨街霓虹招牌已達最高等級 Lv.3' };
  }
  const cost = 420 + lv * 360;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      signboardLevel: lv + 1,
    },
    ok: true,
    cost,
  };
}

export function buyCurbsideService(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string } {
  if (state.curbsideServiceOwned) {
    return { nextState: state, ok: false, error: '已啟用門前雨天迎賓服務' };
  }
  const cost = 540;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      curbsideServiceOwned: true,
    },
    ok: true,
  };
}

export function getSmartAdvisorTip(state: GameState): {
  level: 'warn' | 'info' | 'good';
  text: string;
} {
  const pLoad = computePowerLoad(state);
  if (pLoad.overloaded && !state.powerGrid?.backupGeneratorOwned) {
    return { level: 'warn', text: '配電負載超標！建議前往「帝國策略」擴充配電容量或安裝備用發電機。' };
  }
  const lowDurVenue = guardVenueThemes(state.unlockedVenues).find(
    (v) => (state.venueDurability?.[v] ?? 100) < 55,
  );
  if (lowDurVenue) {
    return { level: 'warn', text: '偵測到分館設備耐久低於 55%，建議立即保養或開啟「自動預防保養」。' };
  }
  const metrics = computeVenueMetrics(guardStringArray(state.purchasedUpgrades), state.activeVenue ?? 'hospital');
  if (metrics.balanceStatus === '太卡') {
    return { level: 'info', text: '目前場館偏「太卡」，建議停工安裝「解謎與引導類」升級以拉升滿意度。' };
  }
  if ((Array.isArray(state.staff) ? state.staff.length : 0) === 0 && guardCash(state.cash) >= 700) {
    return { level: 'info', text: '資金充裕！建議前往「人員與行銷」招募首位驚嚇演員或技師。' };
  }
  if (!state.activeContract) {
    return { level: 'info', text: '尚未承接跨場次挑戰合約，前往「經營與擴充」領取合約可賺取高額額外獎金。' };
  }
  return { level: 'good', text: '全館營運節奏穩健！可切換「臨街正門」視角巡檢城外街景與客流。' };
}

// === v2.3 Loyalty Membership, Insurance Plans, Batch Operations & Night Clock ===

export function formatNightHour(hour: number): string {
  const h = hour >= 24 ? hour - 24 : hour;
  return `${String(h).padStart(2, '0')}:00`;
}

export function buyMembershipProgram(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string } {
  if (state.membershipProgramOwned) {
    return { nextState: state, ok: false, error: '已成立驚魂夜行會員制' };
  }
  const cost = 750;
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
  }
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      membershipProgramOwned: true,
      loyaltyMembers: Math.max(10, nonNegativeInt(state.loyaltyMembers, 0)),
    },
    ok: true,
  };
}

export function setInsurancePlan(state: GameState, plan: InsurancePlanId): GameState {
  return {
    ...state,
    insurancePlan: plan,
  };
}

export function repairAllVenues(
  state: GameState,
): { nextState: GameState; repairedCount: number; totalCost: number } {
  let cur = state;
  let repairedCount = 0;
  let totalCost = 0;
  for (const v of guardVenueThemes(cur.unlockedVenues).length > 0 ? guardVenueThemes(cur.unlockedVenues) : (['hospital'] as VenueThemeId[])) {
    const res = repairVenueEquipment(cur, v);
    if (res.ok) {
      cur = res.nextState;
      repairedCount += 1;
      totalCost += res.cost;
    }
  }
  return { nextState: cur, repairedCount, totalCost };
}

export function setAllStaffDuty(state: GameState, resting: boolean): GameState {
  return {
    ...state,
    staff: (Array.isArray(state.staff) ? state.staff : []).map((m) => ({ ...m, resting })),
  };
}

// === v2.4 Special Festivals, Staff Synergy & Fleet-Wide Venue Operations ===

export function hasVenueStaffSynergy(state: GameState, themeId: VenueThemeId): boolean {
  const active = (Array.isArray(state.staff) ? state.staff : []).filter((m) => !m.resting && m.assignedVenue === themeId);
  return active.some((m) => m.role === 'actor') && active.some((m) => m.role === 'technician');
}

export function launchSpecialFestival(
  state: GameState,
  festivalId: FestivalId,
): { nextState: GameState; ok: boolean; error?: string } {
  if (nonNegativeInt(state.festivalCooldown, 0) > 0) {
    return {
      nextState: state,
      ok: false,
      error: `活動籌備冷卻中（尚餘 ${nonNegativeInt(state.festivalCooldown, 0)} 場）`,
    };
  }
  if (festivalId === 'urban_premiere') {
    const cost = 900;
    const cash = guardCash(state.cash);
    if (cash < cost) return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
    return {
      nextState: {
        ...state,
        cash: cash - cost,
        reputation: Math.min(100, finiteNumber(state.reputation, 0) + 8),
        loyaltyMembers: nonNegativeInt(state.loyaltyMembers, 0) + 12,
        weather: 'blood_moon',
        festivalCooldown: 5,
        activeEventBanner: {
          id: `fest_premiere_${state.sessionCount}`,
          title: '大型活動開跑：都市傳說午夜首映會',
          description: '媒體與恐怖片迷齊聚臨街正門，城外血月映照招牌掀起話題！',
          impactText: '口碑 +8 · 常客會員 +12 · 城外天象轉為血月',
          tone: 'positive',
          sessionNumber: state.sessionCount + 1,
        },
      },
      ok: true,
    };
  }

  const cost = 600;
  const cash = guardCash(state.cash);
  if (cash < cost) return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
  return {
    nextState: {
      ...state,
      cash: cash - cost + 1450,
      totalEarned: nonNegativeInt(state.totalEarned, 0) + 1450,
      reputation: Math.min(100, finiteNumber(state.reputation, 0) + 4),
      festivalCooldown: 5,
      activeEventBanner: {
        id: `fest_campus_${state.sessionCount}`,
        title: '大型活動開跑：高校密室聯賽包場',
        description: '各大專院校社團包場競技，現場氣氛熱烈並帶來高額贊助收入！',
        impactText: '淨入帳 +$850（贊助 $1,450）· 口碑 +4',
        tone: 'positive',
        sessionNumber: state.sessionCount + 1,
      },
    },
    ok: true,
  };
}

export function stopAllVenuesGracefully(state: GameState): GameState {
  let cur = state;
  for (const v of cur.unlockedVenues ?? ['hospital']) {
    cur = requestVenueGracefulStop(cur, v);
  }
  return cur;
}

export function resumeAllVenues(state: GameState): GameState {
  let cur = state;
  for (const v of cur.unlockedVenues ?? ['hospital']) {
    cur = resumeVenueOperations(cur, v);
  }
  return cur;
}

// === v2.5 Franchise Expansion & Outside Street Queue Popularity ===

export function getNextFranchiseCost(franchiseCount: number): number {
  return 4500 + franchiseCount * 2200;
}

export function openFranchiseBranch(
  state: GameState,
): { nextState: GameState; ok: boolean; cost: number; error?: string } {
  const brand = computeBrandStarRating(state);
  if (brand.stars < 4 || finiteNumber(state.reputation, 0) < 82) {
    return {
      nextState: state,
      ok: false,
      cost: getNextFranchiseCost(nonNegativeInt(state.franchiseCount, 0)),
      error: '需達品牌 4 星且口碑 82 以上方可開放特許加盟分店',
    };
  }
  const cur = nonNegativeInt(state.franchiseCount, 0);
  const cost = getNextFranchiseCost(cur);
  const cash = guardCash(state.cash);
  if (cash < cost) {
    return { nextState: state, ok: false, cost, error: `資金不足（需 $${cost.toLocaleString()}）` };
  }
  const nextCount = cur + 1;
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      franchiseCount: nextCount,
      activeEventBanner: {
        id: `franchise_${nextCount}_${state.sessionCount}`,
        title: `品牌擴張：第 ${nextCount} 間外縣市特許分店開幕！`,
        description: '空間折疊驚魂館品牌跨出本城，每場穩定匯入權利金收益。',
        impactText: `每場額外權利金 +$${nextCount * 280}`,
        tone: 'positive',
        sessionNumber: state.sessionCount + 1,
      },
    },
    ok: true,
    cost,
  };
}

/** Computes visible outside doorway waiting queue count (0..6) from reputation, stars & night peak */
export function computeStreetQueueCount(state: GameState): number {
  const stars = computeBrandStarRating(state).stars;
  const isPeak = (state.nightHour ?? 19) >= 22 && (state.nightHour ?? 19) <= 24;
  const base = Math.max(0, stars - 1) + (state.reputation >= 70 ? 1 : 0) + (isPeak ? 1 : 0);
  return Math.min(6, base);
}

/** v3.0: Batch-train every staff member below Lv.12 once if cash permits */
export function trainAllStaffOnce(
  state: GameState,
): { nextState: GameState; trainedCount: number; totalCost: number } {
  let cur = state;
  let trainedCount = 0;
  let totalCost = 0;
  for (const m of Array.isArray(cur.staff) ? cur.staff : []) {
    const res = trainStaffMember(cur, m.id);
    if (res.ok) {
      cur = res.nextState;
      trainedCount += 1;
      totalCost += res.cost;
    }
  }
  return { nextState: cur, trainedCount, totalCost };
}

// === v6.0 (#01-#06): 3D Prop Raycast Trigger, Real Staff AI, Prop Slots & 3D Incidents ===

function tickStaffAndIncidents(state: GameState, dt: number): GameState {
  const isRain = state.weather === 'rain' || state.weather === 'storm';
  let guestsUpdated = false;
  const nextGuests = (Array.isArray(state.guests) ? state.guests : []).map((g) => {
    const shouldUmbrella = !g.exited && isRain && g.z > 25.3;
    if (Boolean(g.carryingUmbrella) !== shouldUmbrella) {
      guestsUpdated = true;
      return { ...g, carryingUmbrella: shouldUmbrella };
    }
    return g;
  });

  // #05: Tick active incidents & auto-spawn broken rig if durability < 35%
  let incidents = Array.isArray(state.activeIncidents) ? [...state.activeIncidents] : [];
  for (const v of guardVenueThemes(state.unlockedVenues).length > 0 ? guardVenueThemes(state.unlockedVenues) : (['hospital'] as VenueThemeId[])) {
    const dur = state.venueDurability?.[v] ?? 100;
    if (dur < 35 && !incidents.some((inc) => inc.venueTheme === v && inc.kind === 'broken_rig')) {
      const spot = INTERACTIVE_PROP_HOTSPOTS.find((h) => h.venueTheme === v);
      if (spot) {
        incidents.push({
          id: `inc_${v}_${state.sessionCount}_${Math.floor(state.sessionElapsed)}`,
          venueTheme: v,
          kind: 'broken_rig',
          label: `${spot.name} 過熱冒煙故障`,
          x: spot.x,
          z: spot.z,
          repairProgress: 0,
          remainingSeconds: 18,
        });
      }
    }
  }

  let nextDurability = state.venueDurability;
  const nextStaff: StaffMember[] = safeStaffList(state.staff).map((member, idx): StaffMember | null => {
    if (!member) return null;
    if (member.resting) {
      return { ...member, aiState: 'resting' as const, cooldown: Math.max(0, finiteNumber(member.cooldown, 0)) };
    }
    const spots = AMBUSH_SPOTS[member.assignedVenue] ?? AMBUSH_SPOTS.hospital;
    const home = spots[idx % spots.length];
    let x = typeof member.x === 'number' && Number.isFinite(member.x) ? member.x : home.x;
    let z = typeof member.z === 'number' && Number.isFinite(member.z) ? member.z : home.z;
    let aiState = member.aiState ?? 'ambushing';
    let cd = Math.max(0, finiteNumber(member.cooldown, 0));

    // #05 Technician runs toward broken incident in their assigned venue and repairs it!
    if (member.role === 'technician') {
      const targetInc = incidents.find((inc) => inc.venueTheme === member.assignedVenue);
      if (targetInc) {
        const dx = targetInc.x - x;
        const dz = targetInc.z - z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.6) {
          const step = Math.min(dist, dt * 3.4);
          x += (dx / dist) * step;
          z += (dz / dist) * step;
          aiState = 'repairing';
        } else {
          aiState = 'repairing';
          targetInc.repairProgress = Math.min(100, targetInc.repairProgress + dt * 26);
          if (targetInc.repairProgress >= 100) {
            incidents = incidents.filter((inc) => inc.id !== targetInc.id);
            nextDurability = {
              ...nextDurability,
              [member.assignedVenue]: Math.min(100, (nextDurability[member.assignedVenue] ?? 50) + 18),
            };
            aiState = 'patrolling';
          }
        }
        return { ...member, x, z, aiState, cooldown: cd };
      }
    }

    // #03 Actor ambushes & strikes nearby guests automatically
    if (member.role === 'actor') {
      const venueGuests =
        member.assignedVenue === 'hospital'
          ? nextGuests
          : safeGuestList(state.expansionRuns?.[member.assignedVenue]?.guests);
      const near = venueGuests.find(
        (g) => g && !g.exited && Math.hypot(finiteNumber(g.x, 0) - x, finiteNumber(g.z, 0) - z) < 2.6,
      );
      if (near && cd <= 0 && clampFiniteNumber(member.stamina, 0, 0, 100) >= 15) {
        aiState = 'striking';
        cd = 9.0;
        const nextStam = Math.max(0, clampFiniteNumber(member.stamina, 0, 0, 100) - 7);
        return {
          ...member,
          x: x + (near.x - x) * 0.35,
          z: z + (near.z - z) * 0.35,
          aiState,
          cooldown: cd,
          stamina: nextStam,
          resting: nextStam < 15,
        };
      }
      // Return smoothly toward ambush spot
      const dx = home.x - x;
      const dz = home.z - z;
      const d = Math.hypot(dx, dz);
      if (d > 0.15) {
        const step = Math.min(d, dt * 2.2);
        x += (dx / d) * step;
        z += (dz / d) * step;
        aiState = 'patrolling';
      } else {
        aiState = 'ambushing';
      }
    }

    return { ...member, x, z, aiState, cooldown: cd };
  }).filter((m): m is StaffMember => m !== null);

  if (!guestsUpdated && incidents.length === (state.activeIncidents?.length ?? 0) && safeStaffList(state.staff).length === 0) {
    return state;
  }
  return {
    ...state,
    guests: guestsUpdated ? nextGuests : state.guests,
    staff: nextStaff,
    activeIncidents: incidents,
    venueDurability: nextDurability,
  };
}

/** #02: Trigger a specific 3D prop by clicking it in the 3D scene with distance-based precision scoring */
export function triggerSpecificProp(
  state: GameState,
  venueTheme: VenueThemeId,
  propId: string,
): { nextState: GameState; ok: boolean; rating: 'perfect' | 'good' | 'miss'; note: string } {
  const spot = INTERACTIVE_PROP_HOTSPOTS.find((h) => h.id === propId && h.venueTheme === venueTheme);
  if (!spot) return { nextState: state, ok: false, rating: 'miss', note: '找不到指定 3D 機關' };

  const cs = state.consoleState ?? createInitialConsoleState();
  const cds = cs.propCooldowns ?? {};
  if ((cds[propId] ?? 0) > 0) {
    return { nextState: state, ok: false, rating: 'miss', note: `${spot.name} 冷卻中` };
  }

  const venueGuests =
    venueTheme === 'hospital'
      ? safeGuestList(state.guests).filter((g) => !g.exited)
      : safeGuestList(state.expansionRuns?.[venueTheme]?.guests);

  let minDist = Infinity;
  for (const g of venueGuests) {
    const d = Math.hypot(g.x - spot.x, g.z - spot.z);
    if (d < minDist) minDist = d;
  }

  const rating: 'perfect' | 'good' | 'miss' =
    minDist < 2.6 ? 'perfect' : minDist < 4.5 ? 'good' : 'miss';
  const satGain = rating === 'perfect' ? 5.0 : rating === 'good' ? 2.2 : 0;
  const nextCombo = rating === 'miss' ? cs.comboCount : cs.comboTimer > 0 ? cs.comboCount + 1 : 1;
  const cd = rating === 'miss' ? spot.cooldownSeconds * 0.5 : spot.cooldownSeconds;
  const note =
    rating === 'perfect'
      ? `${spot.name} 完美命中！連擊 x${nextCombo}`
      : rating === 'good'
        ? `${spot.name} 觸發成功`
        : `${spot.name} 周圍無遊客（空發）`;

  const nextConsole: ControlConsoleState = {
    ...cs,
    comboCount: nextCombo,
    comboTimer: rating === 'miss' ? cs.comboTimer : 20,
    lastActionNote: note,
    propCooldowns: { ...cds, [propId]: cd },
  };

  if (venueTheme === 'hospital') {
    const nextGuests = safeGuestList(state.guests).map((g) =>
      !g.exited && Math.hypot(finiteNumber(g.x, 0) - spot.x, finiteNumber(g.z, 0) - spot.z) < 4.5
        ? { ...g, action: 'scared' as const, actionTimer: Math.max(g.actionTimer, 1.3), scareCount: safeGuestCount(g.scareCount, 0) + 1, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + satGain }
        : g,
    );
    const nextProps = { ...state.props };
    if (propId === 'prop_hosp_wheelchair') nextProps.wheelchairActive = true;
    if (propId === 'prop_hosp_icu') nextProps.icuFlickerIntensity = 1;
    if (propId === 'prop_hosp_linen') nextProps.linenPopupTimer = 1.6;
    if (propId === 'prop_hosp_archive') nextProps.archiveFlashTimer = 1.5;
    return {
      nextState: { ...state, guests: nextGuests, props: nextProps, consoleState: nextConsole },
      ok: true,
      rating,
      note,
    };
  }

  const run = state.expansionRuns?.[venueTheme];
  if (!run) return { nextState: { ...state, consoleState: nextConsole }, ok: true, rating: 'miss', note };
  const nextExpGuests = safeGuestList(run.guests).map((g) =>
    !g.exited && Math.hypot(finiteNumber(g.x, 0) - spot.x, finiteNumber(g.z, 0) - spot.z) < 4.5
      ? { ...g, action: 'scared' as const, actionTimer: Math.max(g.actionTimer, 1.2), scareCount: safeGuestCount(g.scareCount, 0) + 1, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + satGain }
      : g,
  );
  return {
    nextState: {
      ...state,
      expansionRuns: {
        ...state.expansionRuns,
        [venueTheme]: {
          ...run,
          guests: nextExpGuests,
          props: { ...(run.props ?? createInitialExpansionProps()), primaryPulse: 1, secondaryPulse: 0.85 },
        },
      },
      consoleState: nextConsole,
    },
    ok: true,
    rating,
    note,
  };
}

/** #03: Player manually commands an on-duty actor to strike immediately */
export function forceStaffStrike(
  state: GameState,
  staffId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const actor = safeStaffList(state.staff).find((m) => m && m.id === staffId && m.role === 'actor');
  if (!actor) return { nextState: state, ok: false, error: '找不到指定驚嚇演員' };
  if (actor.resting || clampFiniteNumber(actor.stamina, 0, 0, 100) < 15) return { nextState: state, ok: false, error: '演員休息中或體力不足' };
  const nextStaff = safeStaffList(state.staff).map((m) =>
    m.id === staffId
      ? { ...m, aiState: 'striking' as const, stamina: Math.max(0, clampFiniteNumber(m.stamina, 0, 0, 100) - 8), cooldown: 8 }
      : m,
  );
  const nextGuests =
    actor.assignedVenue === 'hospital'
      ? safeGuestList(state.guests).map((g) => (g.exited ? g : { ...g, satisfactionContrib: finiteNumber(g.satisfactionContrib, 0) + 2.5 }))
      : state.guests;
  return {
    nextState: { ...state, staff: nextStaff, guests: nextGuests },
    ok: true,
  };
}

/** #04: Configure a room prop slot during construction mode */
export function setPropSlotConfig(
  state: GameState,
  slotId: string,
  mode: PropSlotMode,
): { nextState: GameState; ok: boolean; error?: string } {
  const def = PROP_SLOTS.find((p) => p.id === slotId);
  if (!def) return { nextState: state, ok: false, error: '找不到機關插槽' };
  const venueStatus =
    def.venueTheme === 'hospital'
      ? state.venueStatus
      : (state.expansionRuns?.[def.venueTheme]?.status ?? 'running');
  if (venueStatus !== 'construction' && venueStatus !== 'intermission') {
    return { nextState: state, ok: false, error: '須於該館停工施工或空檔期間方可更換插槽模組' };
  }
  return {
    nextState: {
      ...state,
      slotConfigs: { ...(state.slotConfigs ?? {}), [slotId]: mode },
    },
    ok: true,
  };
}

/** #05: Emergency remote repair for a live 3D incident ($120) */
export function emergencyFixIncident(
  state: GameState,
  incidentId: string,
): { nextState: GameState; ok: boolean; error?: string } {
  const inc = (Array.isArray(state.activeIncidents) ? state.activeIncidents : []).find((i) => i.id === incidentId);
  if (!inc) return { nextState: state, ok: false, error: '找不到故障事故' };
  const cost = 120;
  const cash = guardCash(state.cash);
  if (cash < cost) return { nextState: state, ok: false, error: `資金不足（需 $${cost}）` };
  return {
    nextState: {
      ...state,
      cash: cash - cost,
      activeIncidents: (Array.isArray(state.activeIncidents) ? state.activeIncidents : []).filter((i) => i.id !== incidentId),
      venueDurability: {
        ...state.venueDurability,
        [inc.venueTheme]: Math.min(100, (state.venueDurability[inc.venueTheme] ?? 40) + 25),
      },
    },
    ok: true,
  };
}

/** v9.0: Executes Prestige Ascension, resetting run progress while permanently banking Shards & Talents */
export function performAscension(
  state: GameState,
): { nextState: GameState; ok: boolean; error?: string; shardsEarned: number } {
  const check = canAscend(state);
  if (!check.allowed) {
    return { nextState: state, ok: false, error: check.reason, shardsEarned: 0 };
  }
  const prevV9 = migrateV9State(state.v9);
  const nextV9 = {
    ...prevV9,
    ascensionCount: prevV9.ascensionCount + 1,
    prestigeShards: prevV9.prestigeShards + check.shards,
    totalShardsEarned: prevV9.totalShardsEarned + check.shards,
  };
  const bonuses = computeV9TalentBonuses(nextV9);
  const fresh = createInitialGameState((state.rngSeed + 9001) % 2147483647 || 9001);
  const ascended: GameState = {
    ...fresh,
    cash: fresh.cash + bonuses.startingCashBonus,
    reputation: Math.min(100, fresh.reputation + bonuses.startingRepBonus),
    speedMultiplier: state.speedMultiplier,
    autoAssistEnabled: bonuses.autoAssistOnBoot || state.autoAssistEnabled,
    subwayCluesFound: bonuses.startWithSubwayClues ? 3 : 0,
    v9: nextV9,
    consoleState: {
      ...fresh.consoleState,
      lastActionNote: `品牌轉生完成（第 ${nextV9.ascensionCount} 次）· 獲得 +${check.shards} 驚魂星塵`,
    },
  };
  return { nextState: ascended, ok: true, shardsEarned: check.shards };
}

/** v17.0 Supreme Executive Sweep: claims rival bounties, activates positive policies, rescues lost guests & runs tune-up */
export function runSupremeExecutiveSweep(
  state: GameState,
): { nextState: GameState; actionsTaken: number; summary: string } {
  let cur = state;
  let actionsTaken = 0;

  for (const r of V9_GLOBAL_RIVALS) {
    const res = claimRivalBounty(cur, r.id);
    if (res.ok) {
      cur = res.nextState;
      actionsTaken += 1;
    }
  }
  const prevPolCount = cur.v5?.activePolicies?.length ?? 0;
  cur = enableRecommendedPolicies(cur);
  const addedPol = (cur.v5?.activePolicies?.length ?? 0) - prevPolCount;
  if (addedPol > 0) actionsTaken += addedPol;
  const rescue = rescueLostGuests(cur);
  if (rescue.ok) {
    cur = rescue.nextState;
    actionsTaken += rescue.rescuedCount;
  }
  const tune = runFleetTuneUp(cur);
  if (tune.ok) {
    cur = tune.nextState;
    actionsTaken += 1;
  }
  const summary =
    actionsTaken > 0
      ? `集團總管一鍵執行完成（共處理 ${actionsTaken} 項優化、領獎與救援）`
      : '目前全集團已處於最佳營運狀態';
  return {
    nextState: {
      ...cur,
      consoleState: {
        ...cur.consoleState,
        lastActionNote: summary,
      },
    },
    actionsTaken,
    summary,
  };
}
