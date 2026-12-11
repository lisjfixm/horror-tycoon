import type { GameState, SessionReport, VenueThemeId } from './types';

// === v16.4 Grand Phantom Cathedral & Director's Opus Core Systems ===

export type RelicRarity = 'ethereal' | 'arcane' | 'forbidden' | 'celestial';

export interface CursedRelicDef {
  id: string;
  name: string;
  rarity: RelicRarity;
  colorHex: string;
  resonanceVenue: VenueThemeId;
  costShards: number;
  costCash: number;
  revenueBonusPct: number;
  satisfactionBonus: number;
  powerSavePct: number;
  durabilityShieldPct: number;
  description: string;
}

export interface NightCrisisOption {
  id: string;
  label: string;
  hint: string;
  cashDelta: number;
  repDelta: number;
  shardsDelta: number;
  durabilityDelta: number;
  comboDelta: number;
  scarePulse: number;
  isSafeDefault?: boolean;
}

export interface NightCrisisDef {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  options: NightCrisisOption[];
}

export interface ActiveNightCrisis {
  crisisId: string;
  remainingSec: number;
  triggeredAtSession: number;
}

export interface VenueMasteryRecord {
  xp: number;
  level: number; // 0..5
}

export interface V16_4State {
  // Ectoplasm Shards currency
  ectoplasmShards: number;
  totalShardsEarned: number;

  // Director Showtime Chain
  showtimeChain: number;
  showtimeTimer: number;
  bestShowtimeChain: number;
  totalShowtimeBursts: number;

  // Cursed Relic Atelier
  forgedRelicIds: string[];
  venueRelicSockets: Partial<Record<VenueThemeId, string>>;

  // Night Crisis Tactical Deck
  activeCrisis: ActiveNightCrisis | null;
  crisisCooldownSec: number;
  crisesResolved: number;

  // 9-Venue Mastery Hall
  venueMastery: Record<VenueThemeId, VenueMasteryRecord>;
}

