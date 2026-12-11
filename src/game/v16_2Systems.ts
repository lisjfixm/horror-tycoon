import { addHarmonyCharge } from './v16_5Systems';
import { strikeRiftBoss, normalizeV16_6State } from './v16_6Systems';
import { addEctoplasmShards, registerShowtimeAction } from './v16_4Systems';
import type {
  GameState,
  SessionReport,
  VenueThemeId,
} from './types';

// === v16.2 Director's Cut & Phantom Architect Core Systems ===

export type DirectorSkillId =
  | 'power_surge'
  | 'fog_overdrive'
  | 'actor_ambush_rally'
  | 'vip_concierge';

export type NightModifierId =
  | 'standard'
  | 'blood_full_moon'
  | 'streamer_gala'
  | 'blackout_drill'
  | 'urban_legend_pilgrimage'
  | 'critic_secret_week'
  | 'cryo_storm_night'
  | 'midnight_carnival';

export type DirectorBlueprintId =
  | 'max_scare'
  | 'balanced_reputation'
  | 'viral_stream'
  | 'eco_steady';

export type AnomalyKindId =
  | 'weeping_mirror'
  | 'phantom_phone'
  | 'bleeding_chart'
  | 'cryo_coldspot'
  | 'ghost_footsteps'
  | 'cursed_musicbox'
  | 'rogue_breaker'
  | 'whisper_intercom';

export interface DirectorSkillDef {
  id: DirectorSkillId;
  hotkey: string;
  name: string;
  shortLabel: string;
  description: string;
  durationSec: number;
  cooldownSec: number;
  accentHex: string;
}

export interface NightModifierDef {
  id: NightModifierId;
  name: string;
  tagline: string;
  description: string;
  revenueMult: number;
  scareBonus: number;
  atmosphereBonus: number;
  reputationBonus: number;
  powerLoadMult: number;
  anomalySpawnMult: number;
  accentHex: string;
}

export interface DirectorBlueprintDef {
  id: DirectorBlueprintId;
  name: string;
  tagline: string;
  description: string;
  scareScript: GameState['scareScript'];
  scentProfile: 'none' | 'antiseptic' | 'incense' | 'ozone';
  dynamicPricing: 'flat' | 'peak_surge' | 'early_discount';
  nightModifier: NightModifierId;
  accentHex: string;
}

export interface AnomalyCatalogEntry {
  kind: AnomalyKindId;
  name: string;
  roomFlavor: string;
  baseReward: number;
  accentHex: string;
  codexId: string;
}

export interface PhantomAnomaly {
  id: string;
  kind: AnomalyKindId;
  venueTheme: VenueThemeId;
  x: number;
  z: number;
  remainingSec: number;
  maxSec: number;
  rewardCash: number;
}

export interface CodexEntryDef {
  id: string;
  category: 'anomaly' | 'guest' | 'mastery';
  title: string;
  hint: string;
  lore: string;
}

export interface V16_2State {
  skillActiveTimers: Record<DirectorSkillId, number>;
  skillCooldowns: Record<DirectorSkillId, number>;
  activeAnomalies: PhantomAnomaly[];
  anomalySpawnTimer: number;
  anomaliesCaptured: number;
  anomalyBonusCashEarned: number;
  nightModifier: NightModifierId;
  activeBlueprint: DirectorBlueprintId | null;
  codexUnlockedIds: string[];
  totalSkillsCast: number;
  selectedGuestId: string | null;
}

export const DIRECTOR_SKILLS: DirectorSkillDef[] = [
  {
    id: 'power_surge',
    hotkey: 'Q',
    name: '全館跳電驚魂',
    shortLabel: '跳電驚魂',
    description: '6 秒瞬斷主照明並觸發頻閃，全場遊客恐懼暴增 +18、連擊 +2、本場收益 +15%。',
    durationSec: 6,
    cooldownSec: 22,
    accentHex: '#f59e0b',
  },
  {
    id: 'fog_overdrive',
    hotkey: 'Z',
    name: '超濃乾冰迷霧',
    shortLabel: '乾冰迷霧',
    description: '12 秒全館低溫濃霧瀰漫，氛圍感大幅提升、緩解奔逃並提升直播精彩鏡頭率。',
    durationSec: 12,
    cooldownSec: 26,
    accentHex: '#38bdf8',
  },
  {
    id: 'actor_ambush_rally',
    hotkey: 'X',
    name: '演員同步突襲',
    shortLabel: '演員總動員',
    description: '8 秒全場執勤演員零增壓聯動出擊，驚嚇峰值 +22 並大幅拉高口碑張力。',
    durationSec: 8,
    cooldownSec: 28,
    accentHex: '#f87171',
  },
  {
    id: 'vip_concierge',
    hotkey: 'C',
    name: '尊榮禮賓引導',
    shortLabel: '禮賓引導',
    description: '10 秒極速疏導迷航與卡關客團，回復耐心 +14、滿意度 +6 並穩固 VIP 續卡。',
    durationSec: 10,
    cooldownSec: 30,
    accentHex: '#34d399',
  },
];

export const NIGHT_MODIFIERS: NightModifierDef[] = [
  {
    id: 'standard',
    name: '常規營運夜',
    tagline: '標準平衡',
    description: '無額外加減益，適合穩定推進各館升級與硬體建設。',
    revenueMult: 1.0,
    scareBonus: 0,
    atmosphereBonus: 0,
    reputationBonus: 0,
    powerLoadMult: 1.0,
    anomalySpawnMult: 1.0,
    accentHex: '#8ba59b',
  },
  {
    id: 'blood_full_moon',
    name: '滿月鬼影夜',
    tagline: '驚嚇 +15 · 門票 +14%',
    description: '血月微光滲入廊道，驚嚇張力與票價溢價雙雙攀升。',
    revenueMult: 1.14,
    scareBonus: 15,
    atmosphereBonus: 6,
    reputationBonus: 1,
    powerLoadMult: 1.05,
    anomalySpawnMult: 1.35,
    accentHex: '#f87171',
  },
  {
    id: 'streamer_gala',
    name: '直播主嘉年華',
    tagline: '收益 +18% · 漲粉加速',
    description: '社群創作者集結夜場，精彩驚嚇鏡頭帶來高額打賞與口碑擴散。',
    revenueMult: 1.18,
    scareBonus: 6,
    atmosphereBonus: 8,
    reputationBonus: 2,
    powerLoadMult: 1.08,
    anomalySpawnMult: 1.15,
    accentHex: '#c084fc',
  },
  {
    id: 'blackout_drill',
    name: '極限停電演練',
    tagline: '配電 -20% · 驚嚇 +18',
    description: '主動降低主照明功耗 20%，以極致暗場與應急燈營造壓迫感。',
    revenueMult: 1.1,
    scareBonus: 18,
    atmosphereBonus: 10,
    reputationBonus: 0,
    powerLoadMult: 0.8,
    anomalySpawnMult: 1.25,
    accentHex: '#fbbf24',
  },
  {
    id: 'urban_legend_pilgrimage',
    name: '都市傳說朝聖夜',
    tagline: '異常 +50% · 口碑 +2',
    description: '吸引靈異愛好者慕名探訪，場內異常現象更頻繁且獎勵豐厚。',
    revenueMult: 1.12,
    scareBonus: 8,
    atmosphereBonus: 12,
    reputationBonus: 2,
    powerLoadMult: 1.0,
    anomalySpawnMult: 1.5,
    accentHex: '#34d399',
  },
  {
    id: 'critic_secret_week',
    name: '評審暗訪專場',
    tagline: '高口碑獎金 · 滿意度核心',
    description: '業界評論家低調巡查，完場口碑與門票含金量大幅提升。',
    revenueMult: 1.16,
    scareBonus: 4,
    atmosphereBonus: 14,
    reputationBonus: 3,
    powerLoadMult: 1.0,
    anomalySpawnMult: 1.0,
    accentHex: '#f59e0b',
  },
  {
    id: 'cryo_storm_night',
    name: '暴雨極寒夜',
    tagline: '氛圍 +20 · 門票 +12%',
    description: '窗外雷雨交加與室內低溫共振，極致沉浸氛圍席捲全館。',
    revenueMult: 1.12,
    scareBonus: 10,
    atmosphereBonus: 20,
    reputationBonus: 1,
    powerLoadMult: 0.95,
    anomalySpawnMult: 1.2,
    accentHex: '#38bdf8',
  },
  {
    id: 'midnight_carnival',
    name: '午夜極限狂歡',
    tagline: '門票 +22% · 連擊爆表',
    description: '終極高強度跨夜狂歡，高風險高回報的旗艦壓軸模式。',
    revenueMult: 1.22,
    scareBonus: 14,
    atmosphereBonus: 12,
    reputationBonus: 2,
    powerLoadMult: 1.1,
    anomalySpawnMult: 1.4,
    accentHex: '#fb7185',
  },
];

export const DIRECTOR_BLUEPRINTS: DirectorBlueprintDef[] = [
  {
    id: 'max_scare',
    name: '極致驚嚇流',
    tagline: '壓迫感最大化 · 高客單價',
    description: '高潮連發腳本 + 臭氧電擊氣味 + 尖峰浮動票價 + 滿月鬼影夜。',
    scareScript: 'ambush',
    scentProfile: 'ozone',
    dynamicPricing: 'peak_surge',
    nightModifier: 'blood_full_moon',
    accentHex: '#f87171',
  },
  {
    id: 'balanced_reputation',
    name: '平衡口碑流',
    tagline: '零差評衝星 · 穩健成長',
    description: '波浪遞進腳本 + 醫療消毒水氣味 + 固定票價 + 評審暗訪專場。',
    scareScript: 'balanced',
    scentProfile: 'antiseptic',
    dynamicPricing: 'flat',
    nightModifier: 'critic_secret_week',
    accentHex: '#34d399',
  },
  {
    id: 'viral_stream',
    name: '直播爆紅流',
    tagline: '粉絲打賞爆發 · 話題度滿點',
    description: '壓軸衝擊腳本 + 古木香氛 + 尖峰浮動票價 + 直播主嘉年華。',
    scareScript: 'crescendo',
    scentProfile: 'incense',
    dynamicPricing: 'peak_surge',
    nightModifier: 'streamer_gala',
    accentHex: '#c084fc',
  },
  {
    id: 'eco_steady',
    name: '省電穩健流',
    tagline: '低配電負載 · 零跳電保養',
    description: '慢熱心理腳本 + 古祠薰香 + 早鳥優惠票價 + 極限停電演練。',
    scareScript: 'mystery',
    scentProfile: 'antiseptic',
    dynamicPricing: 'early_discount',
    nightModifier: 'blackout_drill',
    accentHex: '#38bdf8',
  },
];