export const ALL_VENUE_IDS_V16_4: VenueThemeId[] = [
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

export const VENUE_MASTERY_THRESHOLDS = [0, 120, 300, 600, 1050, 1700] as const;

export const SHOWTIME_TIERS = [
  { tier: 0, minChain: 0, label: '序幕待命', revMult: 1.0, scareMult: 1.0, colorHex: '#8ba59b' },
  { tier: 1, minChain: 2, label: '驚魂升溫', revMult: 1.15, scareMult: 1.12, colorHex: '#34d399' },
  { tier: 2, minChain: 4, label: '尖叫高潮', revMult: 1.35, scareMult: 1.25, colorHex: '#38bdf8' },
  { tier: 3, minChain: 7, label: '煉獄共振', revMult: 1.6, scareMult: 1.4, colorHex: '#f59e0b' },
  { tier: 4, minChain: 10, label: '傳奇演出', revMult: 2.0, scareMult: 1.6, colorHex: '#c084fc' },
] as const;

export const CURSED_RELIC_CATALOG: CursedRelicDef[] = [
  {
    id: 'rel_hospital_scalpel',
    name: '銀柄無影手術刀',
    rarity: 'ethereal',
    colorHex: '#34d399',
    resonanceVenue: 'hospital',
    costShards: 6,
    costCash: 600,
    revenueBonusPct: 8,
    satisfactionBonus: 2,
    powerSavePct: 3,
    durabilityShieldPct: 6,
    description: '廢棄醫院專屬共鳴聖物：強化主走廊冷光壓迫感並穩定老舊電路。',
  },
  {
    id: 'rel_morgue_frostcore',
    name: '零度凍庫結晶核',
    rarity: 'ethereal',
    colorHex: '#38bdf8',
    resonanceVenue: 'morgue',
    costShards: 8,
    costCash: 900,
    revenueBonusPct: 9,
    satisfactionBonus: 2,
    powerSavePct: 5,
    durabilityShieldPct: 8,
    description: '停屍間翼專屬共鳴聖物：鎖定低溫霧氣循環並大幅減緩冷凍機磨損。',
  },
  {
    id: 'rel_manor_pendulum',
    name: '維多利亞子夜鐘擺',
    rarity: 'arcane',
    colorHex: '#fbbf24',
    resonanceVenue: 'manor',
    costShards: 10,
    costCash: 1300,
    revenueBonusPct: 12,
    satisfactionBonus: 3,
    powerSavePct: 4,
    durabilityShieldPct: 6,
    description: '古宅深院專屬共鳴聖物：每次鐘響皆放大吊燈陰影與貴族沉浸感。',
  },
  {
    id: 'rel_lab_tesla_coil',
    name: '零點電弧穩壓芯',
    rarity: 'arcane',
    colorHex: '#22d3ee',
    resonanceVenue: 'lab',
    costShards: 11,
    costCash: 1500,
    revenueBonusPct: 10,
    satisfactionBonus: 2,
    powerSavePct: 12,
    durabilityShieldPct: 10,
    description: '地下實驗室專屬共鳴聖物：顯著壓低全館電力負載並提升生化艙穩定度。',
  },
  {
    id: 'rel_cinema_reel',
    name: '無盡 35mm 幽靈膠捲',
    rarity: 'arcane',
    colorHex: '#f59e0b',
    resonanceVenue: 'cinema',
    costShards: 12,
    costCash: 1800,
    revenueBonusPct: 13,
    satisfactionBonus: 3,
    powerSavePct: 4,
    durabilityShieldPct: 7,
    description: '荒廢老戲院專屬共鳴聖物：自動剪輯高光驚嚇鏡頭拉升觀眾好評。',
  },
  {
    id: 'rel_subway_token',
    name: '末班車幽綠代幣',
    rarity: 'forbidden',
    colorHex: '#10b981',
    resonanceVenue: 'subway',
    costShards: 14,
    costCash: 2200,
    revenueBonusPct: 14,
    satisfactionBonus: 3,
    powerSavePct: 6,
    durabilityShieldPct: 9,
    description: '廢棄地鐵站專屬共鳴聖物：提升隧道回音深度並穩定月台訊號燈。',
  },
  {
    id: 'rel_cruise_compass',
    name: '深海沉船黃銅羅盤',
    rarity: 'forbidden',
    colorHex: '#60a5fa',
    resonanceVenue: 'cruise',
    costShards: 16,
    costCash: 2800,
    revenueBonusPct: 15,
    satisfactionBonus: 4,
    powerSavePct: 6,
    durabilityShieldPct: 11,
    description: '沉沒深海郵輪專屬共鳴聖物：引導遊客精準穿越船艙並強化聲納共鳴。',
  },
  {
    id: 'rel_obs_astrolabe',
    name: '虛空星蝕渾天儀',
    rarity: 'forbidden',
    colorHex: '#a78bfa',
    resonanceVenue: 'observatory',
    costShards: 18,
    costCash: 3400,
    revenueBonusPct: 16,
    satisfactionBonus: 4,
    powerSavePct: 8,
    durabilityShieldPct: 10,
    description: '廢棄天文觀測塔專屬共鳴聖物：放大穹頂星塵異象與高端客票價溢價。',
  },
  {
    id: 'rel_amuse_mask',
    name: '緋紅嘉年華雙面具',
    rarity: 'celestial',
    colorHex: '#fb7185',
    resonanceVenue: 'amusement',
    costShards: 20,
    costCash: 4200,
    revenueBonusPct: 18,
    satisfactionBonus: 5,
    powerSavePct: 6,
    durabilityShieldPct: 12,
    description: '廢棄遊樂園專屬共鳴聖物：木馬彩燈全開時創造雙倍尖叫記憶點。',
  },
  {
    id: 'rel_director_baton',
    name: '總導演曜黑指揮棒',
    rarity: 'celestial',
    colorHex: '#c084fc',
    resonanceVenue: 'hospital',
    costShards: 22,
    costCash: 4800,
    revenueBonusPct: 17,
    satisfactionBonus: 4,
    powerSavePct: 8,
    durabilityShieldPct: 12,
    description: '傳奇指揮聖物：鑲嵌任何分館皆大幅拉升票價收益與全館節奏感。',
  },
  {
    id: 'rel_aegis_lantern',
    name: '翡翠鎮魂提燈',
    rarity: 'arcane',
    colorHex: '#6ee7b7',
    resonanceVenue: 'manor',
    costShards: 10,
    costCash: 1400,
    revenueBonusPct: 9,
    satisfactionBonus: 4,
    powerSavePct: 7,
    durabilityShieldPct: 15,
    description: '高防護聖物：大幅減緩場館耐久耗損並安撫過激遊客情緒。',
  },
  {
    id: 'rel_cathedral_crown',
    name: '大聖堂永恆光冠',
    rarity: 'celestial',
    colorHex: '#facc15',
    resonanceVenue: 'observatory',
    costShards: 26,
    costCash: 6000,
    revenueBonusPct: 22,
    satisfactionBonus: 5,
    powerSavePct: 10,
    durabilityShieldPct: 15,
    description: '創世終極聖物：匯聚九館靈質共鳴，締造最高階票房與殿堂聲譽。',
  },
];

export const NIGHT_CRISIS_CATALOG: NightCrisisDef[] = [
  {
    id: 'cri_ghost_hunters',
    title: '知名靈探團突襲實測',
    subtitle: '午夜突發事件 · 輿論與票房抉擇',
    description: '一支百萬訂閱靈探頻道帶著熱像儀突然闖入大廳直播，正準備拆穿場館機關。',
    accentHex: '#c084fc',
    options: [
      {
        id: 'opt_overdrive',
        label: '全力加碼真假難辨演出',
        hint: '高回報：現金 +$720 · 口碑 +3 · 靈質 +3 · 連擊 +2（耐久 -4%）',
        cashDelta: 720,
        repDelta: 3,
        shardsDelta: 3,
        durabilityDelta: -4,
        comboDelta: 2,
        scarePulse: 14,
      },
      {
        id: 'opt_vip_guide',
        label: '禮賓接待並簽訂聯名授權',
        hint: '穩健：現金 +$420 · 口碑 +2 · 靈質 +2',
        cashDelta: 420,
        repDelta: 2,
        shardsDelta: 2,
        durabilityDelta: 0,
        comboDelta: 1,
        scarePulse: 5,
        isSafeDefault: true,
      },
      {
        id: 'opt_blackout_prank',
        label: '突襲斷電製造封神剪輯',
        hint: '爆發：現金 +$560 · 靈質 +4 · 連擊 +3（口碑 -1）',
        cashDelta: 560,
        repDelta: -1,
        shardsDelta: 4,
        durabilityDelta: -2,
        comboDelta: 3,
        scarePulse: 18,
      },
    ],
  },
  {
    id: 'cri_grid_spike',
    title: '區域市電電壓驟降',
    subtitle: '午夜突發事件 · 電力與安全調度',
    description: '周邊街區變壓器異響，主配電盤讀數劇烈波動，若不介入將導致機關停擺。',
    accentHex: '#f59e0b',
    options: [
      {
        id: 'opt_emergency_gen',
        label: '緊急切換備用電池組 (-$240)',
        hint: '穩健：現金 -$240 · 口碑 +3 · 耐久 +5% · 靈質 +2',
        cashDelta: -240,
        repDelta: 3,
        shardsDelta: 2,
        durabilityDelta: 5,
        comboDelta: 1,
        scarePulse: 4,
        isSafeDefault: true,
      },
      {
        id: 'opt_turn_into_show',
        label: '順勢改編為「真實斷電夜」',
        hint: '創意：現金 +$480 · 連擊 +2 · 靈質 +3（耐久 -5%）',
        cashDelta: 480,
        repDelta: 1,
        shardsDelta: 3,
        durabilityDelta: -5,
        comboDelta: 2,
        scarePulse: 16,
      },
    ],
  },
  {
    id: 'cri_viral_collab',
    title: '超人氣夜生活媒體現場採訪',
    subtitle: '午夜突發事件 · 品牌聲勢機會',
    description: '城市夜生活週刊編輯臨時造訪，希望拍攝一段 30 秒的高能驚嚇短片。',
    accentHex: '#34d399',
    options: [
      {
        id: 'opt_director_tour',
        label: '開放導演秘徑獨家拍攝',
        hint: '雙贏：現金 +$580 · 口碑 +4 · 靈質 +2',
        cashDelta: 580,
        repDelta: 4,
        shardsDelta: 2,
        durabilityDelta: -1,
        comboDelta: 1,
        scarePulse: 8,
        isSafeDefault: true,
      },
      {
        id: 'opt_sponsored_ticket',
        label: '順勢開賣限量聯名快閃票',
        hint: '變現：現金 +$920 · 靈質 +1（口碑 +1）',
        cashDelta: 920,
        repDelta: 1,
        shardsDelta: 1,
        durabilityDelta: -2,
        comboDelta: 1,
        scarePulse: 6,
      },
    ],
  },
  {
    id: 'cri_antique_whisper',
    title: '館藏古董道具自發低語',
    subtitle: '午夜突發事件 · 異常靈質潮汐',
    description: '未插電的老式錄音機自行轉動，現場空氣驟降 4°C，濃郁靈質正在匯聚。',
    accentHex: '#38bdf8',
    options: [
      {
        id: 'opt_harvest_shards',
        label: '啟動捕獲陣列萃取靈質',
        hint: '收集：靈質 +6 · 現金 +$320 · 連擊 +2',
        cashDelta: 320,
        repDelta: 1,
        shardsDelta: 6,
        durabilityDelta: -2,
        comboDelta: 2,
        scarePulse: 12,
        isSafeDefault: true,
      },
      {
        id: 'opt_amplify_sound',
        label: '接入全館廣播放大低語',
        hint: '驚嚇：現金 +$640 · 靈質 +4 · 連擊 +3（耐久 -4%）',
        cashDelta: 640,
        repDelta: 2,
        shardsDelta: 4,
        durabilityDelta: -4,
        comboDelta: 3,
        scarePulse: 20,
      },
    ],
  },
  {
    id: 'cri_vip_delegation',
    title: '財團私人包場試探團',
    subtitle: '午夜突發事件 · 高端商務合作',
    description: '三位匿名娛樂投資人混入今晚團次，正在暗中評估本館的沉浸演出品質。',
    accentHex: '#fbbf24',
    options: [
      {
        id: 'opt_flawless_pacing',
        label: '精準調度演員打造零失誤體驗',
        hint: '穩健：現金 +$660 · 口碑 +4 · 靈質 +2',
        cashDelta: 660,
        repDelta: 4,
        shardsDelta: 2,
        durabilityDelta: 0,
        comboDelta: 2,
        scarePulse: 10,
        isSafeDefault: true,
      },
      {
        id: 'opt_extreme_thrill',
        label: '啟動最高階驚嚇劇本震撼投資人',
        hint: '豪賭：現金 +$1,100 · 連擊 +3 · 靈質 +3（耐久 -5%）',
        cashDelta: 1100,
        repDelta: 2,
        shardsDelta: 3,
        durabilityDelta: -5,
        comboDelta: 3,
        scarePulse: 18,
      },
    ],
  },
  {
    id: 'cri_fog_overflow',
    title: '乾冰機氣閥過壓外洩',
    subtitle: '午夜突發事件 · 設備維護應變',
    description: '低溫白霧迅速漫過主走廊踝部，氣氛詭譎逼真，但地面略顯濕滑。',
    accentHex: '#22d3ee',
    options: [
      {
        id: 'opt_vent_safe',
        label: '即時洩壓並鋪設防滑引導燈',
        hint: '安全：現金 -$150 · 耐久 +6% · 口碑 +3 · 靈質 +2',
        cashDelta: -150,
        repDelta: 3,
        shardsDelta: 2,
        durabilityDelta: 6,
        comboDelta: 1,
        scarePulse: 4,
        isSafeDefault: true,
      },
      {
        id: 'opt_ride_the_mist',
        label: '配合雷射燈打造「幽冥迷海」',
        hint: '高潮：現金 +$540 · 靈質 +3 · 連擊 +2（耐久 -3%）',
        cashDelta: 540,
        repDelta: 2,
        shardsDelta: 3,
        durabilityDelta: -3,
        comboDelta: 2,
        scarePulse: 14,
      },
    ],
  },
  {
    id: 'cri_rival_scout',
    title: '競爭對手商業間諜現身',
    subtitle: '午夜突發事件 · 情報防禦',
    description: '保安在監視器中發現鄰城鬼屋集團的設計師正在暗中記筆記。',
    accentHex: '#fb7185',
    options: [
      {
        id: 'opt_scare_them_out',
        label: '全員鎖定這位「貴賓」獻上震撼教育',
        hint: '爽快：現金 +$450 · 口碑 +3 · 連擊 +3 · 靈質 +3',
        cashDelta: 450,
        repDelta: 3,
        shardsDelta: 3,
        durabilityDelta: -1,
        comboDelta: 3,
        scarePulse: 18,
        isSafeDefault: true,
      },
      {
        id: 'opt_sell_merch',
        label: '大方邀請並兜售限量紀念品套組',
        hint: '商道：現金 +$760 · 口碑 +2 · 靈質 +1',
        cashDelta: 760,
        repDelta: 2,
        shardsDelta: 1,
        durabilityDelta: 0,
        comboDelta: 1,
        scarePulse: 5,
      },
    ],
  },
  {
    id: 'cri_midnight_eclipse',
    title: '血月微蝕天象降臨',
    subtitle: '午夜突發事件 · 天時異變',
    description: '窗外月色泛紅，場內所有金屬機關表面凝結微光，靈異感應值飆升。',
    accentHex: '#a855f7',
    options: [
      {
        id: 'opt_ritual_channel',
        label: '開啟屋頂天窗引流靈質結晶',
        hint: '豐收：靈質 +7 · 口碑 +2 · 現金 +$380',
        cashDelta: 380,
        repDelta: 2,
        shardsDelta: 7,
        durabilityDelta: -1,
        comboDelta: 2,
        scarePulse: 12,
        isSafeDefault: true,
      },
      {
        id: 'opt_blood_moon_ticket',
        label: '即時加開「血月限定場」溢價售票',
        hint: '高收：現金 +$880 · 靈質 +3 · 連擊 +2',
        cashDelta: 880,
        repDelta: 1,
        shardsDelta: 3,
        durabilityDelta: -2,
        comboDelta: 2,
        scarePulse: 14,
      },
    ],
  },
  {
    id: 'cri_actor_encore',
    title: '王牌演員即興加戲請求',
    subtitle: '午夜突發事件 · 團隊士氣',
    description: '駐館演員靈感大發，提議在轉角處加演一段全新無聲默劇驚嚇橋段。',
    accentHex: '#34d399',
    options: [
      {
        id: 'opt_approve_encore',
        label: '核准即興加戲並發放演出獎金 (-$120)',
        hint: '口碑：現金 -$120 · 口碑 +5 · 連擊 +2 · 靈質 +3',
        cashDelta: -120,
        repDelta: 5,
        shardsDelta: 3,
        durabilityDelta: 0,
        comboDelta: 2,
        scarePulse: 15,
        isSafeDefault: true,
      },
      {
        id: 'opt_record_clip',
        label: '核准並同步錄製官方宣傳片',
        hint: '雙收：現金 +$520 · 口碑 +3 · 靈質 +2',
        cashDelta: 520,
        repDelta: 3,
        shardsDelta: 2,
        durabilityDelta: 0,
        comboDelta: 2,
        scarePulse: 12,
      },
    ],
  },
  {
    id: 'cri_safety_audit',
    title: '夜間消防與安全抽檢',
    subtitle: '午夜突發事件 · 合規評鑑',
    description: '市政安全稽查員進行例行夜間動線檢視，檢驗緊急照明與逃生標示。',
    accentHex: '#60a5fa',
    options: [
      {
        id: 'opt_full_compliance',
        label: '展示雙迴路緊急照明與導覽紀錄',
        hint: '認證：現金 +$400 獎勵補助 · 口碑 +4 · 耐久 +4% · 靈質 +2',
        cashDelta: 400,
        repDelta: 4,
        shardsDelta: 2,
        durabilityDelta: 4,
        comboDelta: 0,
        scarePulse: 0,
        isSafeDefault: true,
      },
      {
        id: 'opt_invite_experience',
        label: '通過檢查後邀稽查員體驗 VIP 路線',
        hint: '加分：現金 +$260 · 口碑 +5 · 靈質 +3 · 連擊 +1',
        cashDelta: 260,
        repDelta: 5,
        shardsDelta: 3,
        durabilityDelta: 2,
        comboDelta: 1,
        scarePulse: 8,
      },
    ],
  },
];

const VALID_RELIC_IDS = new Set(CURSED_RELIC_CATALOG.map((r) => r.id));
const VALID_CRISIS_IDS = new Set(NIGHT_CRISIS_CATALOG.map((c) => c.id));
const VALID_VENUE_SET = new Set<string>(ALL_VENUE_IDS_V16_4);

function finiteNonNeg(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function getRelicDef(id: string): CursedRelicDef | undefined {
  return CURSED_RELIC_CATALOG.find((r) => r.id === id);
}

export function getNightCrisisDef(id: string): NightCrisisDef | undefined {
  return NIGHT_CRISIS_CATALOG.find((c) => c.id === id);
}

export function getVenueMasteryLevel(xp: number): number {
  const safeXp = Math.max(0, Number.isFinite(xp) ? xp : 0);
  let lv = 0;
  for (let i = 1; i < VENUE_MASTERY_THRESHOLDS.length; i++) {
    if (safeXp >= VENUE_MASTERY_THRESHOLDS[i]) lv = i;
  }
  return lv;
}

export function createInitialVenueMastery(): Record<VenueThemeId, VenueMasteryRecord> {
  const rec = {} as Record<VenueThemeId, VenueMasteryRecord>;
  for (const v of ALL_VENUE_IDS_V16_4) {
    rec[v] = { xp: 0, level: 0 };
  }
  return rec;
}

export function createInitialV16_4State(): V16_4State {
  return {
    ectoplasmShards: 4,
    totalShardsEarned: 4,
    showtimeChain: 0,
    showtimeTimer: 0,
    bestShowtimeChain: 0,
    totalShowtimeBursts: 0,
    forgedRelicIds: [],
    venueRelicSockets: {},
    activeCrisis: null,
    crisisCooldownSec: 28,
    crisesResolved: 0,
    venueMastery: createInitialVenueMastery(),
  };
}

export function normalizeV16_4State(raw: unknown): V16_4State {
  const base = createInitialV16_4State();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;

  const ectoplasmShards = Math.floor(finiteNonNeg(obj.ectoplasmShards, base.ectoplasmShards));
  const totalShardsEarned = Math.max(
    ectoplasmShards,
    Math.floor(finiteNonNeg(obj.totalShardsEarned, ectoplasmShards)),
  );
  const showtimeChain = Math.min(999, Math.floor(finiteNonNeg(obj.showtimeChain, 0)));
  const showtimeTimer = Math.min(60, finiteNonNeg(obj.showtimeTimer, 0));
  const bestShowtimeChain = Math.max(
    showtimeChain,
    Math.min(999, Math.floor(finiteNonNeg(obj.bestShowtimeChain, showtimeChain))),
  );
  const totalShowtimeBursts = Math.floor(finiteNonNeg(obj.totalShowtimeBursts, 0));

  const forgedSet = new Set<string>();
  if (Array.isArray(obj.forgedRelicIds)) {
    for (const id of obj.forgedRelicIds) {
      if (typeof id === 'string' && VALID_RELIC_IDS.has(id)) {
        forgedSet.add(id);
      }
    }
  }
  const forgedRelicIds = Array.from(forgedSet);

  const venueRelicSockets: Partial<Record<VenueThemeId, string>> = {};
  const usedRelics = new Set<string>();
  if (obj.venueRelicSockets && typeof obj.venueRelicSockets === 'object' && !Array.isArray(obj.venueRelicSockets)) {
    for (const [k, v] of Object.entries(obj.venueRelicSockets as Record<string, unknown>)) {
      if (VALID_VENUE_SET.has(k) && typeof v === 'string' && forgedSet.has(v) && !usedRelics.has(v)) {
        venueRelicSockets[k as VenueThemeId] = v;
        usedRelics.add(v);
      }
    }
  }

  let activeCrisis: ActiveNightCrisis | null = null;
  if (obj.activeCrisis && typeof obj.activeCrisis === 'object' && !Array.isArray(obj.activeCrisis)) {
    const c = obj.activeCrisis as Record<string, unknown>;
    if (typeof c.crisisId === 'string' && VALID_CRISIS_IDS.has(c.crisisId)) {
      const rem = finiteNonNeg(c.remainingSec, 20);
      if (rem > 0) {
        activeCrisis = {
          crisisId: c.crisisId,
          remainingSec: Math.min(90, rem),
          triggeredAtSession: Math.floor(finiteNonNeg(c.triggeredAtSession, 0)),
        };
      }
    }
  }

  const crisisCooldownSec = Math.min(180, finiteNonNeg(obj.crisisCooldownSec, 28));
  const crisesResolved = Math.floor(finiteNonNeg(obj.crisesResolved, 0));

  const venueMastery = createInitialVenueMastery();
  if (obj.venueMastery && typeof obj.venueMastery === 'object' && !Array.isArray(obj.venueMastery)) {
    const vm = obj.venueMastery as Record<string, unknown>;
    for (const venueId of ALL_VENUE_IDS_V16_4) {
      const entry = vm[venueId];
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const xp = Math.min(999999, Math.floor(finiteNonNeg((entry as Record<string, unknown>).xp, 0)));
        venueMastery[venueId] = { xp, level: getVenueMasteryLevel(xp) };
      }
    }
  }

  return {
    ectoplasmShards,
    totalShardsEarned,
    showtimeChain,
    showtimeTimer,
    bestShowtimeChain,
    totalShowtimeBursts,
    forgedRelicIds,
    venueRelicSockets,
    activeCrisis,
    crisisCooldownSec,
    crisesResolved,
    venueMastery,
  };
}

export function getShowtimeTierInfo(chain: number) {
  const safe = Math.max(0, Math.floor(Number.isFinite(chain) ? chain : 0));
  let matched: (typeof SHOWTIME_TIERS)[number] = SHOWTIME_TIERS[0];
  for (const t of SHOWTIME_TIERS) {
    if (safe >= t.minChain) matched = t;
  }
  return matched;
}

export function getShowtimeMultipliers(state: GameState): { revMult: number; scareMult: number; tier: number; label: string } {
  const chain = state.v16_4?.showtimeChain ?? 0;
  const info = getShowtimeTierInfo(chain);
  return { revMult: info.revMult, scareMult: info.scareMult, tier: info.tier, label: info.label };
}

export function addEctoplasmShards(state: GameState, amount: number): void {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  const delta = Math.max(0, Math.floor(Number.isFinite(amount) ? amount : 0));
  if (delta <= 0) return;
  state.v16_4.ectoplasmShards += delta;
  state.v16_4.totalShardsEarned += delta;
}

/**
 * Registers any director interactive highlight (skill cast, 3D prop, anomaly capture, spotlight)
 * into the Director Showtime Chain. Reaching multiples of 10 triggers a Climax Burst!
 */
export function registerShowtimeAction(
  state: GameState,
  steps = 1,
): { newChain: number; tierUp: boolean; burstTriggered: boolean; burstCash: number; burstShards: number } {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  const v = state.v16_4;
  const prevTier = getShowtimeTierInfo(v.showtimeChain).tier;
  const prevDecade = Math.floor(v.showtimeChain / 10);

  const add = Math.max(1, Math.floor(steps));
  v.showtimeChain = Math.min(999, v.showtimeChain + add);
  // Generous 18s window + 2s bonus at higher tiers
  const nextTierInfo = getShowtimeTierInfo(v.showtimeChain);
  v.showtimeTimer = Math.min(26, 18 + nextTierInfo.tier * 2);
  if (v.showtimeChain > v.bestShowtimeChain) {
    v.bestShowtimeChain = v.showtimeChain;
  }

  const nextDecade = Math.floor(v.showtimeChain / 10);
  let burstTriggered = false;
  let burstCash = 0;
  let burstShards = 0;

  if (nextDecade > prevDecade && v.showtimeChain >= 10) {
    burstTriggered = true;
    burstCash = 320 + nextDecade * 120;
    burstShards = 3;
    v.totalShowtimeBursts += 1;
    state.cash += burstCash;
    state.reputation = Math.min(100, state.reputation + 1);
    addEctoplasmShards(state, burstShards);
    state.consoleState.lastActionNote = `傳奇演出爆發（${v.showtimeChain} 連擊）：+$${burstCash} · 靈質 +${burstShards}`;
  }

  return {
    newChain: v.showtimeChain,
    tierUp: nextTierInfo.tier > prevTier,
    burstTriggered,
    burstCash,
    burstShards,
  };
}

export function tickShowtime(state: GameState, dt: number): void {
  if (!state.v16_4) return;
  const v = state.v16_4;
  if (v.showtimeTimer > 0) {
    v.showtimeTimer = Math.max(0, v.showtimeTimer - Math.max(0, dt));
    if (v.showtimeTimer === 0 && v.showtimeChain > 0) {
      v.showtimeChain = 0;
    }
  }
}

export function forgeCursedRelic(state: GameState, relicId: string): { ok: boolean; message: string } {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  const def = getRelicDef(relicId);
  if (!def) return { ok: false, message: '未知的靈異聖物。' };
  if (state.v16_4.forgedRelicIds.includes(relicId)) {
    return { ok: false, message: `「${def.name}」已完成鍛造。` };
  }
  if (state.v16_4.ectoplasmShards < def.costShards) {
    return { ok: false, message: `靈質結晶不足（需要 ${def.costShards}，目前 ${state.v16_4.ectoplasmShards}）。` };
  }
  if (state.cash < def.costCash) {
    return { ok: false, message: `現金不足（需要 $${def.costCash.toLocaleString()}）。` };
  }

  state.v16_4.ectoplasmShards -= def.costShards;
  state.cash -= def.costCash;
  state.v16_4.forgedRelicIds.push(relicId);

  // Auto-socket into its resonance venue if unlocked & empty
  const targetVenue = def.resonanceVenue;
  if (state.unlockedVenues.includes(targetVenue) && !state.v16_4.venueRelicSockets[targetVenue]) {
    state.v16_4.venueRelicSockets[targetVenue] = relicId;
  }

  state.consoleState.lastActionNote = `鍛造聖物「${def.name}」完成！`;
  return { ok: true, message: `成功鍛造「${def.name}」` };
}

export function socketRelicToVenue(
  state: GameState,
  venueId: VenueThemeId,
  relicId: string | null,
): { ok: boolean; message: string } {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  if (!VALID_VENUE_SET.has(venueId)) return { ok: false, message: '未知的分館。' };
  if (relicId === null) {
    delete state.v16_4.venueRelicSockets[venueId];
    return { ok: true, message: '已卸下該分館聖物。' };
  }
  const def = getRelicDef(relicId);
  if (!def || !state.v16_4.forgedRelicIds.includes(relicId)) {
    return { ok: false, message: '尚未鍛造此聖物。' };
  }
  // Remove relic from any other venue socket first (1 relic can only be in 1 socket at a time)
  for (const v of ALL_VENUE_IDS_V16_4) {
    if (state.v16_4.venueRelicSockets[v] === relicId) {
      delete state.v16_4.venueRelicSockets[v];
    }
  }
  state.v16_4.venueRelicSockets[venueId] = relicId;
  const resonated = def.resonanceVenue === venueId;
  state.consoleState.lastActionNote = resonated
    ? `「${def.name}」觸發分館專屬共鳴（1.5x 效果）！`
    : `已將「${def.name}」鑲嵌至分館祭壇。`;
  return { ok: true, message: state.consoleState.lastActionNote };
}

export function autoSocketBestRelics(state: GameState): { ok: boolean; count: number; message: string } {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  const forged = state.v16_4.forgedRelicIds
    .map((id) => getRelicDef(id))
    .filter((d): d is CursedRelicDef => Boolean(d));
  if (forged.length === 0) {
    return { ok: false, count: 0, message: '尚無已鍛造的靈異聖物可供配置。' };
  }

  const unlocked = state.unlockedVenues.length > 0 ? state.unlockedVenues : (['hospital'] as VenueThemeId[]);
  state.v16_4.venueRelicSockets = {};
  const assignedRelics = new Set<string>();
  const assignedVenues = new Set<VenueThemeId>();

  // Pass 1: Perfect resonance matches first (sorted by highest revenueBonusPct)
  const sorted = [...forged].sort((a, b) => b.revenueBonusPct - a.revenueBonusPct);
  for (const r of sorted) {
    if (unlocked.includes(r.resonanceVenue) && !assignedVenues.has(r.resonanceVenue)) {
      state.v16_4.venueRelicSockets[r.resonanceVenue] = r.id;
      assignedRelics.add(r.id);
      assignedVenues.add(r.resonanceVenue);
    }
  }

  // Pass 2: Fill remaining unlocked venues with strongest remaining relics
  for (const venueId of unlocked) {
    if (assignedVenues.has(venueId)) continue;
    const nextRelic = sorted.find((r) => !assignedRelics.has(r.id));
    if (!nextRelic) break;
    state.v16_4.venueRelicSockets[venueId] = nextRelic.id;
    assignedRelics.add(nextRelic.id);
    assignedVenues.add(venueId);
  }

  const count = assignedRelics.size;
  state.consoleState.lastActionNote = `一鍵最佳共鳴配置完成（已鑲嵌 ${count} 件聖物）。`;
  return { ok: true, count, message: state.consoleState.lastActionNote };
}

export interface RelicBonusSummary {
  venueRevenueMult: number;
  venueSatisfactionBonus: number;
  venueDurabilityShieldPct: number;
  globalPowerSavePct: number;
  resonatedCount: number;
}

export function computeV16_4RelicBonuses(state: GameState, venueId?: VenueThemeId): RelicBonusSummary {
  const v = state.v16_4;
  if (!v) {
    return {
      venueRevenueMult: 1,
      venueSatisfactionBonus: 0,
      venueDurabilityShieldPct: 0,
      globalPowerSavePct: 0,
      resonatedCount: 0,
    };
  }

  let globalPowerSavePct = 0;
  let resonatedCount = 0;
  let venueRevPct = 0;
  let venueSat = 0;
  let venueShield = 0;

  for (const vid of ALL_VENUE_IDS_V16_4) {
    const rid = v.venueRelicSockets[vid];
    if (!rid) continue;
    const def = getRelicDef(rid);
    if (!def) continue;
    const mult = def.resonanceVenue === vid ? 1.5 : 1.0;
    if (mult > 1) resonatedCount += 1;
    globalPowerSavePct += def.powerSavePct * mult * 0.5;
    if (venueId && vid === venueId) {
      venueRevPct += def.revenueBonusPct * mult;
      venueSat += def.satisfactionBonus * mult;
      venueShield += def.durabilityShieldPct * mult;
    }
  }

  return {
    venueRevenueMult: 1 + venueRevPct / 100,
    venueSatisfactionBonus: Math.round(venueSat),
    venueDurabilityShieldPct: Math.min(45, Math.round(venueShield)),
    globalPowerSavePct: Math.min(35, Math.round(globalPowerSavePct)),
    resonatedCount,
  };
}

export function tickNightCrisis(state: GameState, dt: number): { triggered: boolean; autoResolved: boolean } {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  const v = state.v16_4;
  const safeDt = Math.max(0, Number.isFinite(dt) ? dt : 0);

  if (v.activeCrisis) {
    v.activeCrisis.remainingSec = Math.max(0, v.activeCrisis.remainingSec - safeDt);
    // Auto-assist resolves cleanly after 1.5s if enabled
    if (state.autoAssistEnabled && v.activeCrisis.remainingSec <= 38) {
      const def = getNightCrisisDef(v.activeCrisis.crisisId);
      const safeOpt = def?.options.find((o) => o.isSafeDefault) ?? def?.options[0];
      if (safeOpt) {
        resolveNightCrisis(state, safeOpt.id);
        return { triggered: false, autoResolved: true };
      }
    }
    // Safe timeout resolution so high-speed runs never stall
    if (v.activeCrisis && v.activeCrisis.remainingSec <= 0) {
      const def = getNightCrisisDef(v.activeCrisis.crisisId);
      const safeOpt = def?.options.find((o) => o.isSafeDefault) ?? def?.options[0];
      if (safeOpt) {
        resolveNightCrisis(state, safeOpt.id);
      } else {
        v.activeCrisis = null;
      }
      return { triggered: false, autoResolved: true };
    }
    return { triggered: false, autoResolved: false };
  }

  // Only count down cooldown when venue is actively running (not paused/construction)
  if (state.venueStatus !== 'running') return { triggered: false, autoResolved: false };

  v.crisisCooldownSec = Math.max(0, v.crisisCooldownSec - safeDt);
  if (v.crisisCooldownSec <= 0 && !state.pendingDecisionEvent) {
    const idx = (state.sessionCount + v.crisesResolved + Math.floor(state.sessionElapsed)) % NIGHT_CRISIS_CATALOG.length;
    const picked = NIGHT_CRISIS_CATALOG[idx];
    v.activeCrisis = {
      crisisId: picked.id,
      remainingSec: 40,
      triggeredAtSession: state.sessionCount,
    };
    v.crisisCooldownSec = 65;
    state.consoleState.lastActionNote = `午夜突發危機：${picked.title}`;
    return { triggered: true, autoResolved: false };
  }
  return { triggered: false, autoResolved: false };
}

export function resolveNightCrisis(
  state: GameState,
  optionId: string,
): { ok: boolean; message: string; shardsGained: number } {
  if (!state.v16_4?.activeCrisis) {
    return { ok: false, message: '目前沒有待處理的午夜危機。', shardsGained: 0 };
  }
  const def = getNightCrisisDef(state.v16_4.activeCrisis.crisisId);
  if (!def) {
    state.v16_4.activeCrisis = null;
    return { ok: false, message: '危機已自動結束。', shardsGained: 0 };
  }
  const opt = def.options.find((o) => o.id === optionId) ?? def.options[0];
  if (!opt) {
    state.v16_4.activeCrisis = null;
    return { ok: false, message: '無效的危機選項。', shardsGained: 0 };
  }

  // Guard negative cash delta
  if (opt.cashDelta < 0 && state.cash < Math.abs(opt.cashDelta)) {
    return { ok: false, message: `現金不足（需要 $${Math.abs(opt.cashDelta)}）。`, shardsGained: 0 };
  }

  state.cash = Math.max(0, state.cash + opt.cashDelta);
  state.reputation = Math.max(0, Math.min(100, state.reputation + opt.repDelta));
  if (opt.shardsDelta > 0) {
    addEctoplasmShards(state, opt.shardsDelta);
  }
  if (opt.durabilityDelta !== 0) {
    const curDur = state.venueDurability[state.activeVenue] ?? 100;
    state.venueDurability[state.activeVenue] = Math.max(15, Math.min(100, curDur + opt.durabilityDelta));
  }
  if (opt.comboDelta > 0) {
    state.consoleState.comboCount += opt.comboDelta;
    registerShowtimeAction(state, opt.comboDelta);
  }
  if (opt.scarePulse > 0) {
    for (const g of state.guests) {
      if (!g.exited) {
        g.scareCount += opt.scarePulse >= 10 ? 1 : 0;
        g.satisfactionContrib = Math.min(100, g.satisfactionContrib + Math.round(opt.scarePulse * 0.25));
      }
    }
  }

  state.v16_4.activeCrisis = null;
  state.v16_4.crisesResolved += 1;
  state.v16_4.crisisCooldownSec = Math.max(55, state.v16_4.crisisCooldownSec);

  const summary = `危機化解「${def.title}」：${opt.label}`;
  state.consoleState.lastActionNote = summary;
  return { ok: true, message: summary, shardsGained: Math.max(0, opt.shardsDelta) };
}

export function addVenueMasteryXp(
  state: GameState,
  venueId: VenueThemeId,
  xpGain: number,
): { leveledUp: boolean; newLevel: number; shardsAwarded: number } {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  if (!state.v16_4.venueMastery[venueId]) {
    state.v16_4.venueMastery[venueId] = { xp: 0, level: 0 };
  }
  const rec = state.v16_4.venueMastery[venueId];
  const prevLv = rec.level;
  rec.xp = Math.min(999999, rec.xp + Math.max(0, Math.floor(xpGain)));
  rec.level = getVenueMasteryLevel(rec.xp);

  let shardsAwarded = 0;
  if (rec.level > prevLv) {
    shardsAwarded = (rec.level - prevLv) * 4 + (rec.level === 5 ? 6 : 0);
    addEctoplasmShards(state, shardsAwarded);
  }
  return { leveledUp: rec.level > prevLv, newLevel: rec.level, shardsAwarded };
}

export function computeMasterySummary(state: GameState): {
  totalLevels: number;
  maxPossibleLevels: number;
  masteredVenues: number;
} {
  const vm = state.v16_4?.venueMastery;
  let totalLevels = 0;
  let masteredVenues = 0;
  for (const v of ALL_VENUE_IDS_V16_4) {
    const lv = vm?.[v]?.level ?? 0;
    totalLevels += lv;
    if (lv >= 5) masteredVenues += 1;
  }
  return {
    totalLevels,
    maxPossibleLevels: ALL_VENUE_IDS_V16_4.length * 5,
    masteredVenues,
  };
}

export function applyV16_4SettlementEffects(state: GameState, report: SessionReport): void {
  if (!state.v16_4) state.v16_4 = createInitialV16_4State();
  const venueId = report.venueTheme ?? state.activeVenue;

  // 1. Mastery XP gain & permanent level multiplier (+4% rev per mastery level)
  const xpGain = Math.max(18, Math.round(report.groupSize * 6 + report.satisfaction * 0.45));
  addVenueMasteryXp(state, venueId, xpGain);
  const masteryLv = state.v16_4.venueMastery[venueId]?.level ?? 0;
  const masteryRevMult = 1 + masteryLv * 0.04;

  // 2. Relic bonuses (with 1.5x resonance)
  const relicBonus = computeV16_4RelicBonuses(state, venueId);

  // 3. Showtime chain revenue bonus (capped gently to avoid overflow)
  const showtime = getShowtimeMultipliers(state);
  const combinedMult = Math.min(3.5, masteryRevMult * relicBonus.venueRevenueMult * showtime.revMult);

  if (combinedMult > 1.001 && report.ticketRevenue > 0) {
    const extraRev = Math.round(report.ticketRevenue * (combinedMult - 1));
    if (extraRev > 0) {
      report.ticketRevenue += extraRev;
      report.netProfit += extraRev;
      state.cash += extraRev;
      state.totalEarned += extraRev;
    }
  }

  if (relicBonus.venueSatisfactionBonus > 0) {
    report.satisfaction = Math.min(100, report.satisfaction + relicBonus.venueSatisfactionBonus);
  }

  // 4. Ectoplasm shards reward on clean high-rated session
  if (!report.wasForcedStop && report.satisfaction >= 72) {
    addEctoplasmShards(state, 2);
  } else if (!report.wasForcedStop) {
    addEctoplasmShards(state, 1);
  }
}