export const ANOMALY_CATALOG: AnomalyCatalogEntry[] = [
  { kind: 'weeping_mirror', name: '哭泣古鏡', roomFlavor: '鏡面浮現無名掌印與水霧', baseReward: 220, accentHex: '#38bdf8', codexId: 'codex_an_mirror' },
  { kind: 'phantom_phone', name: '無源響鈴電話', roomFlavor: '拔線座機傳出沙啞倒數聲', baseReward: 240, accentHex: '#f59e0b', codexId: 'codex_an_phone' },
  { kind: 'bleeding_chart', name: '滲血病歷夾', roomFlavor: '泛黃病歷自行翻頁紀錄遊客姓名', baseReward: 260, accentHex: '#f87171', codexId: 'codex_an_chart' },
  { kind: 'cryo_coldspot', name: '極寒異象點', roomFlavor: '局部氣溫驟降至零下凝結白霜', baseReward: 230, accentHex: '#7dd3fc', codexId: 'codex_an_coldspot' },
  { kind: 'ghost_footsteps', name: '幽靈足跡鏈', roomFlavor: '地面憑空浮現潮濕赤腳印記', baseReward: 210, accentHex: '#34d399', codexId: 'codex_an_footsteps' },
  { kind: 'cursed_musicbox', name: '自轉八音盒', roomFlavor: '無人撥動卻奏起走調搖籃曲', baseReward: 280, accentHex: '#c084fc', codexId: 'codex_an_musicbox' },
  { kind: 'rogue_breaker', name: '幽靈跳閘箱', roomFlavor: '配電閘門規律開合閃爍電弧', baseReward: 250, accentHex: '#fbbf24', codexId: 'codex_an_breaker' },
  { kind: 'whisper_intercom', name: '低語對講機', roomFlavor: '靜音頻道迴盪不存在的樓層呼叫', baseReward: 270, accentHex: '#6ee7b7', codexId: 'codex_an_intercom' },
];

export const PHANTOM_CODEX: CodexEntryDef[] = [
  { id: 'codex_an_mirror', category: 'anomaly', title: '異象 01：哭泣古鏡', hint: '捕獲「哭泣古鏡」異常現象', lore: '據說每位凝視鏡面超過三秒的遊客，倒影都會比本人慢半拍眨眼。' },
  { id: 'codex_an_phone', category: 'anomaly', title: '異象 02：無源響鈴電話', hint: '捕獲「無源響鈴電話」異常現象', lore: '1984 年停用分機總在午夜 23:47 自動響起，接聽後只剩走廊回音。' },
  { id: 'codex_an_chart', category: 'anomaly', title: '異象 03：滲血病歷夾', hint: '捕獲「滲血病歷夾」異常現象', lore: '紙頁上的診斷欄位會隨場館口碑升高而寫下更驚人的預言。' },
  { id: 'codex_an_coldspot', category: 'anomaly', title: '異象 04：極寒異象點', hint: '捕獲「極寒異象點」異常現象', lore: '即使關閉冷氣系統，這塊兩公尺見方的空氣依然保持攝氏負二度。' },
  { id: 'codex_an_footsteps', category: 'anomaly', title: '異象 05：幽靈足跡鏈', hint: '捕獲「幽靈足跡鏈」異常現象', lore: '濕漉漉的腳印總在暗門前戛然而止，彷彿有人穿牆而過。' },
  { id: 'codex_an_musicbox', category: 'anomaly', title: '異象 06：自轉八音盒', hint: '捕獲「自轉八音盒」異常現象', lore: '發條早已鏽蝕斷裂，但每當客團屏住呼吸時便會自動響起旋律。' },
  { id: 'codex_an_breaker', category: 'anomaly', title: '異象 07：幽靈跳閘箱', hint: '捕獲「幽靈跳閘箱」異常現象', lore: '資深電工聲稱拉下總閘時能感覺到另一端有一隻冰冷的手在角力。' },
  { id: 'codex_an_intercom', category: 'anomaly', title: '異象 08：低語對講機', hint: '捕獲「低語對講機」異常現象', lore: '中控台最神秘的頻道，偶爾會搶先預告下一位嚇到尖叫的遊客位置。' },
  { id: 'codex_guest_streamer', category: 'guest', title: '客群 01：探靈直播主', hint: '累積 10 位以上直播粉絲或完成主播場次', lore: '手舉補光自拍環燈的流量製造機，驚嚇鏡頭越多打賞越瘋狂。' },
  { id: 'codex_guest_vip', category: 'guest', title: '客群 02：黑卡 VIP 貴賓', hint: '開立至少 1 張 VIP 會員卡', lore: '自帶同伴回訪的頂級客層，唯獨極致驚嚇才能令他們心甘情願續卡。' },
  { id: 'codex_guest_medium', category: 'guest', title: '客群 03：通靈偵探', hint: '累計接待超過 40 位遊客', lore: '高膽量探險者，唯有午夜異變與高難度機關能動搖他們的冷靜。' },
  { id: 'codex_guest_reporter', category: 'guest', title: '客群 04：暗訪記者', hint: '投放過任一檔次廣告或完成 5 場營運', lore: '隨身攜帶單眼相機與記者證，對安全與驚嚇細節都極為敏銳。' },
  { id: 'codex_guest_couple', category: 'guest', title: '客群 05：膽小情侶檔', hint: '單場觸發過手動驚嚇或戰術技能', lore: '尖叫分貝最高的客群，但也最需要妥善引導與控制節奏。' },
  { id: 'codex_guest_student', category: 'guest', title: '客群 06：試膽學生團', hint: '累計完成 3 場以上營運結算', lore: '結伴成群的校園試膽小隊，總愛嘴硬挑戰最黑的房間。' },
  { id: 'codex_mastery_director', category: 'mastery', title: '殿堂 01：戰術大導演', hint: '累計施放 5 次導演戰術技能', lore: '精準掌控跳電、濃霧與演員突襲時機，將每場驚魂化作交響樂。' },
  { id: 'codex_mastery_architect', category: 'mastery', title: '殿堂 02：九館空間建築師', hint: '同時解鎖全部九大空間折疊主題館', lore: '橫跨醫院、停屍間、古宅、實驗室、戲院、地鐵、郵輪、天文塔與遊樂園的終極傳奇。' },
];

/** Verified safe indoor anchor points for 3D anomaly orbs across all 9 venues (zero wall clipping) */
export const VENUE_ANOMALY_ANCHORS: Record<VenueThemeId, [number, number][]> = {
  hospital: [
    [-4.2, 6.2],
    [4.4, 3.8],
    [-2.4, -3.2],
    [3.8, -6.2],
    [6.4, -1.5],
  ],
  morgue: [
    [-3.6, -4.6],
    [3.8, -6.2],
    [0.0, -9.2],
  ],
  manor: [
    [-4.2, -3.8],
    [4.4, -5.6],
    [0.2, -9.8],
  ],
  lab: [
    [5.8, -4.2],
    [-4.6, -5.8],
    [0.8, -9.6],
  ],
  cinema: [
    [3.8, -3.8],
    [-3.4, -6.4],
    [4.2, -10.0],
  ],
  subway: [
    [1.6, -3.6],
    [-5.8, -8.8],
    [2.4, -10.4],
  ],
  cruise: [
    [2.6, -3.4],
    [-3.8, -6.8],
    [4.8, -9.4],
  ],
  observatory: [
    [3.0, -3.4],
    [-3.6, -6.6],
    [4.8, -9.4],
  ],
  amusement: [
    [-4.0, -2.6],
    [5.2, -8.2],
    [2.0, 5.8],
  ],
};

const VALID_SKILL_IDS: readonly DirectorSkillId[] = [
  'power_surge',
  'fog_overdrive',
  'actor_ambush_rally',
  'vip_concierge',
];

const VALID_NIGHT_MODS: readonly NightModifierId[] = NIGHT_MODIFIERS.map((m) => m.id);
const VALID_BLUEPRINTS: readonly DirectorBlueprintId[] = DIRECTOR_BLUEPRINTS.map((b) => b.id);
const VALID_ANOMALY_KINDS: readonly AnomalyKindId[] = ANOMALY_CATALOG.map((a) => a.kind);
const VALID_CODEX_IDS = new Set(PHANTOM_CODEX.map((c) => c.id));
const VALID_VENUES: readonly VenueThemeId[] = [
  'hospital',
  'morgue',
  'manor',
  'lab',
  'cinema',
  'subway',
  'cruise',
  'observatory',
  'amusement',
];

function finiteNonNeg(raw: unknown, fallback = 0): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(0, raw);
}

function finiteClamp(raw: unknown, fallback: number, min: number, max: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, raw));
}

export function createInitialV16_2State(): V16_2State {
  return {
    skillActiveTimers: {
      power_surge: 0,
      fog_overdrive: 0,
      actor_ambush_rally: 0,
      vip_concierge: 0,
    },
    skillCooldowns: {
      power_surge: 0,
      fog_overdrive: 0,
      actor_ambush_rally: 0,
      vip_concierge: 0,
    },
    activeAnomalies: [],
    anomalySpawnTimer: 12,
    anomaliesCaptured: 0,
    anomalyBonusCashEarned: 0,
    nightModifier: 'standard',
    activeBlueprint: null,
    codexUnlockedIds: [],
    totalSkillsCast: 0,
    selectedGuestId: null,
  };
}

export function normalizeV16_2State(raw: unknown): V16_2State {
  const base = createInitialV16_2State();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;

  const rawTimers = (obj.skillActiveTimers && typeof obj.skillActiveTimers === 'object')
    ? (obj.skillActiveTimers as Record<string, unknown>)
    : {};
  const rawCds = (obj.skillCooldowns && typeof obj.skillCooldowns === 'object')
    ? (obj.skillCooldowns as Record<string, unknown>)
    : {};

  for (const id of VALID_SKILL_IDS) {
    base.skillActiveTimers[id] = finiteClamp(rawTimers[id], 0, 0, 60);
    base.skillCooldowns[id] = finiteClamp(rawCds[id], 0, 0, 120);
  }

  if (Array.isArray(obj.activeAnomalies)) {
    const clean: PhantomAnomaly[] = [];
    for (const item of obj.activeAnomalies.slice(0, 3)) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const a = item as Record<string, unknown>;
      if (typeof a.id !== 'string' || !a.id) continue;
      if (!VALID_ANOMALY_KINDS.includes(a.kind as AnomalyKindId)) continue;
      const kind = a.kind as AnomalyKindId;
      const venueTheme = VALID_VENUES.includes(a.venueTheme as VenueThemeId)
        ? (a.venueTheme as VenueThemeId)
        : 'hospital';
      const maxSec = finiteClamp(a.maxSec, 45, 5, 120);
      const remainingSec = finiteClamp(a.remainingSec, maxSec, 0, maxSec);
      if (remainingSec <= 0) continue;
      clean.push({
        id: a.id,
        kind,
        venueTheme,
        x: finiteClamp(a.x, 0, -24, 24),
        z: finiteClamp(a.z, 0, -24, 28),
        remainingSec,
        maxSec,
        rewardCash: Math.round(finiteClamp(a.rewardCash, 220, 50, 50000)),
      });
    }
    base.activeAnomalies = clean;
  }

  base.anomalySpawnTimer = finiteClamp(obj.anomalySpawnTimer, 12, 0, 120);
  base.anomaliesCaptured = Math.round(finiteNonNeg(obj.anomaliesCaptured, 0));
  base.anomalyBonusCashEarned = Math.round(finiteNonNeg(obj.anomalyBonusCashEarned, 0));
  base.nightModifier = VALID_NIGHT_MODS.includes(obj.nightModifier as NightModifierId)
    ? (obj.nightModifier as NightModifierId)
    : 'standard';
  base.activeBlueprint = VALID_BLUEPRINTS.includes(obj.activeBlueprint as DirectorBlueprintId)
    ? (obj.activeBlueprint as DirectorBlueprintId)
    : null;

  if (Array.isArray(obj.codexUnlockedIds)) {
    const dedup = new Set<string>();
    for (const id of obj.codexUnlockedIds) {
      if (typeof id === 'string' && VALID_CODEX_IDS.has(id)) {
        dedup.add(id);
      }
    }
    base.codexUnlockedIds = Array.from(dedup);
  }

  base.totalSkillsCast = Math.round(finiteNonNeg(obj.totalSkillsCast, 0));
  base.selectedGuestId = typeof obj.selectedGuestId === 'string' && obj.selectedGuestId.length > 0
    ? obj.selectedGuestId
    : null;

  return base;
}

export function getNightModifierDef(id: NightModifierId | undefined): NightModifierDef {
  return NIGHT_MODIFIERS.find((m) => m.id === id) ?? NIGHT_MODIFIERS[0];
}

export function getDirectorSkillDef(id: DirectorSkillId): DirectorSkillDef {
  return DIRECTOR_SKILLS.find((s) => s.id === id) ?? DIRECTOR_SKILLS[0];
}

export function getAnomalyEntry(kind: AnomalyKindId): AnomalyCatalogEntry {
  return ANOMALY_CATALOG.find((a) => a.kind === kind) ?? ANOMALY_CATALOG[0];
}

/** Deterministic pseudo-random step using state.rngSeed */
function nextRand(seed: number): { value: number; nextSeed: number } {
  const nextSeed = (Math.imul(seed | 0, 1664525) + 1013904223) >>> 0;
  return { value: nextSeed / 4294967296, nextSeed };
}

/** Evaluate passive Phantom Codex entries from current game state */
export function evaluateV16_2Codex(state: GameState): V16_2State {
  const v162 = state.v16_2 ?? createInitialV16_2State();
  const unlocked = new Set(v162.codexUnlockedIds);
  let changed = false;
  const grant = (id: string) => {
    if (!unlocked.has(id) && VALID_CODEX_IDS.has(id)) {
      unlocked.add(id);
      changed = true;
    }
  };

  if ((state.followers ?? 0) >= 10 || (state.streamRevenue ?? 0) > 0) grant('codex_guest_streamer');
  if ((state.vipMembers?.length ?? 0) >= 1) grant('codex_guest_vip');
  if ((state.totalGuestsServed ?? 0) >= 40) grant('codex_guest_medium');
  if ((state.ads?.spentTotal ?? 0) > 0 || (state.sessionCount ?? 0) >= 5) grant('codex_guest_reporter');
  if ((v162.totalSkillsCast ?? 0) >= 1 || (state.consoleState?.comboCount ?? 0) >= 2) grant('codex_guest_couple');
  if ((state.sessionCount ?? 0) >= 3) grant('codex_guest_student');
  if ((v162.totalSkillsCast ?? 0) >= 5) grant('codex_mastery_director');
  if ((state.unlockedVenues?.length ?? 0) >= 9) grant('codex_mastery_architect');

  if (!changed) return v162;
  return {
    ...v162,
    codexUnlockedIds: Array.from(unlocked),
  };
}

/** Compute permanent revenue multiplier from Phantom Codex discovery (+1% per entry, max +16%) */
export function computeCodexRevenueBonus(v162: V16_2State | undefined): number {
  const count = Math.min(PHANTOM_CODEX.length, v162?.codexUnlockedIds?.length ?? 0);
  return 1 + count * 0.01;
}

/** Trigger one of the 4 Director Tactical Skills */
export function triggerDirectorSkill(state: GameState, skillId: DirectorSkillId): GameState {
  const v162 = state.v16_2 ?? createInitialV16_2State();
  const def = getDirectorSkillDef(skillId);
  if ((v162.skillCooldowns[skillId] ?? 0) > 0) return state;

  const activeVenue = state.activeVenue ?? 'hospital';
  const nextTimers = { ...v162.skillActiveTimers, [skillId]: def.durationSec };
  const nextCooldowns = { ...v162.skillCooldowns, [skillId]: def.cooldownSec };
  const nextV162: V16_2State = {
    ...v162,
    skillActiveTimers: nextTimers,
    skillCooldowns: nextCooldowns,
    totalSkillsCast: (v162.totalSkillsCast ?? 0) + 1,
  };

  let nextGuests = state.guests;
  let nextExpansionRuns = state.expansionRuns;
  let nextConsole = { ...state.consoleState };
  let actionNote = `導演技能啟動：${def.name}`;

  const boostGuests = (list: GameState['guests']) =>
    list.map((g) => {
      if (g.exited) return g;
      if (skillId === 'power_surge') {
        return {
          ...g,
          scareCount: (g.scareCount ?? 0) + 1,
          satisfactionContrib: Math.min(100, (g.satisfactionContrib ?? 50) + 5),
          action: g.action === 'walking' ? ('scared' as const) : g.action,
          actionTimer: Math.max(g.actionTimer, 1.4),
        };
      }
      if (skillId === 'fog_overdrive') {
        return {
          ...g,
          scareCount: (g.scareCount ?? 0) + 1,
          satisfactionContrib: Math.min(100, (g.satisfactionContrib ?? 50) + 4),
          action: g.action === 'fleeing' ? ('walking' as const) : g.action,
        };
      }
      if (skillId === 'actor_ambush_rally') {
        return {
          ...g,
          scareCount: (g.scareCount ?? 0) + 2,
          satisfactionContrib: Math.min(100, (g.satisfactionContrib ?? 50) + 6),
          action: 'scared' as const,
          actionTimer: Math.max(g.actionTimer, 1.8),
        };
      }
      // vip_concierge
      return {
        ...g,
        satisfactionContrib: Math.min(100, (g.satisfactionContrib ?? 50) + 8),
        stuckSeconds: 0,
        action: g.action === 'stuck' || g.action === 'wrong_turn' ? ('walking' as const) : g.action,
      };
    });

  if (activeVenue === 'hospital') {
    nextGuests = boostGuests(state.guests ?? []);
  } else {
    const run = state.expansionRuns?.[activeVenue];
    if (run) {
      nextExpansionRuns = {
        ...state.expansionRuns,
        [activeVenue]: {
          ...run,
          guests: boostGuests(run.guests ?? []),
        },
      };
    }
  }

  if (skillId === 'power_surge') {
    nextConsole = {
      ...nextConsole,
      comboCount: (nextConsole.comboCount ?? 0) + 2,
      comboTimer: Math.max(nextConsole.comboTimer ?? 0, 10),
      lastActionNote: '全館跳電驚魂啟動 · 全場驚嚇 +18 / 連擊 +2',
    };
  } else if (skillId === 'fog_overdrive') {
    actionNote = '超濃乾冰迷霧釋放 · 12 秒全館氛圍與直播亮點大幅提升';
    nextConsole.lastActionNote = actionNote;
  } else if (skillId === 'actor_ambush_rally') {
    nextConsole = {
      ...nextConsole,
      comboCount: (nextConsole.comboCount ?? 0) + 1,
      comboTimer: Math.max(nextConsole.comboTimer ?? 0, 10),
      lastActionNote: '全場演員總動員 · 零增壓同步突襲 (+22 驚嚇)',
    };
  } else {
    nextConsole.lastActionNote = '尊榮禮賓引導啟動 · 全場疏導迷航並回復耐心與滿意度';
  }

  const updated: GameState = {
    ...state,
    guests: nextGuests,
    expansionRuns: nextExpansionRuns,
    consoleState: nextConsole,
    v16_2: nextV162,
  };

  const withShowtime: GameState = {
    ...updated,
    v16_2: evaluateV16_2Codex(updated),
    v16_4: state.v16_4 ? { ...state.v16_4 } : state.v16_4,
  };
  registerShowtimeAction(withShowtime, 1);
  withShowtime.v16_5 = state.v16_5 ? { ...state.v16_5 } : state.v16_5;
  if (state.v16_6) {
    withShowtime.v16_6 = normalizeV16_6State(state.v16_6);
    if (withShowtime.v16_6.activeRiftBoss) {
      strikeRiftBoss(withShowtime, skillId);
    }
  }
  addHarmonyCharge(withShowtime, 12);
  return withShowtime;
}

/** Tick v16.2 timers and spawn/expire Phantom Anomalies during simulation */
export function tickV16_2Systems(state: GameState, dt: number): GameState {
  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 1.5) : 0;
  if (safeDt <= 0) return state;

  const v162 = state.v16_2 ?? createInitialV16_2State();
  const nextTimers = { ...v162.skillActiveTimers };
  const nextCooldowns = { ...v162.skillCooldowns };
  let changed = false;

  for (const id of VALID_SKILL_IDS) {
    if (nextTimers[id] > 0) {
      nextTimers[id] = Math.max(0, nextTimers[id] - safeDt);
      changed = true;
    }
    if (nextCooldowns[id] > 0) {
      nextCooldowns[id] = Math.max(0, nextCooldowns[id] - safeDt);
      changed = true;
    }
  }

  // Advance active anomalies
  let nextAnomalies = v162.activeAnomalies;
  let nextDurability = state.venueDurability;
  if (nextAnomalies.length > 0) {
    const survived: PhantomAnomaly[] = [];
    for (const an of nextAnomalies) {
      const rem = an.remainingSec - safeDt;
      if (rem > 0) {
        survived.push({ ...an, remainingSec: rem });
      } else {
        // Gentle durability wear if ignored
        const curDur = nextDurability?.[an.venueTheme] ?? 100;
        nextDurability = {
          ...nextDurability,
          [an.venueTheme]: Math.max(20, curDur - 1.5),
        };
      }
    }
    nextAnomalies = survived;
    changed = true;
  }

  // Spawn new anomaly in active venue when running (max 2 active globally so never chaotic)
  const activeVenue = state.activeVenue ?? 'hospital';
  const venueRunning =
    activeVenue === 'hospital'
      ? state.venueStatus === 'running'
      : (state.expansionRuns?.[activeVenue]?.status ?? 'running') === 'running';

  const nightMod = getNightModifierDef(v162.nightModifier);
  let spawnTimer = v162.anomalySpawnTimer - safeDt * nightMod.anomalySpawnMult;
  let rngSeed = state.rngSeed ?? 20261129;

  if (venueRunning && nextAnomalies.length < 2 && spawnTimer <= 0) {
    const r1 = nextRand(rngSeed);
    rngSeed = r1.nextSeed;
    const r2 = nextRand(rngSeed);
    rngSeed = r2.nextSeed;

    const entry = ANOMALY_CATALOG[Math.floor(r1.value * ANOMALY_CATALOG.length) % ANOMALY_CATALOG.length];
    const anchors = VENUE_ANOMALY_ANCHORS[activeVenue] ?? VENUE_ANOMALY_ANCHORS.hospital;
    const anchor = anchors[Math.floor(r2.value * anchors.length) % anchors.length];

    // Avoid duplicating exact anchor
    const occupied = nextAnomalies.some(
      (a) => a.venueTheme === activeVenue && Math.hypot(a.x - anchor[0], a.z - anchor[1]) < 1.2,
    );
    if (!occupied) {
      const starBoost = 1 + Math.min(1.5, (state.reputation ?? 50) / 100);
      const rewardCash = Math.round(entry.baseReward * starBoost);
      const newAnomaly: PhantomAnomaly = {
        id: `an_${activeVenue}_${rngSeed.toString(36)}`,
        kind: entry.kind,
        venueTheme: activeVenue,
        x: anchor[0],
        z: anchor[1],
        remainingSec: 45,
        maxSec: 45,
        rewardCash,
      };
      nextAnomalies = [...nextAnomalies, newAnomaly];
      spawnTimer = 24;
      changed = true;
    } else {
      spawnTimer = 8;
      changed = true;
    }
  } else if (venueRunning) {
    changed = true;
  }

  if (!changed) return state;

  return {
    ...state,
    rngSeed,
    venueDurability: nextDurability,
    v16_2: {
      ...v162,
      skillActiveTimers: nextTimers,
      skillCooldowns: nextCooldowns,
      activeAnomalies: nextAnomalies,
      anomalySpawnTimer: Math.max(0, spawnTimer),
    },
  };
}

/** Capture an active 3D Phantom Anomaly for instant cash, reputation, combo & Codex entry */
export function capturePhantomAnomaly(state: GameState, anomalyId: string): GameState {
  const v162 = state.v16_2 ?? createInitialV16_2State();
  const target = v162.activeAnomalies.find((a) => a.id === anomalyId);
  if (!target) return state;

  const entry = getAnomalyEntry(target.kind);
  const remaining = v162.activeAnomalies.filter((a) => a.id !== anomalyId);
  const codexSet = new Set(v162.codexUnlockedIds);
  const newlyDiscovered = !codexSet.has(entry.codexId);
  codexSet.add(entry.codexId);

  const reward = target.rewardCash + (newlyDiscovered ? 150 : 0);

  const nextState: GameState = {
    ...state,
    cash: state.cash + reward,
    totalEarned: state.totalEarned + reward,
    reputation: Math.min(100, state.reputation + 1),
    consoleState: {
      ...state.consoleState,
      comboCount: (state.consoleState?.comboCount ?? 0) + 1,
      comboTimer: Math.max(state.consoleState?.comboTimer ?? 0, 10),
      lastActionNote: `捕獲靈異異常「${entry.name}」+$${reward}${newlyDiscovered ? ' · 圖鑑新解鎖！' : ''}`,
    },
    v16_2: {
      ...v162,
      activeAnomalies: remaining,
      anomaliesCaptured: (v162.anomaliesCaptured ?? 0) + 1,
      anomalyBonusCashEarned: (v162.anomalyBonusCashEarned ?? 0) + reward,
      codexUnlockedIds: Array.from(codexSet),
    },
  };

  const withV164: GameState = {
    ...nextState,
    v16_2: evaluateV16_2Codex(nextState),
    v16_4: state.v16_4 ? { ...state.v16_4 } : state.v16_4,
  };
  addEctoplasmShards(withV164, 3);
  registerShowtimeAction(withV164, 2);
  withV164.v16_5 = state.v16_5 ? { ...state.v16_5 } : state.v16_5;
  addHarmonyCharge(withV164, 16);
  return withV164;
}

/** Set active Horror Night Modifier */
export function setNightModifier(state: GameState, modId: NightModifierId): GameState {
  const valid = VALID_NIGHT_MODS.includes(modId) ? modId : 'standard';
  const def = getNightModifierDef(valid);
  const v162 = state.v16_2 ?? createInitialV16_2State();
  return {
    ...state,
    consoleState: {
      ...state.consoleState,
      lastActionNote: `已切換夜間主題：${def.name}（${def.tagline}）`,
    },
    v16_2: {
      ...v162,
      nightModifier: valid,
    },
  };
}

/** Apply one of the 4 Director Haunt Blueprints in a single click */
export function applyDirectorBlueprint(state: GameState, blueprintId: DirectorBlueprintId): GameState {
  const bp = DIRECTOR_BLUEPRINTS.find((b) => b.id === blueprintId);
  if (!bp) return state;
  const v162 = state.v16_2 ?? createInitialV16_2State();
  return {
    ...state,
    scareScript: bp.scareScript,
    v3: {
      ...state.v3,
      scentProfile: bp.scentProfile,
      dynamicPricingMode: bp.dynamicPricing,
    },
    consoleState: {
      ...state.consoleState,
      lastActionNote: `已套用預設方案「${bp.name}」· 劇本/香氛/票價/主題夜同步完成`,
    },
    v16_2: {
      ...v162,
      nightModifier: bp.nightModifier,
      activeBlueprint: bp.id,
    },
  };
}

/** Select or deselect a guest for the 3D Guest Inspector */
export function selectInspectorGuest(state: GameState, guestId: string | null): GameState {
  const v162 = state.v16_2 ?? createInitialV16_2State();
  return {
    ...state,
    v16_2: {
      ...v162,
      selectedGuestId: guestId,
    },
  };
}

/** Targeted scare or calm action from the 3D Guest Inspector */
export function interactWithInspectedGuest(
  state: GameState,
  guestId: string,
  action: 'scare' | 'calm',
): GameState {
  const activeVenue = state.activeVenue ?? 'hospital';
  let foundName = '';

  const mutateList = (list: GameState['guests']) =>
    list.map((g) => {
      if (g.id !== guestId || g.exited) return g;
      foundName = g.name;
      if (action === 'scare') {
        return {
          ...g,
          scareCount: (g.scareCount ?? 0) + 1,
          satisfactionContrib: Math.min(100, (g.satisfactionContrib ?? 50) + 6),
          action: 'scared' as const,
          actionTimer: 1.8,
        };
      }
      return {
        ...g,
        satisfactionContrib: Math.min(100, (g.satisfactionContrib ?? 50) + 8),
        stuckSeconds: 0,
        action: g.action === 'stuck' || g.action === 'wrong_turn' ? ('walking' as const) : g.action,
      };
    });

  let nextGuests = state.guests;
  let nextRuns = state.expansionRuns;
  if (activeVenue === 'hospital') {
    nextGuests = mutateList(state.guests ?? []);
  } else {
    const run = state.expansionRuns?.[activeVenue];
    if (run) {
      nextRuns = {
        ...state.expansionRuns,
        [activeVenue]: { ...run, guests: mutateList(run.guests ?? []) },
      };
    }
  }

  if (!foundName) return state;

  return {
    ...state,
    guests: nextGuests,
    expansionRuns: nextRuns,
    consoleState: {
      ...state.consoleState,
      comboCount: action === 'scare' ? (state.consoleState?.comboCount ?? 0) + 1 : (state.consoleState?.comboCount ?? 0),
      comboTimer: action === 'scare' ? Math.max(state.consoleState?.comboTimer ?? 0, 9) : (state.consoleState?.comboTimer ?? 0),
      lastActionNote:
        action === 'scare'
          ? `針對 ${foundName} 觸發精準驚嚇 (+20 恐懼 / 連擊 +1)`
          : `對講安撫 ${foundName} (+18 耐心 / +6 滿意度)`,
    },
  };
}

/** Apply v16.2 Night Modifier, Active Skills & Phantom Codex bonuses during session settlement */
export function applyV16_2SettlementEffects(
  state: GameState,
  report: SessionReport,
): { state: GameState; report: SessionReport } {
  const v162 = evaluateV16_2Codex(state);
  const mod = getNightModifierDef(v162.nightModifier);
  const codexMult = computeCodexRevenueBonus(v162);

  let skillRevMult = 1.0;
  let skillSatBonus = 0;
  if ((v162.skillActiveTimers.power_surge ?? 0) > 0) skillRevMult += 0.15;
  if ((v162.skillActiveTimers.fog_overdrive ?? 0) > 0) skillSatBonus += 4;
  if ((v162.skillActiveTimers.vip_concierge ?? 0) > 0) skillSatBonus += 6;

  const totalMult = mod.revenueMult * codexMult * skillRevMult;
  const extraCash = Math.max(0, Math.round(report.ticketRevenue * (totalMult - 1)));
  const extraRep = mod.reputationBonus;

  const nextReport: SessionReport = {
    ...report,
    ticketRevenue: report.ticketRevenue + extraCash,
    netProfit: report.netProfit + extraCash,
    satisfaction: Math.min(100, Math.round(report.satisfaction + skillSatBonus + (mod.atmosphereBonus >= 12 ? 2 : 0))),
  };

  return {
    state: {
      ...state,
      cash: Math.max(0, state.cash + extraCash),
      totalEarned: Math.max(0, state.totalEarned + extraCash),
      reputation: Math.min(100, Math.max(0, state.reputation + extraRep)),
      v16_2: v162,
    },
    report: nextReport,
  };
}
