import type {
  AchievementDef,
  CameraPresetId,
  ChallengeContractDef,
  CompetitorVenueState,
  LoanOfferDef,
  MerchItemDef,
  ScareScriptDef,
  SeasonalThemeDef,
  TechResearchDef,
  WeatherDef,
  ExpansionVenueDef,
  InteractivePropHotspot,
  PropSlotDef,
  GuestSegmentId,
  InteractiveEventPrompt,
  MarketingCampaignDef,
  MilestoneDef,
  RoomId,
  StaffCatalogDef,
  UpgradeDef,
  VenueThemeId,
} from './types';

/** 防禦：存檔缺欄位或壞型別時回落空字串陣列，避免成就／里程碑 check 解引用崩潰 */
const asStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

export const THEME_PORTAL_COLORS: Record<
  VenueThemeId,
  { hex: number; css: string; label: string }
> = {
  hospital: { hex: 0x22e3a8, css: '#22e3a8', label: '01 廢棄醫院' },
  manor: { hex: 0xf59e0b, css: '#f59e0b', label: '02 古宅深院' },
  lab: { hex: 0x38bdf8, css: '#38bdf8', label: '03 地下實驗室' },
  morgue: { hex: 0x7dd3fc, css: '#7dd3fc', label: '04 停屍間' },
  cinema: { hex: 0xf43f5e, css: '#f43f5e', label: '05 荒廢老戲院' },
  subway: { hex: 0x0ea5e9, css: '#0ea5e9', label: '06 廢棄地鐵站' },
  cruise: { hex: 0x14b8a6, css: '#14b8a6', label: '07 沉沒深海郵輪' },
  observatory: { hex: 0xa78bfa, css: '#a78bfa', label: '08 廢棄天文觀測塔' },
  amusement: { hex: 0xd946ef, css: '#d946ef', label: '09 廢棄遊樂園' },
};

export const RETURN_PORTAL_IDLE_HEX = 0x526175;
export const ACTIVE_VENUE_THEME: VenueThemeId = 'hospital';

export interface Waypoint {
  x: number;
  z: number;
  room: RoomId;
  actionHint:
    | 'register'
    | 'walk'
    | 'inspect'
    | 'scare_corridor'
    | 'icu_observe'
    | 'pharmacy_puzzle'
    | 'linen_scare'
    | 'archive_unlock_check'
    | 'archive_finale'
    | 'hidden_discover'
    | 'portal_teleport'
    | 'portal_enter'
    | 'portal_arrive'
    | 'exit';
  dwellBase: number;
  /** Narrow doorway or tight corridor turn: funnel guests tightly along centerline */
  doorway?: boolean;
}

export interface CameraPreset {
  id: CameraPresetId;
  code: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  venueTheme?: VenueThemeId;
}

export const ROOM_LABELS: Record<RoomId, string> = {
  hub: '經營總大廳（空間折疊節點）',
  entry_corridor: '醫院長廊接入段',
  lobby: '醫院門廳 / 接待哨',
  corridor: '主走廊',
  ward: '一般病房區',
  icu: '重症 / 隔離房',
  pharmacy: '藥劑室 / 配藥房',
  archive_passage: '檔案室自動門通道',
  linen: '雜物間 / 布草房',
  archive: '事故檔案室',
  exit_corridor: '出口折疊長廊',
  hidden: '機密標本室',
};

export interface VenueDisplayMeta {
  themeId: VenueThemeId;
  doorCode: string;
  tierLabel: string;
  shortName: string;
  fullName: string;
  accentHex: string;
  portalX: number;
}

export const VENUE_ORDER: VenueThemeId[] = ['hospital', 'manor', 'lab', 'morgue'];

export const VENUE_META: Record<VenueThemeId, VenueDisplayMeta> = {
  hospital: {
    themeId: 'hospital',
    doorCode: '01',
    tierLabel: '第一館',
    shortName: '廢棄醫院',
    fullName: '第一館 ‧ 廢棄醫院',
    accentHex: '#34d399',
    portalX: -9.0,
  },
  manor: {
    themeId: 'manor',
    doorCode: '02',
    tierLabel: '第二館',
    shortName: '古宅深院',
    fullName: '第二館 ‧ 古宅深院',
    accentHex: '#f59e0b',
    portalX: -4.4,
  },
  lab: {
    themeId: 'lab',
    doorCode: '03',
    tierLabel: '第三館',
    shortName: '地下實驗室',
    fullName: '第三館 ‧ 地下實驗室',
    accentHex: '#38bdf8',
    portalX: 0.1,
  },
  cinema: {
    themeId: 'cinema',
    doorCode: '05',
    tierLabel: '第五主題館',
    shortName: '荒廢老戲院',
    fullName: '第五主題館：荒廢老戲院',
    accentHex: '#f43f5e',
    portalX: 3.4,
  },
  subway: {
    themeId: 'subway',
    doorCode: '06',
    tierLabel: '第六主題館',
    shortName: '廢棄地鐵站',
    fullName: '第六主題館：廢棄地鐵站',
    accentHex: '#0ea5e9',
    portalX: 5.4,
  },
  cruise: {
    themeId: 'cruise',
    doorCode: '07',
    tierLabel: '第七主題館',
    shortName: '沉沒深海郵輪',
    fullName: '第七主題館：沉沒深海郵輪',
    accentHex: '#14b8a6',
    portalX: -11.4,
  },
  observatory: {
    themeId: 'observatory',
    doorCode: '08',
    tierLabel: '第八主題館',
    shortName: '廢棄天文觀測塔',
    fullName: '第八主題館：廢棄天文觀測塔',
    accentHex: '#a78bfa',
    portalX: -8.4,
  },
  amusement: {
    themeId: 'amusement',
    doorCode: '09',
    tierLabel: '第九主題館',
    shortName: '廢棄遊樂園',
    fullName: '第九主題館：廢棄遊樂園',
    accentHex: '#d946ef',
    portalX: -12.6,
  },
  morgue: {
    themeId: 'morgue',
    doorCode: '04',
    tierLabel: '擴充翼',
    shortName: '停屍間翼',
    fullName: '第一館擴充 ‧ 停屍間高壓翼',
    accentHex: '#7dd3fc',
    portalX: 4.5,
  },
};

export const CAMERA_PRESETS: CameraPreset[] = [
  // === Shared / Hall-1 (廢棄醫院) Cameras ===
  {
    id: 'overview',
    code: 'OVR',
    label: '全景俯視',
    position: [1.6, 33.2, 39.2],
    target: [1.8, 0.4, 9.6],
  },
  {
    id: 'cam_street_front',
    venueTheme: 'hospital',
    label: '臨街正門',
    code: 'CAM-00',
    position: [-3.2, 5.4, 34.6],
    target: [-3.2, 1.5, 25.0],
  },
  {
    id: 'cam_hub',
    code: 'CAM-00',
    label: '總大廳',
    position: [-3.6, 10.6, 35.6],
    target: [-3.6, 1.15, 19.9],
  },
  {
    id: 'cam_entry_corridor',
    code: 'CAM-01',
    label: '醫院長廊',
    position: [-1.2, 10.2, 18.2],
    target: [-7.1, 0.9, 12.6],
    venueTheme: 'hospital',
  },
  {
    id: 'cam_corridor',
    code: 'CAM-02',
    label: '主走廊',
    position: [1.8, 7.6, 11.4],
    target: [6.4, 0.9, 3.6],
    venueTheme: 'hospital',
  },
  {
    id: 'cam_ward_icu',
    code: 'CAM-03',
    label: '病房與重症',
    position: [1.5, 9.2, 6.8],
    target: [1.0, 0.8, -2.2],
    venueTheme: 'hospital',
  },
  {
    id: 'cam_pharmacy',
    code: 'CAM-04',
    label: '藥劑室',
    position: [-7.2, 6.4, 3.8],
    target: [-9.2, 0.9, -2.5],
    venueTheme: 'hospital',
  },
  {
    id: 'cam_linen',
    code: 'CAM-05',
    label: '布草房',
    position: [15.4, 7.2, 11.0],
    target: [11.2, 0.9, 4.4],
    venueTheme: 'hospital',
  },
  {
    id: 'cam_archive',
    code: 'CAM-06',
    label: '事故檔案室',
    position: [13.8, 9.6, 8.6],
    target: [11.0, 0.9, -2.0],
    venueTheme: 'hospital',
  },

  // === Wing-4 (停屍間／高壓翼, X -14..14, Z -4..10, connected to Door 04 X=4.5) ===
  {
    id: 'cam_morgue_vault',
    code: 'MRG-01',
    label: '冷凍停屍櫃廳',
    position: [-8.5, 9.4, 10.8],
    target: [-8.5, 0.8, -0.5],
    venueTheme: 'morgue',
  },
  {
    id: 'cam_morgue_autopsy',
    code: 'MRG-02',
    label: '法醫解剖主室',
    position: [1.0, 9.4, 10.6],
    target: [1.0, 0.8, -0.5],
    venueTheme: 'morgue',
  },
  {
    id: 'cam_morgue_cold',
    code: 'MRG-03',
    label: '零下冷庫',
    position: [8.8, 9.4, 10.8],
    target: [8.8, 0.8, -0.5],
    venueTheme: 'morgue',
  },
  {
    id: 'cam_morgue_prep',
    code: 'MRG-04',
    label: '收屍與高壓室',
    position: [1.0, 10.2, 17.5],
    target: [1.0, 0.8, 6.5],
    venueTheme: 'morgue',
  },

  // === Hall-2 (古宅深院, X -16.5..9.5, Z -12..10, connected to Door 02 X=-4.4) ===
  {
    id: 'cam_manor_court',
    code: 'MNR-01',
    label: '青石前庭',
    position: [-3.5, 11.2, 18.2],
    target: [-3.5, 0.8, 6.5],
    venueTheme: 'manor',
  },
  {
    id: 'cam_manor_study',
    code: 'MNR-02',
    label: '西廂書齋',
    position: [-12.5, 9.8, 10.5],
    target: [-12.5, 0.8, -1.5],
    venueTheme: 'manor',
  },
  {
    id: 'cam_manor_shrine',
    code: 'MNR-03',
    label: '中堂祠堂',
    position: [-2.8, 10.2, 4.2],
    target: [-2.8, 0.8, -7.8],
    venueTheme: 'manor',
  },
  {
    id: 'cam_manor_secret',
    code: 'MNR-04',
    label: '機關藏寶室',
    position: [-12.4, 9.2, 1.5],
    target: [-12.4, 0.8, -8.5],
    venueTheme: 'manor',
  },

  // === Hall-3 (地下實驗室, X -13..13, Z -12..10, connected to Door 03 X=0.1) ===
  {
    id: 'cam_lab_command',
    code: 'LAB-01',
    label: '中央監控室',
    position: [0.0, 10.8, 13.8],
    target: [0.0, 0.8, 0.5],
    venueTheme: 'lab',
  },
  {
    id: 'cam_lab_tanks',
    code: 'LAB-02',
    label: '培養槽主廳',
    position: [0.0, 10.6, 4.0],
    target: [0.0, 0.8, -7.5],
    venueTheme: 'lab',
  },
  {
    id: 'cam_lab_bio',
    code: 'LAB-03',
    label: '生化離心室',
    position: [-9.8, 10.2, 11.2],
    target: [-9.8, 0.8, -0.5],
    venueTheme: 'lab',
  },
  {
    id: 'cam_lab_backstage',
    code: 'LAB-04',
    label: '演員後台動線',
    position: [9.5, 11.5, 15.8],
    target: [9.5, 0.8, 2.2],
    venueTheme: 'lab',
  },
  {
    id: 'cam_lab_isolation',
    code: 'LAB-05',
    label: '零號樣本密室',
    position: [9.8, 9.2, 1.8],
    target: [9.8, 0.9, -8.4],
    venueTheme: 'lab',
  },
  // === #06 第五主題館：荒廢老戲院 ===
  {
    id: 'cam_cinema_foyer',
    venueTheme: 'cinema',
    label: '復古售票口',
    code: 'CIN-01',
    position: [-8.5, 5.2, 10.2],
    target: [-3.2, 1.3, 6.4],
  },
  {
    id: 'cam_cinema_auditorium',
    venueTheme: 'cinema',
    label: '階梯觀眾席',
    code: 'CIN-02',
    position: [7.5, 6.4, 2.5],
    target: [-1.5, 1.4, -3.5],
  },
  {
    id: 'cam_cinema_booth',
    venueTheme: 'cinema',
    label: '膠捲放映室',
    code: 'CIN-03',
    position: [-7.2, 6.8, 4.8],
    target: [-1.5, 2.5, -6.5],
  },
  {
    id: 'cam_cinema_backstage',
    venueTheme: 'cinema',
    label: '後台化妝間',
    code: 'CIN-04',
    position: [11.2, 5.4, -8.2],
    target: [5.5, 1.2, -10.8],
  },
  {
    id: 'cam_cinema_stage',
    venueTheme: 'cinema',
    label: '大舞台與樂池',
    code: 'CIN-05',
    position: [-8.8, 5.8, -11.5],
    target: [-1.5, 1.4, -12.5],
  },
  {
    id: 'cam_subway_turnstiles',
    venueTheme: 'subway',
    label: '驗票閘門大廳',
    code: 'SUB-01',
    position: [-8.5, 5.0, 11.2],
    target: [-2.8, 1.2, 7.8],
  },
  {
    id: 'cam_subway_platform',
    venueTheme: 'subway',
    label: '荒廢地下月台',
    code: 'SUB-02',
    position: [-8.2, 5.6, 2.2],
    target: [0.5, 1.4, -3.8],
  },
  {
    id: 'cam_subway_car',
    venueTheme: 'subway',
    label: '幽靈末班車廂',
    code: 'SUB-03',
    position: [-2.2, 4.8, 3.8],
    target: [4.0, 1.4, -4.2],
  },
  {
    id: 'cam_subway_tunnel',
    venueTheme: 'subway',
    label: '深軌隧道號誌',
    code: 'SUB-04',
    position: [8.4, 5.2, -6.5],
    target: [3.2, 1.2, -13.0],
  },
  {
    id: 'cam_subway_dispatch',
    venueTheme: 'subway',
    label: '地下行控密室',
    code: 'SUB-05',
    position: [-3.2, 5.4, -7.8],
    target: [-9.2, 1.3, -11.8],
  },
  {
    id: 'cam_cruise_deck',
    venueTheme: 'cruise',
    label: '傾斜甲板大廳',
    code: 'CRU-01',
    position: [-8.6, 5.2, 10.8],
    target: [-2.8, 1.3, 6.8],
  },
  {
    id: 'cam_cruise_ballroom',
    venueTheme: 'cruise',
    label: '殘破大宴會廳',
    code: 'CRU-02',
    position: [7.8, 6.2, 2.2],
    target: [-1.5, 1.6, -3.2],
  },
  {
    id: 'cam_cruise_cabin',
    venueTheme: 'cruise',
    label: '深海舷窗長廊',
    code: 'CRU-03',
    position: [-8.8, 5.0, 1.5],
    target: [-11.0, 1.8, -5.5],
  },
  {
    id: 'cam_cruise_engine',
    venueTheme: 'cruise',
    label: '鍋爐輪機室',
    code: 'CRU-04',
    position: [1.5, 5.4, -5.0],
    target: [6.8, 1.4, -9.6],
  },
  {
    id: 'cam_cruise_bridge',
    venueTheme: 'cruise',
    label: '船長艦橋室',
    code: 'CRU-05',
    position: [-7.6, 5.5, -8.5],
    target: [-1.5, 1.3, -13.2],
  },
  {
    id: 'cam_obs_foyer',
    venueTheme: 'observatory',
    label: '星圖門廳',
    code: 'OBS-01',
    position: [-8.6, 5.2, 10.6],
    target: [-2.8, 1.3, 6.8],
  },
  {
    id: 'cam_obs_orrery',
    venueTheme: 'observatory',
    label: '黃銅星象儀室',
    code: 'OBS-02',
    position: [7.6, 6.4, 2.2],
    target: [-1.5, 2.2, -3.2],
  },
  {
    id: 'cam_obs_library',
    venueTheme: 'observatory',
    label: '古星圖檔案廊',
    code: 'OBS-03',
    position: [1.8, 5.4, -2.5],
    target: [7.8, 1.5, -6.5],
  },
  {
    id: 'cam_obs_dome',
    venueTheme: 'observatory',
    label: '巨型望遠鏡穹頂',
    code: 'OBS-04',
    position: [-8.2, 6.0, -7.8],
    target: [-1.5, 2.4, -11.5],
  },
  {
    id: 'cam_obs_balcony',
    venueTheme: 'observatory',
    label: '頂層觀測台',
    code: 'OBS-05',
    position: [6.4, 5.8, -11.0],
    target: [-1.5, 1.5, -13.5],
  },
];

/** Overview camera framing tuned to each venue's exact Hub-connected footprint */
export function getVenueOverviewPreset(venue: VenueThemeId): {
  position: [number, number, number];
  target: [number, number, number];
} {
  if (venue === 'manor') {
    return { position: [-3.5, 31.5, 34.5], target: [-3.5, 0.6, 5.5] };
  }
  if (venue === 'lab') {
    return { position: [0.0, 31.5, 34.5], target: [0.0, 0.6, 5.5] };
  }
  if (venue === 'cinema') {
    return { position: [0.0, 29.5, 34.0], target: [-1.5, 0.8, 6.0] };
  }
  if (venue === 'subway') {
    return { position: [-1.2, 30.0, 34.5], target: [-1.2, 0.8, 5.2] };
  }
  if (venue === 'cruise') {
    return { position: [-1.5, 30.5, 34.8], target: [-1.5, 0.9, 5.0] };
  }
  if (venue === 'observatory') {
    return { position: [-1.5, 31.0, 35.0], target: [-1.5, 1.0, 5.0] };
  }
  if (venue === 'morgue') {
    return { position: [0.0, 29.0, 34.5], target: [0.0, 0.6, 8.8] };
  }
  return { position: [1.6, 33.2, 39.2], target: [1.8, 0.4, 9.6] };
}

/** Returns only the camera presets relevant to the currently active folded venue */
export function getCameraPresetsForVenue(venue: VenueThemeId): CameraPreset[] {
  return CAMERA_PRESETS.filter((c) => !c.venueTheme || c.venueTheme === venue);
}

/**
 * Hub-connected single-path linear waypoints for each spatial-folded expansion venue.
 * Guests register at Hub Desk -> pass through ONLY that venue's Hub North Portal Door
 * -> traverse its bent sightline-blocking entry corridor -> explore its themed rooms
 * -> enter its Exit Teleport Portal -> emerge at Hub West Return Portal -> exit.
 */
export function buildExpansionWaypoints(
  themeId: Exclude<VenueThemeId, 'hospital'>,
): Waypoint[] {
  if (themeId === 'observatory') {
    return [
      { x: -3.2, z: 26.8, room: 'hub', actionHint: 'walk', dwellBase: 0.3 },
      { x: -3.2, z: 25.0, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.1 },
      { x: -8.4, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
      { x: -3.2, z: 7.4, room: 'lobby', actionHint: 'inspect', dwellBase: 1.4 },
      { x: -1.5, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.5 },
      { x: -1.5, z: -3.2, room: 'ward', actionHint: 'scare_corridor', dwellBase: 2.0 },
      { x: 5.4, z: -6.5, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.1 },
      { x: -1.5, z: -11.5, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.3 },
      { x: -9.2, z: -13.6, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.45, doorway: true },
      { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.35, doorway: true },
      { x: -3.2, z: 24.4, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 26.9, room: 'hub', actionHint: 'exit', dwellBase: 0.25 },
    ];
  }
  if (themeId === 'cruise') {
    return [
      { x: -3.2, z: 26.8, room: 'hub', actionHint: 'walk', dwellBase: 0.3 },
      { x: -3.2, z: 25.0, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.1 },
      { x: -11.4, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
      { x: -3.2, z: 7.4, room: 'lobby', actionHint: 'inspect', dwellBase: 1.4 },
      { x: -1.5, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.5 },
      { x: -1.5, z: -3.2, room: 'ward', actionHint: 'scare_corridor', dwellBase: 2.0 },
      { x: 4.8, z: -9.5, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.1 },
      { x: -1.5, z: -12.6, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.3 },
      { x: -9.2, z: -13.8, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.45, doorway: true },
      { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.35, doorway: true },
      { x: -3.2, z: 24.4, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 26.9, room: 'hub', actionHint: 'exit', dwellBase: 0.25 },
    ];
  }
  if (themeId === 'subway') {
    return [
      { x: -3.2, z: 26.8, room: 'hub', actionHint: 'walk', dwellBase: 0.3 },
      { x: -3.2, z: 25.0, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.1 },
      { x: 5.4, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
      { x: -2.8, z: 8.4, room: 'lobby', actionHint: 'inspect', dwellBase: 1.4 },
      { x: -2.8, z: 2.2, room: 'corridor', actionHint: 'walk', dwellBase: 0.5 },
      { x: 0.4, z: -3.6, room: 'ward', actionHint: 'scare_corridor', dwellBase: 1.9 },
      { x: 1.2, z: -9.8, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.1 },
      { x: -7.2, z: -10.5, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.3 },
      { x: -9.2, z: -14.2, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.45, doorway: true },
      { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.35, doorway: true },
      { x: -3.2, z: 24.4, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 26.9, room: 'hub', actionHint: 'exit', dwellBase: 0.25 },
    ];
  }
  if (themeId === 'cinema') {
    return [
      { x: -3.2, z: 26.8, room: 'hub', actionHint: 'walk', dwellBase: 0.3 },
      { x: -3.2, z: 25.0, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.2 },
      { x: 3.4, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
      { x: -3.2, z: 7.4, room: 'lobby', actionHint: 'inspect', dwellBase: 1.5 },
      { x: -1.5, z: 1.8, room: 'corridor', actionHint: 'walk', dwellBase: 0.5 },
      { x: -1.5, z: -3.6, room: 'ward', actionHint: 'scare_corridor', dwellBase: 1.9 },
      { x: 4.8, z: -9.8, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.2 },
      { x: -1.5, z: -12.4, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.4 },
      { x: -8.6, z: -12.4, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.45, doorway: true },
      { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.35, doorway: true },
      { x: -3.2, z: 24.4, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
      { x: -3.2, z: 26.9, room: 'hub', actionHint: 'exit', dwellBase: 0.25 },
    ];
  }
  if (themeId === 'manor') {
    // Connected directly to Hub Portal 02 (X = -4.4, Z = 17.0) -> Bent Timber Corridor -> Full 9-room Old Manor (X -16.5..9.5, Z -12..10)
    return [
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.5 },
      { x: -4.4, z: 18.6, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
      { x: -4.4, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Bent sightline-blocking timber entry corridor (Z 10..17)
      { x: -4.4, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -1.4, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -1.4, z: 12.2, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 1.0, doorway: true },
      { x: -2.6, z: 10.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 1. Outer Bluestone Courtyard (stone well & gnarled dead tree)
      { x: -2.6, z: 8.2, room: 'corridor', actionHint: 'inspect', dwellBase: 1.8 },
      { x: 0.6, z: 6.2, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
      // 2. SE Sedan Pavilion (前院轎廳 — loop around timber baffle)
      { x: 3.5, z: 5.7, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.9, z: 5.7, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.9, z: 8.8, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 7.6, z: 8.8, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 7.6, z: 7.2, room: 'ward', actionHint: 'inspect', dwellBase: 2.0 },
      { x: 7.6, z: 8.8, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.9, z: 8.8, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.9, z: 5.7, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 3.5, z: 5.7, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Cross Courtyard to 3. SW Steward's Counting Room (管家帳房)
      { x: -3.6, z: 5.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
      { x: -8.7, z: 5.4, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -10.8, z: 5.4, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -10.8, z: 3.6, room: 'ward', actionHint: 'inspect', dwellBase: 1.9 },
      { x: -13.4, z: 3.6, room: 'ward', actionHint: 'inspect', dwellBase: 1.6 },
      { x: -10.8, z: 5.4, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.7, z: 5.4, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 4. Central Veranda & Brass Combination Lock (穿堂銅鎖解謎)
      { x: -2.6, z: 2.2, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -4.5, z: -1.2, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 3.2 },
      // 5. East Parlor Tea Room (東廂茶室 — circle carved tea table)
      { x: 3.5, z: -2.65, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.8, z: -2.65, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.8, z: -0.4, room: 'icu', actionHint: 'inspect', dwellBase: 1.8 },
      { x: 7.6, z: -0.4, room: 'icu', actionHint: 'walk', dwellBase: 0.08 },
      { x: 7.6, z: -3.5, room: 'icu', actionHint: 'inspect', dwellBase: 1.8 },
      { x: 4.8, z: -3.5, room: 'icu', actionHint: 'walk', dwellBase: 0.08 },
      { x: 3.5, z: -2.65, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 6. West Wing Scholar's Study (西廂書齋) -> 7. Secret Treasure Vault (機關藏寶密室)
      { x: -8.7, z: -2.65, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -10.6, z: -2.65, room: 'pharmacy', actionHint: 'inspect', dwellBase: 1.8 },
      { x: -12.6, z: -4.3, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -12.6, z: -6.2, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -12.6, z: -7.5, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -14.0, z: -8.9, room: 'hidden', actionHint: 'inspect', dwellBase: 1.8 },
      { x: -12.6, z: -10.5, room: 'hidden', actionHint: 'pharmacy_puzzle', dwellBase: 2.6 },
      { x: -11.2, z: -8.9, room: 'hidden', actionHint: 'walk', dwellBase: 0.08 },
      { x: -12.6, z: -7.5, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -12.6, z: -6.2, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -12.6, z: -4.3, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -10.6, z: -2.65, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.7, z: -2.65, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 8. Grand Ancestral Shrine Hall (中堂祠堂大廳 — 深院舊事 scroll & altar finale)
      { x: -2.6, z: -3.4, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -4.8, z: -5.4, room: 'archive', actionHint: 'inspect', dwellBase: 1.5 },
      { x: -4.8, z: -9.4, room: 'archive', actionHint: 'walk', dwellBase: 0.08 },
      { x: -2.6, z: -9.6, room: 'archive', actionHint: 'archive_finale', dwellBase: 3.4 },
      { x: 0.2, z: -9.2, room: 'archive', actionHint: 'walk', dwellBase: 0.08 },
      // 9. Bent Back-Garden Exit Corridor -> Amber Exit Teleport Portal (X = 9.0, Z = -9.6)
      { x: 3.5, z: -8.2, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 5.0, z: -8.2, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 5.0, z: -10.4, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 8.6, z: -9.6, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.5, doorway: true },
      // Teleports to Hub West Return Portal -> Exit South
      { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.4, doorway: true },
      { x: -9.2, z: 22.8, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
      { x: -3.2, z: 24.4, room: 'hub', actionHint: 'exit', dwellBase: 0.1 },
    ];
  }

  if (themeId === 'lab') {
    // Connected directly to Hub Portal 03 (X = 0.1, Z = 17.0) -> Bent Steel Airlock -> Full Bio-Lab Tour (X -13..13, Z -12..10)
    return [
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.5 },
      { x: 0.1, z: 21.6, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
      { x: 0.1, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Bent sightline-blocking steel airlock corridor (Z 10..17)
      { x: 0.1, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.8, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.8, z: 12.2, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 1.0, doorway: true },
      { x: -3.0, z: 10.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 1. Decontamination Airlock
      { x: -3.0, z: 6.4, room: 'corridor', actionHint: 'inspect', dwellBase: 1.6 },
      // 2. SW Decon & Bio-Lockers Bay (洗消檢疫更衣間 — loop around hazard baffle)
      { x: -6.8, z: 5.9, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.6, z: 6.4, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.8, z: 9.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -11.1, z: 9.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -11.1, z: 6.6, room: 'ward', actionHint: 'inspect', dwellBase: 2.0 },
      { x: -11.1, z: 9.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.8, z: 9.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.6, z: 6.4, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -6.8, z: 5.9, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 3. Central Command & Surveillance Hub (中央監控中樞)
      { x: -3.0, z: 3.8, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.4, z: 1.4, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.8 },
      { x: 2.2, z: 1.4, room: 'pharmacy', actionHint: 'inspect', dwellBase: 1.8 },
      { x: -1.2, z: -1.4, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
      // 4. Bio-Analysis & Centrifuge Lab (生化離心實驗室)
      { x: -6.8, z: -2.6, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -7.7, z: -2.6, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -7.7, z: 1.6, room: 'ward', actionHint: 'inspect', dwellBase: 1.8 },
      { x: -10.4, z: 1.6, room: 'ward', actionHint: 'inspect', dwellBase: 1.8 },
      { x: -10.4, z: -2.0, room: 'ward', actionHint: 'pharmacy_puzzle', dwellBase: 2.2 },
      { x: -7.7, z: -2.6, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -6.8, z: -2.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // 5. Main Bio-Containment Tank Hall — West Tank Aisle
      { x: -0.3, z: -3.4, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.6, z: -4.8, room: 'icu', actionHint: 'inspect', dwellBase: 1.6 },
      { x: -2.6, z: -7.9, room: 'icu', actionHint: 'walk', dwellBase: 0.08 },
      // 6. Isolation Cell (隔離牢間)
      { x: -6.8, z: -7.85, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.4, z: -8.6, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -9.5, z: -10.6, room: 'linen', actionHint: 'archive_finale', dwellBase: 2.2 },
      { x: -8.4, z: -8.6, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -6.8, z: -7.85, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // North Tank Walkway -> East Tank Aisle
      { x: -2.6, z: -10.4, room: 'icu', actionHint: 'walk', dwellBase: 0.08 },
      { x: 2.2, z: -10.4, room: 'icu', actionHint: 'inspect', dwellBase: 1.8 },
      { x: 2.2, z: -7.9, room: 'icu', actionHint: 'walk', dwellBase: 0.08 },
      // 7. Specimen Zero Chamber (零號樣本密室 — circle giant specimen tank!)
      { x: 6.2, z: -7.9, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 7.8, z: -7.9, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 8.1, z: -9.7, room: 'hidden', actionHint: 'inspect', dwellBase: 1.7 },
      { x: 9.8, z: -10.5, room: 'archive', actionHint: 'archive_finale', dwellBase: 3.0 },
      { x: 11.4, z: -8.2, room: 'hidden', actionHint: 'inspect', dwellBase: 1.6 },
      { x: 9.8, z: -6.2, room: 'hidden', actionHint: 'walk', dwellBase: 0.08 },
      { x: 7.8, z: -7.2, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 6.2, z: -7.9, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Return through Tank Hall -> Command -> Pressurized Exit Vestibule -> Steel-Blue Exit Portal (X = 6.0, Z = 7.2)
      { x: 2.2, z: -5.2, room: 'icu', actionHint: 'walk', dwellBase: 0.08 },
      { x: -0.3, z: -3.4, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.8, z: 1.8, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
      { x: 4.8, z: 3.8, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 4.8, z: 7.2, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 5.45, z: 7.2, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.5, doorway: true },
      // Teleports to Hub West Return Portal -> Exit South
      { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.4, doorway: true },
      { x: -9.2, z: 22.8, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
      { x: -3.2, z: 24.4, room: 'hub', actionHint: 'exit', dwellBase: 0.1 },
    ];
  }

  // themeId === 'morgue': Connected directly to Hub Portal 04 (X = 4.5, Z = 17.0) -> Bent Cryo Corridor -> Full 8-room Morgue Wing (X -14..14, Z -4..10)
  return [
    { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.5 },
    { x: 4.5, z: 21.6, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
    { x: 4.5, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // Bent sightline-blocking cryo corridor (Z 10..17)
    { x: 4.5, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.8, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.8, z: 12.2, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 1.0, doorway: true },
    { x: 1.8, z: 10.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // 1. High-Voltage Shock Prep Room (高壓電擊準備間) -> Central Frost Spine
    { x: 1.8, z: 6.8, room: 'corridor', actionHint: 'inspect', dwellBase: 1.8 },
    { x: 1.6, z: 4.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.6, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    // 2. Cold Intake Desk (收屍登記哨)
    { x: -5.1, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    { x: -5.1, z: 4.5, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -5.1, z: 6.6, room: 'ward', actionHint: 'walk', dwellBase: 0.08 },
    { x: -6.6, z: 7.4, room: 'ward', actionHint: 'inspect', dwellBase: 2.0 },
    { x: -4.8, z: 7.4, room: 'ward', actionHint: 'inspect', dwellBase: 1.6 },
    { x: -5.1, z: 4.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -5.1, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    // 3. SW Prep & Specimen Bay (遺體清洗間 — bend around baffle)
    { x: -10.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    { x: -10.5, z: 4.5, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -10.5, z: 6.2, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -9.7, z: 7.5, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -11.6, z: 8.8, room: 'linen', actionHint: 'inspect', dwellBase: 2.2 },
    { x: -9.7, z: 7.5, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -10.5, z: 6.2, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -10.5, z: 4.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -10.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    // 4. 4-Bank Cryo Mortuary Vault (冷凍停屍櫃廳 — deep circuit along cabinets)
    { x: -8.8, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    { x: -8.8, z: 1.5, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.8, z: 0.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08 },
    { x: -11.5, z: 0.0, room: 'ward', actionHint: 'walk', dwellBase: 0.08 },
    { x: -11.5, z: -1.8, room: 'ward', actionHint: 'inspect', dwellBase: 2.2 },
    { x: -5.2, z: -1.8, room: 'ward', actionHint: 'inspect', dwellBase: 2.0 },
    { x: -5.2, z: 0.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08 },
    { x: -8.8, z: 0.2, room: 'ward', actionHint: 'walk', dwellBase: 0.08 },
    { x: -8.8, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.8, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    // 5. Central Autopsy Theater (法醫解剖主室 — Twin Autopsy Tables)
    { x: 1.0, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    { x: 1.0, z: 1.5, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.0, z: 0.1, room: 'icu', actionHint: 'inspect', dwellBase: 1.5 },
    { x: 1.0, z: -1.3, room: 'archive', actionHint: 'archive_finale', dwellBase: 3.0 },
    { x: 1.0, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // 6. -8°C Deep Freeze Chamber (零下冷庫) -> 7. Secret Cold Annex (無名密庫)
    { x: 7.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    { x: 7.5, z: 1.5, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 7.5, z: -1.25, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.6 },
    { x: 10.5, z: -1.25, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 12.2, z: -1.5, room: 'hidden', actionHint: 'archive_finale', dwellBase: 2.6 },
    { x: 10.5, z: -1.25, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 7.5, z: -1.25, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08 },
    { x: 7.5, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 7.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08 },
    // 8. Bent Exit Vestibule -> Ice-Blue Exit Portal (X = 13.5, Z = 7.4)
    { x: 8.2, z: 4.5, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 8.2, z: 8.6, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 11.8, z: 8.6, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 13.2, z: 7.4, room: 'exit_corridor', actionHint: 'portal_enter', dwellBase: 0.5, doorway: true },
    // Teleports to Hub West Return Portal -> Exit South
    { x: -12.4, z: 21.0, room: 'hub', actionHint: 'portal_arrive', dwellBase: 0.4, doorway: true },
    { x: -9.2, z: 22.8, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
    { x: -3.2, z: 24.4, room: 'hub', actionHint: 'exit', dwellBase: 0.1 },
  ];
}

/**
 * Strictly linear one-way tour route (ZERO backtracking!):
 * 總大廳 -> 入口門 01 -> 彎折入口長廊 -> 門廳 -> 藥劑室(解謎+可選標本室)
 * -> [自動門 #1] -> 一般病房 -> 重症/隔離房 -> 主走廊(輪椅驚嚇)
 * -> 檔案室通道(+可選布草房) -> [檔案室自動感應門 #2，完成探索解鎖]
 * -> 事故檔案室(結局) -> 彎折出口長廊 -> 醫院出口傳送門
 * -> [空間折疊傳送] -> 總大廳最左側回返傳送門(預先同步變色) -> 離場
 */
export function buildTourWaypoints(
  linenUnlocked: boolean,
  hiddenRoomUnlocked: boolean,
): Waypoint[] {
  const pts: Waypoint[] = [
    // #01 City Street Sidewalk outside South Front Doorway (Z = 26.8 -> 25.0)
    { x: -3.2, z: 26.8, room: 'hub', actionHint: 'walk', dwellBase: 0.35 },
    { x: -3.2, z: 25.0, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
    // 0. Central Hub Lobby registration & visitor pass pickup
    { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.7 },
    // 1. Walk cleanly around West side of Hub Desk toward Hospital Entrance Portal 01
    { x: -6.6, z: 22.0, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
    { x: -9.0, z: 18.6, room: 'hub', actionHint: 'walk', dwellBase: 0.12 },
    { x: -9.0, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.06, doorway: true },

    // 2. Traverse Bent Sightline-Blocking Entry Corridor (C-bend around baffle)
    { x: -9.0, z: 15.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -5.25, z: 15.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -5.25, z: 11.0, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 0.95, doorway: true },
    { x: -9.0, z: 11.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -9.0, z: 8.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },

    // 3. Hospital Entry Triage -> strictly North into Pharmacy (East wall sealed solid!)
    { x: -8.8, z: 4.5, room: 'lobby', actionHint: 'walk', dwellBase: 0.2 },
    { x: -8.8, z: 2.0, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },

    // 4. Pharmacy (Task 1: Mandatory 2-stage puzzle)
    { x: -8.8, z: -1.1, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 3.8 },
  ];

  // Optional Special Hidden Specimen Room alcove right behind Pharmacy
  if (hiddenRoomUnlocked) {
    pts.push(
      { x: -7.4, z: -1.1, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -7.4, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -9.0, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -9.0, z: -6.0, room: 'hidden', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -9.0, z: -7.4, room: 'hidden', actionHint: 'hidden_discover', dwellBase: 1.8 },
      { x: -9.0, z: -6.0, room: 'hidden', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -9.0, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -7.4, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: -7.4, z: -1.1, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    );
  }

  // 5. Auto-Door #1 (X = -6.0, Z = -1.1) -> General Ward (strict West->East walk past 3 beds!)
  pts.push(
    { x: -6.0, z: -1.1, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -3.4, z: -1.1, room: 'ward', actionHint: 'inspect', dwellBase: 1.4 },
    { x: 0.2, z: -1.1, room: 'ward', actionHint: 'walk', dwellBase: 0.08 },

    // 6. General Ward -> ICU doorway (X = 2.0, Z = -1.1)
    { x: 2.0, z: -1.1, room: 'icu', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    { x: 4.1, z: -1.1, room: 'icu', actionHint: 'icu_observe', dwellBase: 1.65 },

    // 7. ICU -> South exit doorway (X = 3.75, Z = 2.0) -> Main Corridor (strict East forward!)
    { x: 3.75, z: 2.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    { x: 3.75, z: 4.2, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 5.5, z: 4.2, room: 'corridor', actionHint: 'scare_corridor', dwellBase: 1.4 },

    // 8. Main Corridor -> Archive Access Passage (X = 8.0, Z = 4.3)
    { x: 8.0, z: 4.3, room: 'archive_passage', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    { x: 9.15, z: 4.3, room: 'archive_passage', actionHint: 'walk', dwellBase: 0.06, doorway: true },
  );

  // Optional Side Room: Linen Room alcove off East side of Archive Passage (X = 10.4, Z = 3.2..5.8)
  if (linenUnlocked) {
    pts.push(
      { x: 10.4, z: 4.6, room: 'linen', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: 11.9, z: 5.1, room: 'linen', actionHint: 'linen_scare', dwellBase: 1.75, doorway: true },
      { x: 11.9, z: 3.7, room: 'linen', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: 10.4, z: 3.7, room: 'archive_passage', actionHint: 'walk', dwellBase: 0.06, doorway: true },
      { x: 9.15, z: 3.7, room: 'archive_passage', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    );
  }

  // 9. Archive Passage Auto-Opening Security Door #2 (X = 9.15, Z = 2.0) — unlocks after all prior tasks & exploration!
  pts.push(
    { x: 9.15, z: 2.85, room: 'archive_passage', actionHint: 'archive_unlock_check', dwellBase: 0.45, doorway: true },
    { x: 9.15, z: 2.0, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },

    // 10. Accident Archive Room Finale
    { x: 9.25, z: -0.25, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 10.8, z: -0.5, room: 'archive', actionHint: 'archive_finale', dwellBase: 3.2 },
    { x: 12.6, z: -0.5, room: 'archive', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    { x: 12.6, z: -4.2, room: 'archive', actionHint: 'walk', dwellBase: 0.06, doorway: true },

    // 11. Archive Rear Exit -> Bent U-Bend Exit Corridor -> Hospital Exit Portal (15.25, -1.65)
    { x: 14.0, z: -4.2, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.06, doorway: true },
    { x: 17.65, z: -4.2, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 17.65, z: 0.25, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 15.25, z: 0.25, room: 'exit_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 15.25, z: -1.65, room: 'exit_corridor', actionHint: 'portal_teleport', dwellBase: 0.45, doorway: true },

    // 12. Emerge from Color-Matched Far-Left Hub Return Portal (-12.55, 21.0) -> Walk out of Hub
    { x: -10.2, z: 21.6, room: 'hub', actionHint: 'walk', dwellBase: 0.08 },
    { x: -6.2, z: 23.0, room: 'hub', actionHint: 'walk', dwellBase: 0.08 },
    { x: -3.2, z: 24.4, room: 'hub', actionHint: 'walk', dwellBase: 0.2, doorway: true },
    { x: -3.2, z: 26.9, room: 'hub', actionHint: 'exit', dwellBase: 0.3 },
  );

  return pts;
}

export const UPGRADE_CATALOG: UpgradeDef[] = [
  // === 氛圍類 (Atmosphere) ===
  {
    id: 'atmo_lighting',
    name: '冷綠日光燈與明暗分層',
    category: 'atmosphere',
    cost: 480,
    description: '調整主走廊冷綠螢光與檔案室暖黃檯燈反差，強化 1980 年代醫院壓迫感。',
    effectSummary: '氛圍 +14 · 驚嚇 +3',
    requires: [],
    atmosphereDelta: 14,
    scareDelta: 3,
    guidanceDelta: 2,
  },
  {
    id: 'atmo_fog_1',
    name: '貼地薄霧系統 I',
    category: 'atmosphere',
    cost: 620,
    description: '於主走廊與重症室加裝低壓冷霧出口，營造貼地流動的潮濕白霧。',
    effectSummary: '氛圍 +16 · 霧氣等級 +1',
    requires: [],
    atmosphereDelta: 16,
    scareDelta: 4,
    guidanceDelta: 0,
    fogDelta: 1,
  },
  {
    id: 'atmo_audio',
    name: '館內殘響廣播與錄音系統',
    category: 'atmosphere',
    cost: 760,
    description: '增設舊式醫院壁掛喇叭，於走廊與病房定時播放當年廣播殘響與遠處腳步聲。',
    effectSummary: '氛圍 +18 · 驚嚇 +6',
    requires: ['atmo_lighting'],
    atmosphereDelta: 18,
    scareDelta: 6,
    guidanceDelta: 2,
  },
  {
    id: 'atmo_fog_2',
    name: '貼地薄霧系統 II（全館連動）',
    category: 'atmosphere',
    cost: 1150,
    description: '將薄霧系統連動事故檔案室錄音進度，隨劇情起伏緩慢湧升與退散。',
    effectSummary: '氛圍 +22 · 霧氣等級 +1 · 驚嚇 +5',
    requires: ['atmo_fog_1', 'atmo_audio'],
    atmosphereDelta: 22,
    scareDelta: 5,
    guidanceDelta: 0,
    fogDelta: 1,
  },
  {
    id: 'atmo_wear',
    name: '中度老舊陳設與病歷細節',
    category: 'atmosphere',
    cost: 920,
    description: '擴充散落病歷、遺留拖鞋、護士帽與鏽蝕水漬，大幅提升探索代入感。',
    effectSummary: '氛圍 +20 · 引導 +4 · 單團上限 +1',
    requires: ['atmo_lighting'],
    atmosphereDelta: 20,
    scareDelta: 2,
    guidanceDelta: 4,
    capacityBonus: 1,
  },

  // === 驚嚇機關類 (Scare Mechanisms) ===
  {
    id: 'scare_wheelchair',
    name: '走廊輪椅滑動機構升級',
    category: 'scare',
    cost: 550,
    description: '改良主走廊隱蔽軌道，讓輪椅在遊客經過死角時無聲滑出並附帶金屬摩擦聲。',
    effectSummary: '驚嚇 +16 · 氛圍 +5',
    requires: [],
    atmosphereDelta: 5,
    scareDelta: 16,
    guidanceDelta: 0,
  },
  {
    id: 'scare_icu_monitor',
    name: '重症監護儀突發作響',
    category: 'scare',
    cost: 780,
    description: '重症隔離房心電圖波形會在遊客貼近觀察窗時驟停並響起尖銳長音，無需跳臉即具壓迫。',
    effectSummary: '驚嚇 +14 · 氛圍 +12',
    requires: ['scare_wheelchair'],
    atmosphereDelta: 12,
    scareDelta: 14,
    guidanceDelta: 0,
  },
  {
    id: 'scare_linen_room',
    name: '解鎖側房：雜物間 / 布草房',
    category: 'scare',
    cost: 1200,
    description: '打通主走廊東側窄道側房，設置床單推車與堆疊布料窄通道，延長動線體驗。',
    effectSummary: '解鎖布草房 · 驚嚇 +12 · 氛圍 +14 · 單團上限 +1',
    requires: ['scare_wheelchair'],
    atmosphereDelta: 14,
    scareDelta: 12,
    guidanceDelta: -4,
    capacityBonus: 1,
    unlocksRoom: 'linen',
  },
  {
    id: 'scare_linen_popup',
    name: '布草房機械躲藏跳臉點',
    category: 'scare',
    cost: 1380,
    description: '於堆疊布團後方安裝高速彈出機械機關，在狹窄無法轉身的通道中精準觸發。',
    effectSummary: '驚嚇 +22 · 氛圍 +6',
    requires: ['scare_linen_room'],
    atmosphereDelta: 6,
    scareDelta: 22,
    guidanceDelta: 0,
  },
  {
    id: 'scare_archive_flash',
    name: '檔案室終段閃光與黑影演出',
    category: 'scare',
    cost: 1550,
    description: '當錄音帶播至翻轉結尾時觸發冷白爆閃與背光黑影，營造「仍有人在現場」的收尾張力。',
    effectSummary: '驚嚇 +20 · 氛圍 +18',
    requires: ['scare_icu_monitor', 'atmo_audio'],
    atmosphereDelta: 18,
    scareDelta: 20,
    guidanceDelta: 2,
  },

  // === 解謎 / 引導類 (Puzzle & Guidance) ===
  {
    id: 'guide_corridor_signs',
    name: '走廊殘留指示牌與編號',
    category: 'puzzle',
    cost: 420,
    description: '補齊入口方向箭頭、病房門牌與出口反光標誌，明顯減少遊客在病房區迷路。',
    effectSummary: '引導 +16 · 氛圍 +4',
    requires: [],
    atmosphereDelta: 4,
    scareDelta: 0,
    guidanceDelta: 16,
  },
  {
    id: 'guide_pharmacy_hints',
    name: '藥劑室處方提示與燈號',
    category: 'puzzle',
    cost: 680,
    description: '優化配藥櫃抽屜編號與處方擺盤微光提示，降低兩段式必經謎題的卡關時間。',
    effectSummary: '引導 +22 · 氛圍 +4',
    requires: ['guide_corridor_signs'],
    atmosphereDelta: 4,
    scareDelta: 0,
    guidanceDelta: 22,
  },
  {
    id: 'guide_medical_clues',
    name: '連貫病歷與線索標示',
    category: 'puzzle',
    cost: 950,
    description: '串聯大門廳登記冊、病房病歷與檔案室卷宗，讓探索型遊客能拼出當年封院真相。',
    effectSummary: '引導 +18 · 氛圍 +14',
    requires: ['guide_pharmacy_hints'],
    atmosphereDelta: 14,
    scareDelta: 2,
    guidanceDelta: 18,
  },
  {
    id: 'biz_souvenir',
    name: '出口紀念品與飲料販售台',
    category: 'puzzle',
    cost: 1100,
    description: '於檔案室後門出口增設周邊販售櫃台（醫院紀念參觀證、壓驚熱飲），開拓中期副業營收。',
    effectSummary: '解鎖周邊販售收入 · 引導 +4',
    requires: ['guide_corridor_signs'],
    atmosphereDelta: 2,
    scareDelta: 0,
    guidanceDelta: 4,
    unlocksSouvenir: true,
  },
  {
    id: 'biz_charter',
    name: '夜間團體包場預約制',
    category: 'puzzle',
    cost: 2400,
    description: '開放高單價團體包場與專屬紀念錄音體驗，需館內硬體與口碑成熟後方能穩定接單。',
    effectSummary: '解鎖高門檻包場收入 · 單團上限 +1',
    requires: ['biz_souvenir', 'guide_medical_clues'],
    atmosphereDelta: 6,
    scareDelta: 4,
    guidanceDelta: 6,
    capacityBonus: 1,
    unlocksCharter: true,
  },

  // === 特殊升級（事件 / 彩蛋觸發，保留三槽位） ===
  {
    id: 'special_hidden_room',
    name: '隱藏房間：機密標本室',
    category: 'special',
    cost: 1600,
    description: '解鎖藥劑室後方隱蔽封閉隔間，陳列混濁液體標本瓶與失蹤病患紀錄。',
    effectSummary: '解鎖隱藏房 · 氛圍 +24 · 驚嚇 +14',
    requires: [],
    isSpecial: true,
    specialHint: '營運達第 3 場次後，於隨機發現事件中觸發彩蛋解鎖。',
    atmosphereDelta: 24,
    scareDelta: 14,
    guidanceDelta: 4,
    unlocksRoom: 'hidden',
  },
  {
    id: 'special_hidden_tape',
    name: '隱藏劇情錄音帶：04號手術室',
    category: 'special',
    cost: 1350,
    description: '替換檔案室尾段母帶，揭露封院當晚實驗室仍有人滯留的完整翻轉細節。',
    effectSummary: '氛圍 +26 · 驚嚇 +10 · 評價上限提升',
    requires: [],
    isSpecial: true,
    specialHint: '口碑達 58 以上時，於遊客探索事件中尋獲隱藏錄音帶。',
    atmosphereDelta: 26,
    scareDelta: 10,
    guidanceDelta: 6,
  },
  {
    id: 'special_ultimate_rig',
    name: '壓軸終極機關：全館瞬斷與急救床衝擊',
    category: 'special',
    cost: 2200,
    description: '第一館招牌機械裝置：全館冷綠日光燈同步瞬滅三秒，並觸發連環氣動與聲光演出。',
    effectSummary: '驚嚇 +28 · 氛圍 +24 · 霧氣等級 +1',
    requires: [],
    isSpecial: true,
    specialHint: '口碑達 72 以上且已解鎖布草房後，由事件解鎖研發圖紙。',
    atmosphereDelta: 24,
    scareDelta: 28,
    guidanceDelta: 4,
    fogDelta: 1,
  },

  // === v0.7 停屍間專屬升級 (Morgue Wing) ===
  {
    id: 'morgue_cabinet_pop',
    venueTheme: 'morgue',
    name: '氣動停屍櫃自動彈開機構',
    category: 'scare',
    cost: 1450,
    description: '於冷凍停屍櫃廳加裝靜音氣缸，當遊客靠近 07 號不鏽鋼門板時猛然彈出滑軌。',
    effectSummary: '停屍間 驚嚇 +22 · 氛圍 +10',
    requires: [],
    atmosphereDelta: 10,
    scareDelta: 22,
    guidanceDelta: 0,
  },
  {
    id: 'morgue_cold_mist',
    venueTheme: 'morgue',
    name: '零下冷庫液態氮白霧閥',
    category: 'atmosphere',
    cost: 1680,
    description: '讓零下冷庫與解剖主室的地面結霜管線定時噴湧厚重低溫冷霧，強化冰藍反光壓迫感。',
    effectSummary: '停屍間 氛圍 +24 · 霧氣等級 +1 · 單團上限 +1',
    requires: ['morgue_cabinet_pop'],
    atmosphereDelta: 24,
    scareDelta: 8,
    guidanceDelta: 2,
    fogDelta: 1,
    capacityBonus: 1,
  },
  {
    id: 'morgue_autopsy_strobe',
    venueTheme: 'morgue',
    name: '法醫無影燈頻閃與冷櫃編號引導',
    category: 'puzzle',
    cost: 1320,
    description: '結合無影燈節奏頻閃與冰櫃遺失編號線索，讓客團流暢推進至無名密庫。',
    effectSummary: '停屍間 引導 +24 · 氛圍 +10',
    requires: [],
    atmosphereDelta: 10,
    scareDelta: 6,
    guidanceDelta: 24,
  },

  // === v0.7 古宅深院專屬升級 (Manor) ===
  {
    id: 'manor_candle_blackout',
    venueTheme: 'manor',
    name: '祠堂油燈連環熄滅裝置',
    category: 'atmosphere',
    cost: 1750,
    description: '以隱蔽電磁閥連動中堂祠堂與長廊油燈，依客團腳步由遠而近逐盞熄滅。',
    effectSummary: '古宅 氛圍 +26 · 驚嚇 +12',
    requires: [],
    atmosphereDelta: 26,
    scareDelta: 12,
    guidanceDelta: 2,
  },
  {
    id: 'manor_study_cipher',
    venueTheme: 'manor',
    name: '西廂書齋機關密碼鎖優化',
    category: 'puzzle',
    cost: 1580,
    description: '於古籍書齋與茶室增設微光竹簡提示與族譜對照，顯著提升密室解謎流暢度。',
    effectSummary: '古宅 引導 +26 · 氛圍 +12 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 12,
    scareDelta: 2,
    guidanceDelta: 26,
    capacityBonus: 1,
  },
  {
    id: 'manor_screen_shift',
    venueTheme: 'manor',
    name: '藏寶室摺疊屏風暗軌移位',
    category: 'scare',
    cost: 2100,
    description: '中堂與藏寶密室的深檀木屏風在遊客轉身時無聲橫移，露出背後人影與機關暗門。',
    effectSummary: '古宅 驚嚇 +24 · 氛圍 +16',
    requires: ['manor_candle_blackout'],
    atmosphereDelta: 16,
    scareDelta: 24,
    guidanceDelta: 4,
  },

  // === v0.7 地下實驗室專屬升級 (Lab) ===
  {
    id: 'lab_tank_surge',
    venueTheme: 'lab',
    name: '培養槽液壓震動與敲擊機構',
    category: 'scare',
    cost: 2250,
    description: '六座培養液主槽內建低頻衝擊器與氣泡湧升閥，營造樣本甦醒拍打玻璃的臨場感。',
    effectSummary: '實驗室 驚嚇 +26 · 氛圍 +14',
    requires: [],
    atmosphereDelta: 14,
    scareDelta: 26,
    guidanceDelta: 0,
  },
  {
    id: 'lab_bio_alarm',
    venueTheme: 'lab',
    name: '生化隔離警報與氣閘蒸氣幕',
    category: 'atmosphere',
    cost: 2480,
    description: '中央監控室與生化離心室連動紅光警示燈與高壓蒸氣幕，啟動全區封鎖演繹。',
    effectSummary: '實驗室 氛圍 +28 · 驚嚇 +14 · 霧氣等級 +1',
    requires: ['lab_tank_surge'],
    atmosphereDelta: 28,
    scareDelta: 14,
    guidanceDelta: 2,
    fogDelta: 1,
  },
  {
    id: 'lab_backstage_comms',
    venueTheme: 'lab',
    name: '演員後台動線與零號密室導引',
    category: 'puzzle',
    cost: 1960,
    description: '強化後台演員單向窺視孔與零號樣本室門禁終端指引，縮短解鎖延遲並提升容量。',
    effectSummary: '實驗室 引導 +26 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 8,
    scareDelta: 6,
    guidanceDelta: 26,
    capacityBonus: 1,
  },

  // === #06 荒廢老戲院專屬升級 (Cinema) ===
  {
    id: 'cinema_projector_ghost',
    venueTheme: 'cinema',
    name: '35mm 放映機靈異影格插入',
    category: 'atmosphere',
    cost: 2800,
    description: '於二樓膠捲放映室加入半透明靈異影格，在觀眾席大銀幕間歇浮現人影。',
    effectSummary: '老戲院 氛圍 +28 · 驚嚇 +16',
    requires: [],
    atmosphereDelta: 28,
    scareDelta: 16,
    guidanceDelta: 2,
  },
  {
    id: 'cinema_seat_pop',
    venueTheme: 'cinema',
    name: '觀眾席暗紅絨布椅氣動彈起',
    category: 'scare',
    cost: 3200,
    description: '讓階梯觀眾席空椅隨客團腳步依序自動翻落並伴隨腳底氣壓噴氣。',
    effectSummary: '老戲院 驚嚇 +28 · 氛圍 +12',
    requires: ['cinema_projector_ghost'],
    atmosphereDelta: 12,
    scareDelta: 28,
    guidanceDelta: 0,
  },
  {
    id: 'cinema_stage_finale',
    venueTheme: 'cinema',
    name: '大舞台紅幕驟落與聚光燈追焦',
    category: 'puzzle',
    cost: 2950,
    description: '終段舞台聚光燈精準引導客團解開樂池暗門，完成戲劇化謝幕。',
    effectSummary: '老戲院 引導 +26 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 10,
    scareDelta: 10,
    guidanceDelta: 26,
    capacityBonus: 1,
  },

  // === v6.2 全五館高階旗艦硬體與機關升級（共 10 項） ===
  {
    id: 'hosp_elevator_drop',
    venueTheme: 'hospital',
    name: '失控電梯井低頻失重艙',
    category: 'scare',
    cost: 1650,
    description: '在舊院梯間加裝氣壓震動地板與斷纜聲效，瞬間營造電梯急墜錯覺。',
    effectSummary: '醫院 驚嚇 +26 · 氛圍 +18 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 18,
    scareDelta: 26,
    guidanceDelta: 4,
    capacityBonus: 1,
  },
  {
    id: 'hosp_x_ray_hallway',
    venueTheme: 'hospital',
    name: '舊式 X 光片懸吊幻影長廊',
    category: 'atmosphere',
    cost: 1420,
    description: '走廊兩側背光燈箱隨客團腳步依序點亮，顯現異常骨骼與動線線索。',
    effectSummary: '醫院 氛圍 +24 · 引導 +14',
    requires: [],
    atmosphereDelta: 24,
    scareDelta: 8,
    guidanceDelta: 14,
  },
  {
    id: 'manor_well_echo',
    venueTheme: 'manor',
    name: '古井紅繩迴音與濕冷霧湧',
    category: 'atmosphere',
    cost: 2350,
    description: '天井石井投射幽綠水波與遠處戲腔迴音，並釋放貼地低溫冷霧。',
    effectSummary: '古宅 氛圍 +26 · 驚嚇 +14 · 霧氣等級 +1',
    requires: [],
    atmosphereDelta: 26,
    scareDelta: 14,
    guidanceDelta: 4,
    fogDelta: 1,
  },
  {
    id: 'manor_bride_sedan',
    venueTheme: 'manor',
    name: '八抬紅花轎自動掀簾機關',
    category: 'scare',
    cost: 2680,
    description: '中堂雕花紅轎於遊客回頭瞬間無風劇晃並自動掀簾，引爆尖叫高點。',
    effectSummary: '古宅 驚嚇 +28 · 氛圍 +14 · 單團上限 +1',
    requires: ['manor_well_echo'],
    atmosphereDelta: 14,
    scareDelta: 28,
    guidanceDelta: 4,
    capacityBonus: 1,
  },
  {
    id: 'lab_cryo_breach',
    venueTheme: 'lab',
    name: '液態氮冷凍艙爆裂白霧牆',
    category: 'scare',
    cost: 2850,
    description: '模擬低溫封存管線破裂，瞬間噴出安全白霧幕與緊急泄壓蜂鳴。',
    effectSummary: '實驗室 驚嚇 +28 · 氛圍 +16 · 霧氣等級 +1',
    requires: [],
    atmosphereDelta: 16,
    scareDelta: 28,
    guidanceDelta: 4,
    fogDelta: 1,
  },
  {
    id: 'lab_hologram_ai',
    venueTheme: 'lab',
    name: '失控全息主腦紅色導引矩陣',
    category: 'puzzle',
    cost: 2400,
    description: '懸浮全息投影介面動態提示逃生密碼與門禁節點，同時擴增容納人數。',
    effectSummary: '實驗室 引導 +28 · 氛圍 +14 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 14,
    scareDelta: 8,
    guidanceDelta: 28,
    capacityBonus: 1,
  },
  {
    id: 'morgue_gurney_roll',
    venueTheme: 'morgue',
    name: '不鏽鋼推床自動滑軌攔截',
    category: 'scare',
    cost: 2150,
    description: '在暗燈閃爍瞬間驅動地埋磁軌，讓空推床滑出走廊中央製造壓迫感。',
    effectSummary: '停屍間 驚嚇 +26 · 氛圍 +12',
    requires: [],
    atmosphereDelta: 12,
    scareDelta: 26,
    guidanceDelta: 2,
  },
  {
    id: 'morgue_frost_lantern',
    venueTheme: 'morgue',
    name: '停屍櫃編號藍光冷霧導引',
    category: 'puzzle',
    cost: 1880,
    description: '冰櫃銅牌依線索順序亮起幽藍微光，明確引導解謎並提升承載量。',
    effectSummary: '停屍間 引導 +26 · 氛圍 +16 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 16,
    scareDelta: 6,
    guidanceDelta: 26,
    capacityBonus: 1,
  },
  {
    id: 'cinema_balcony_shadow',
    venueTheme: 'cinema',
    name: '二樓包廂無頭看客追光投影',
    category: 'atmosphere',
    cost: 3450,
    description: '在閃電與老膠捲雜訊聲中，二樓空包廂浮現齊聲鼓掌的詭異剪影。',
    effectSummary: '老戲院 氛圍 +30 · 驚嚇 +18',
    requires: [],
    atmosphereDelta: 30,
    scareDelta: 18,
    guidanceDelta: 4,
  },
  {
    id: 'cinema_trapdoor_smoke',
    venueTheme: 'cinema',
    name: '舞台活門乾冰漩渦與交響驚雷',
    category: 'scare',
    cost: 3800,
    description: '樂池活門連動環繞劇院音響與漩渦乾冰，打造壓軸沉浸謝幕高潮。',
    effectSummary: '老戲院 驚嚇 +32 · 引導 +14 · 單團上限 +1',
    requires: ['cinema_balcony_shadow'],
    atmosphereDelta: 16,
    scareDelta: 32,
    guidanceDelta: 14,
    capacityBonus: 1,
  },

  // === v7.0 廢棄地鐵站專屬升級 (Subway, 5 項) ===
  {
    id: 'subway_ghost_headlights',
    venueTheme: 'subway',
    name: '幽靈末班車頭燈暴閃與氣笛長鳴',
    category: 'scare',
    cost: 3400,
    description: '停靠月台的廢棄列車雙頭燈在暗燈瞬間刺眼點亮，並同步爆發低頻氣笛震波。',
    effectSummary: '地鐵站 驚嚇 +30 · 氛圍 +18',
    requires: [],
    atmosphereDelta: 18,
    scareDelta: 30,
    guidanceDelta: 2,
  },
  {
    id: 'subway_door_pinch',
    venueTheme: 'subway',
    name: '車廂氣動門突襲夾閉機關',
    category: 'scare',
    cost: 3900,
    description: '滑動車門與車廂頂燈同步閃爍急閉，營造被困在午夜幽靈列車內的窒息感。',
    effectSummary: '地鐵站 驚嚇 +32 · 氛圍 +14 · 單團上限 +1',
    requires: ['subway_ghost_headlights'],
    atmosphereDelta: 14,
    scareDelta: 32,
    guidanceDelta: 4,
    capacityBonus: 1,
  },
  {
    id: 'subway_broadcast_static',
    venueTheme: 'subway',
    name: '站內失真報站廣播與月台導引燈',
    category: 'puzzle',
    cost: 3250,
    description: '老舊站內廣播播報詭異站名並點亮地面黃條導引箭頭，大幅降低迷路率並提升容量。',
    effectSummary: '地鐵站 引導 +30 · 氛圍 +18 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 18,
    scareDelta: 8,
    guidanceDelta: 30,
    capacityBonus: 1,
  },
  {
    id: 'subway_tunnel_wind',
    venueTheme: 'subway',
    name: '深軌隧道高壓列車過站風牆',
    category: 'atmosphere',
    cost: 4100,
    description: '隱藏式工業鼓風機模擬幽靈特快車呼嘯而過的強風與隧道塵霧。',
    effectSummary: '地鐵站 氛圍 +32 · 驚嚇 +16 · 霧氣等級 +1',
    requires: [],
    atmosphereDelta: 32,
    scareDelta: 16,
    guidanceDelta: 4,
    fogDelta: 1,
  },
  {
    id: 'subway_dispatch_override',
    venueTheme: 'subway',
    name: '行控室紅光號誌全區封鎖劇本',
    category: 'puzzle',
    cost: 4600,
    description: '客團必須在行控台拉下緊急轉轍拉桿解除紅燈封鎖，解開最終逃生折返門。',
    effectSummary: '地鐵站 引導 +28 · 驚嚇 +22 · 單團上限 +1',
    requires: ['subway_broadcast_static'],
    atmosphereDelta: 16,
    scareDelta: 22,
    guidanceDelta: 28,
    capacityBonus: 1,
  },

  // === v10.0 沉沒深海郵輪專屬升級 (Cruise, 5 項) ===
  {
    id: 'cruise_sonar_ping',
    venueTheme: 'cruise',
    name: '深海聲納低頻脈衝與舷窗巨影',
    category: 'atmosphere',
    cost: 4200,
    description: '全艦舷窗隨聲納回波同步掠過深海巨獸剪影，營造極致海底壓迫氛圍。',
    effectSummary: '郵輪 氛圍 +34 · 驚嚇 +18',
    requires: [],
    atmosphereDelta: 34,
    scareDelta: 18,
    guidanceDelta: 4,
  },
  {
    id: 'cruise_chandelier_drop',
    venueTheme: 'cruise',
    name: '大宴會廳水晶吊燈急降懸停機關',
    category: 'scare',
    cost: 4800,
    description: '鋼索伺服控制華麗水晶吊燈在遊客頭頂上方 2 公尺處瞬間急停爆閃。',
    effectSummary: '郵輪 驚嚇 +36 · 氛圍 +18 · 單團上限 +1',
    requires: ['cruise_sonar_ping'],
    atmosphereDelta: 18,
    scareDelta: 36,
    guidanceDelta: 4,
    capacityBonus: 1,
  },
  {
    id: 'cruise_tilt_corridor',
    venueTheme: 'cruise',
    name: '12 度視覺錯覺傾斜艙道與導引扶手',
    category: 'puzzle',
    cost: 4100,
    description: '結合斜角艙壁與發光黃銅扶手，強化沉船臨場感同時精準引導行進動線。',
    effectSummary: '郵輪 引導 +34 · 氛圍 +18 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 18,
    scareDelta: 10,
    guidanceDelta: 34,
    capacityBonus: 1,
  },
  {
    id: 'cruise_boiler_steam',
    venueTheme: 'cruise',
    name: '鍋爐輪機室高壓安全蒸氣爆鳴幕',
    category: 'scare',
    cost: 5200,
    description: '雙座巨型鍋爐連動安全氣霧噴嘴與紅橙警示火光，製造機艙失壓高潮。',
    effectSummary: '郵輪 驚嚇 +34 · 氛圍 +20 · 霧氣等級 +1',
    requires: [],
    atmosphereDelta: 20,
    scareDelta: 34,
    guidanceDelta: 4,
    fogDelta: 1,
  },
  {
    id: 'cruise_bridge_mayday',
    venueTheme: 'cruise',
    name: '船長室求救無線電與全艦紅藍警報劇本',
    category: 'puzzle',
    cost: 5800,
    description: '客團於操舵室轉動黃銅船舵解開最終求救訊號，觸發深海傳送門緊急撤離。',
    effectSummary: '郵輪 引導 +32 · 驚嚇 +26 · 單團上限 +1',
    requires: ['cruise_tilt_corridor'],
    atmosphereDelta: 20,
    scareDelta: 26,
    guidanceDelta: 32,
    capacityBonus: 1,
  },

  // === v12.0 廢棄天文觀測塔專屬升級 (Observatory, 5 項) ===
  {
    id: 'obs_dome_split',
    venueTheme: 'observatory',
    name: '觀測穹頂裂縫星光驟降機關',
    category: 'atmosphere',
    cost: 5200,
    description: '穹頂金屬閘門緩緩開啟，投射出深紫星雲極光與異界低語回音。',
    effectSummary: '觀測塔 氛圍 +38 · 驚嚇 +20',
    requires: [],
    atmosphereDelta: 38,
    scareDelta: 20,
    guidanceDelta: 4,
  },
  {
    id: 'obs_orrery_spin',
    venueTheme: 'observatory',
    name: '巨型黃銅星象儀超速反轉系統',
    category: 'scare',
    cost: 5900,
    description: '中廳懸吊黃銅軌道突然逆向急轉並爆閃星火，營造時空錯亂壓迫感。',
    effectSummary: '觀測塔 驚嚇 +40 · 氛圍 +20 · 單團上限 +1',
    requires: ['obs_dome_split'],
    atmosphereDelta: 20,
    scareDelta: 40,
    guidanceDelta: 4,
    capacityBonus: 1,
  },
  {
    id: 'obs_star_chart_guide',
    venueTheme: 'observatory',
    name: '螢光星座地面導引圖譜',
    category: 'puzzle',
    cost: 5000,
    description: '黑曜石地面依星座連線依序點亮紫藍微光，精準引導客團解謎並擴大容納量。',
    effectSummary: '觀測塔 引導 +38 · 氛圍 +20 · 單團上限 +1',
    requires: [],
    atmosphereDelta: 20,
    scareDelta: 10,
    guidanceDelta: 38,
    capacityBonus: 1,
  },
  {
    id: 'obs_telescope_eye',
    venueTheme: 'observatory',
    name: '折射鏡目鏡深空凝視幻象',
    category: 'scare',
    cost: 6400,
    description: '客團靠近主望遠鏡目鏡瞬間觸發微投影巨瞳凝視與低頻重力震動。',
    effectSummary: '觀測塔 驚嚇 +38 · 氛圍 +22 · 霧氣等級 +1',
    requires: [],
    atmosphereDelta: 22,
    scareDelta: 38,
    guidanceDelta: 4,
    fogDelta: 1,
  },
  {
    id: 'obs_eclipse_finale',
    venueTheme: 'observatory',
    name: '全食日蝕黑幕與重力低頻謝幕',
    category: 'puzzle',
    cost: 7200,
    description: '客團對齊星象座標後觸發全場日蝕瞬間漆黑與星環開啟，完成壓軸撤離。',
    effectSummary: '觀測塔 引導 +36 · 驚嚇 +30 · 單團上限 +1',
    requires: ['obs_star_chart_guide'],
    atmosphereDelta: 24,
    scareDelta: 30,
    guidanceDelta: 36,
    capacityBonus: 1,
  },
];

export function getUpgradesForVenue(themeId: VenueThemeId): UpgradeDef[] {
  return UPGRADE_CATALOG.filter((u) => (u.venueTheme ?? 'hospital') === themeId);
}

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'ms_first_session',
    title: '首團順利離場',
    description: '完成第一場次接待並檢視場次結算單。',
    rewardCash: 350,
    check: (s) => s.sessionCount >= 1,
  },
  {
    id: 'ms_first_upgrade',
    title: '初試停工改裝',
    description: '利用空檔或停工完成任一項硬體或引導升級。',
    rewardCash: 400,
    check: (s) => asStringArray(s.purchasedUpgrades).length >= 1,
  },
  {
    id: 'ms_unlock_linen',
    title: '擴建窄道側房',
    description: '解鎖「雜物間 / 布草房」，打造高壓狹窄動線。',
    rewardCash: 650,
    check: (s) => asStringArray(s.purchasedUpgrades).includes('scare_linen_room'),
  },
  {
    id: 'ms_rep_60',
    title: '口碑口耳相傳',
    description: '將「廢棄醫院」口碑提升至 60 以上。',
    rewardCash: 800,
    check: (s) => s.reputation >= 60,
  },
  {
    id: 'ms_souvenir',
    title: '開拓周邊副業',
    description: '建置出口紀念品與飲料販售台，建立多元金錢循環。',
    rewardCash: 900,
    check: (s) => asStringArray(s.purchasedUpgrades).includes('biz_souvenir'),
  },
  {
    id: 'ms_brand_ready',
    title: '連鎖品牌門檻達成',
    description: '現金達 $5,000 且口碑達 78，具備籌建第二主題館資格。',
    rewardCash: 1500,
    check: (s) => s.cash >= 5000 && s.reputation >= 78,
  },
  {
    id: 'ms_hire_staff',
    title: '組建夜間演藝與技師團隊',
    description: '招募首位驚嚇演員或設備技師並投入分館執勤。',
    rewardCash: 550,
    check: (s) => (s.staff?.length ?? 0) >= 1,
  },
  {
    id: 'ms_expansion_upgrade',
    title: '分館機關全面升級',
    description: '於停屍間、古宅深院或地下實驗室安裝任一項專屬升級。',
    rewardCash: 1200,
    check: (s) =>
      asStringArray(s.purchasedUpgrades).some((id) =>
        id.startsWith('morgue_') || id.startsWith('manor_') || id.startsWith('lab_'),
      ),
  },
];

// v6.2: Append high-tier speed & upgrade milestones
MILESTONES.push(
  {
    id: 'milestone_upgrade_collector',
    title: '旗艦硬體收藏家',
    description: '累計安裝 18 項以上場館專屬硬體或機關升級。',
    rewardCash: 3500,
    check: (state) => asStringArray(state.purchasedUpgrades).length >= 18,
  },
  {
    id: 'milestone_tech_pioneer',
    title: '跨館科技先驅',
    description: '於營運研發中心完成 8 項以上永久科技。',
    rewardCash: 4500,
    check: (state) => (state.researchedTechs?.length ?? 0) >= 8,
  },
  {
    id: 'milestone_hyper_operator',
    title: '超頻營運總監',
    description: '累計完成 50 場沉浸式演出場次。',
    rewardCash: 6000,
    check: (state) => state.sessionCount >= 50,
  },
  {
    id: 'milestone_six_venues',
    title: '六維驚魂帝國',
    description: '解鎖並同時營運全數 6 座空間折疊主題館（含 06 廢棄地鐵站）。',
    rewardCash: 10000,
    check: (state) => (state.unlockedVenues?.length ?? 1) >= 6,
  },
  {
    id: 'milestone_subway_master',
    title: '末班車總站長',
    description: '為 06 廢棄地鐵站安裝 3 項以上專屬硬體升級。',
    rewardCash: 5000,
    check: (state) =>
      asStringArray(state.purchasedUpgrades).filter((id) => id.startsWith('subway_')).length >= 3,
  },
  {
    id: 'milestone_first_ascension',
    title: '跨維度品牌重生',
    description: '於二周目轉生殿堂完成首次品牌轉生並領取驚魂星塵。',
    rewardCash: 8000,
    check: (state) => (state.v9?.ascensionCount ?? 0) >= 1,
  },
  {
    id: 'milestone_global_rank_one',
    title: '全球驚魂帝國霸主',
    description: '於全球驚魂集團排行榜超越全部 8 大跨國集團登頂第 1 名。',
    rewardCash: 25000,
    check: (state) => (state.v9?.claimedRivalIds?.length ?? 0) >= 8,
  },
  {
    id: 'milestone_seven_wonders',
    title: '七維驚魂傳奇',
    description: '解鎖並同時營運全數 7 座空間折疊主題館（含 07 沉沒深海郵輪）。',
    rewardCash: 20000,
    check: (state) => (state.unlockedVenues?.length ?? 1) >= 7,
  },
  {
    id: 'milestone_abyss_captain',
    title: '深海幽靈艦長',
    description: '為 07 沉沒深海郵輪安裝 3 項以上專屬硬體升級。',
    rewardCash: 8000,
    check: (state) =>
      asStringArray(state.purchasedUpgrades).filter((id) => id.startsWith('cruise_')).length >= 3,
  },
  {
    id: 'milestone_scenario_creator',
    title: '鬼屋總導演',
    description: '於劇本工坊建立並啟用專屬自訂驚魂劇本。',
    rewardCash: 6000,
    check: (state) => Boolean(state.v11?.activeScenarioId),
  },
  {
    id: 'milestone_hyper_1024',
    title: '時間奇點掌控者',
    description: '於 1024x 超維倍速下累計完成 100 場沉浸演出。',
    rewardCash: 15000,
    check: (state) => state.sessionCount >= 100 && state.speedMultiplier >= 1024,
  },
  {
    id: 'milestone_eight_realms',
    title: '八維星界霸主',
    description: '解鎖並同時營運全數 8 座空間折疊主題館（含 08 廢棄天文觀測塔）。',
    rewardCash: 35000,
    check: (state) => (state.unlockedVenues?.length ?? 1) >= 8,
  },
  {
    id: 'milestone_stargazer',
    title: '深空觀測長',
    description: '為 08 廢棄天文觀測塔安裝 3 項以上專屬硬體升級。',
    rewardCash: 12000,
    check: (state) =>
      asStringArray(state.purchasedUpgrades).filter((id) => id.startsWith('obs_')).length >= 3,
  },
  {
    id: 'ms_v20_vip_pass',
    title: '多翼聯票大亨',
    description: '升級多翼 VIP 聯票並累計完成 25 次跨翼轉換加購。',
    rewardCash: 3500,
    check: (state) =>
      (state.multiplexVipPassLevel ?? 0) >= 1 && (state.vipPassConversions ?? 0) >= 25,
  },
  {
    id: 'ms_v20_escort_master',
    title: '零迷航金牌導覽',
    description: '將大廳領路帶位員升至 Lv.3 並完成 10 場以上營運結算。',
    rewardCash: 2800,
    check: (state) =>
      (state.usherEscortLevel ?? 0) >= 3 && state.sessionCount >= 10,
  },
);

export const EXPANSION_BLUEPRINTS: ExpansionVenueDef[] = [
  {
    id: 'venue_hospital',
    themeId: 'hospital',
    cameraPresetId: 'overview',
    name: '第一館：廢棄醫院',
    orientation: '平衡偏恐怖 · 機械機關為主',
    paletteDesc: '冷綠螢光燈、局部暖黃檯燈、貼地薄霧',
    requiredCash: 0,
    requiredReputation: 0,
    passiveRevenueBonus: 0,
    reputationBonus: 0,
    summary: '1980 年代封院事故殘留現場，線性主走廊串聯病房、藥劑室必經謎題、布草房與檔案室終點。',
    statusLabel: '營運中',
  },
  {
    id: 'venue_morgue_wing',
    themeId: 'morgue',
    cameraPresetId: 'overview',
    name: '第一館擴充槽位：停屍間 / 高壓翼',
    orientation: '高壓恐怖擴建 · 8 房獨立低溫動線',
    paletteDesc: '低溫冰藍金屬反光、重度貼地冷霧',
    requiredCash: 4500,
    requiredReputation: 70,
    passiveRevenueBonus: 260,
    reputationBonus: 5,
    summary: '解封大廳 04 號冰藍折疊門並開啟獨立 8 房停屍間高壓翼（冷凍停屍櫃廳、雙解剖台主室、零下冷庫與無名密庫），解鎖後將持續獨立營運接客。',
    statusLabel: '後期規劃',
  },
  {
    id: 'venue_manor',
    themeId: 'manor',
    cameraPresetId: 'overview',
    name: '第二主題館：古宅深院',
    orientation: '密室逃脫取向 · 9 房重機關鏈與解謎',
    paletteDesc: '暖燭火與深檀木影、青石庭院薄煙',
    requiredCash: 6500,
    requiredReputation: 78,
    passiveRevenueBonus: 480,
    reputationBonus: 7,
    summary: '解封大廳 02 號琥珀折疊門並開啟 9 房古宅深院（青石古井前庭、西廂書齋、東廂茶室、中堂祠堂與機關藏寶密室），與第一館同步持續營運。',
    statusLabel: '籌備門檻',
  },
  {
    id: 'venue_lab',
    themeId: 'lab',
    cameraPresetId: 'overview',
    name: '第三主題館：地下實驗室',
    orientation: '高驚嚇鬼屋取向 · 9 房演員與機械雙動線',
    paletteDesc: '警示紅燈、不鏽鋼冷白光、氣閘蒸氣',
    requiredCash: 12000,
    requiredReputation: 88,
    passiveRevenueBonus: 820,
    reputationBonus: 9,
    summary: '解封大廳 03 號鋼藍折疊門並開啟 9 房地下實驗室（六座培養液體主槽廳、雙控制台、生化離心室、零號樣本密室與演員後台通道），全時並行接客。',
    statusLabel: '品牌階段',
  },
  {
    id: 'venue_cinema',
    themeId: 'cinema',
    cameraPresetId: 'overview',
    name: '第五主題館：荒廢老戲院',
    orientation: '大空間聲光劇院 · 售票廳、階梯觀眾席與舞台樂池',
    paletteDesc: '深緋紅絨布幕、35mm 放映機光束與舞臺聚光燈',
    requiredCash: 18000,
    requiredReputation: 92,
    passiveRevenueBonus: 1150,
    reputationBonus: 10,
    summary: '解封大廳 05 號深緋紅折疊門並開啟終局壓軸「荒廢老戲院」，結合膠捲放映室、暗紅觀眾席、後台化妝間與大舞台謝幕機關。',
    statusLabel: '終局地標',
  },
  {
    id: 'venue_subway',
    themeId: 'subway',
    cameraPresetId: 'overview',
    name: '第六主題館：廢棄地鐵站',
    orientation: '深層地下鐵道 · 驗票閘門、荒廢月台與幽靈末班車廂',
    paletteDesc: '冷冽電氣藍、潮濕水泥月台、警示黃條與深軌紅光號誌',
    requiredCash: 24000,
    requiredReputation: 95,
    passiveRevenueBonus: 1550,
    reputationBonus: 12,
    summary: '解封大廳 06 號電氣藍折疊門並開啟終極地下館「廢棄地鐵站」；若已集齊 3 件地鐵前導線索可自動折抵 $4,000 開發費。',
    statusLabel: '地下奇觀',
  },
  {
    id: 'venue_cruise',
    themeId: 'cruise',
    cameraPresetId: 'overview',
    name: '第七主題館：沉沒深海郵輪',
    orientation: '深海沉船巨構 · 傾斜甲板、大宴會廳、輪機室與船長艦橋',
    paletteDesc: '深海幽藍青光、黃銅舷窗、倒懸水晶吊燈與鍋爐赤橙蒸氣',
    requiredCash: 36000,
    requiredReputation: 97,
    passiveRevenueBonus: 2200,
    reputationBonus: 15,
    summary: '解封大廳 07 號深海青綠折疊門並開啟 v10.0 終極傳奇館「沉沒深海郵輪」，最高單價門票與震撼海底聲光演繹。',
    statusLabel: '深海傳奇',
  },
  {
    id: 'venue_observatory',
    themeId: 'observatory',
    cameraPresetId: 'overview',
    name: '第八主題館：廢棄天文觀測塔',
    orientation: '星象穹頂秘境 · 黃銅星象儀、古星圖廊與巨型折射望遠鏡',
    paletteDesc: '深邃星紫極光、黑曜石星座地坪、復古黃銅軌道與日蝕黑幕',
    requiredCash: 48000,
    requiredReputation: 98,
    passiveRevenueBonus: 3100,
    reputationBonus: 18,
    summary: '解封大廳 08 號星紫折疊門並開啟終極八號館「廢棄天文觀測塔」，全館最高 $650 旗艦票價與星際壓迫演出。',
    statusLabel: '星界巔峰',
  },
  {
    id: 'venue_amusement',
    themeId: 'amusement',
    cameraPresetId: 'overview',
    name: '第九主題館：廢棄遊樂園',
    orientation: '夜間荒園嘉年華 · 鏽蝕過山車、停擺旋轉木馬與錯位鏡迷宮',
    paletteDesc: '疲舊紫紅霓虹、褪色金欄杆、鏡面冷銀反光與貼地薄霧',
    requiredCash: 30000,
    requiredReputation: 94,
    passiveRevenueBonus: 1800,
    reputationBonus: 12,
    summary: '解封大廳 09 號紫紅折疊門並開啟「廢棄遊樂園」：鬼屋過山車、停擺旋轉木馬、鏡迷宮，以及跳樓機、小丑屋、殭屍列車、尖叫鬼屋等十項園內設施。',
    statusLabel: '荒園嘉年華',
  },
];

export const GUEST_NAMES = [
  '林宇軒',
  '陳思妤',
  '張凱翔',
  '王怡婷',
  '劉承翰',
  '黃品妍',
  '吳柏廷',
  '蔡佳穎',
  '許冠宇',
  '鄭雅文',
  '謝宗霖',
  '周子晴',
];

export const GUEST_SHIRT_PALETTE = [
  0x5b7a8c,
  0x8c5a5a,
  0x6e7d5a,
  0x8a7554,
  0x6b6082,
  0x4f7872,
];

export const GUEST_PANTS_PALETTE = [0x262b30, 0x2d2926, 0x1f2833, 0x2a2f2b];

// === v0.8 工作人員名錄（驚嚇演員與設備技師） ===
export const STAFF_ROSTER_CATALOG: StaffCatalogDef[] = [
  {
    id: 'staff_actor_lin',
    name: '林夜白',
    role: 'actor',
    title: '資深潛伏演員',
    hireCost: 650,
    salaryPerSession: 45,
    skill: 7,
    specialty: '擅長狹窄走廊無聲尾隨，驚嚇滿意度加成顯著',
  },
  {
    id: 'staff_actor_su',
    name: '蘇婉清',
    role: 'actor',
    title: '劇情演繹演員',
    hireCost: 820,
    salaryPerSession: 58,
    skill: 8,
    specialty: '熟悉古宅與檔案室反轉演出，同步提升氛圍與口碑',
  },
  {
    id: 'staff_actor_chen',
    name: '陳鐵面',
    role: 'actor',
    title: '後台突襲專家',
    hireCost: 1150,
    salaryPerSession: 75,
    skill: 9,
    specialty: '精通地下實驗室後台暗道與高壓節奏連擊',
  },
  {
    id: 'staff_tech_wu',
    name: '吳師傅',
    role: 'technician',
    title: '氣動機關技師',
    hireCost: 700,
    salaryPerSession: 40,
    skill: 7,
    specialty: '每場自動減緩分館設備耗損 55% 並降低維修成本',
  },
  {
    id: 'staff_tech_he',
    name: '何工',
    role: 'technician',
    title: '聲光系統工程師',
    hireCost: 1050,
    salaryPerSession: 62,
    skill: 9,
    specialty: '每場自動修復 +8% 耐久度並縮短中控台冷卻 25%',
  },
  {
    id: 'staff_actor_lin_sound',
    name: '林聲遠',
    role: 'actor',
    title: '高階音效演繹總監',
    hireCost: 1320,
    salaryPerSession: 82,
    skill: 9,
    specialty: '擅長空間聲場引導與低頻心理壓迫，顯著提升氛圍評分',
  },
  {
    id: 'staff_tech_hsu_ops',
    name: '許靜雯',
    role: 'technician',
    title: '資深場控總工程師',
    hireCost: 1480,
    salaryPerSession: 88,
    skill: 10,
    specialty: '全能型總控工程師，大幅穩定高壓機關與配電負荷',
  },
  {
    id: 'staff_actor_circus',
    name: '羅魅影',
    role: 'actor',
    title: '馬戲團伏線演員',
    hireCost: 980,
    salaryPerSession: 66,
    skill: 8,
    specialty: '擅長遊樂園小丑屋與旋轉杯埋伏演出，鏡迷宮錯位引導反應靈活',
  },
  {
    id: 'staff_tech_rides',
    name: '桂鐵輪',
    role: 'technician',
    title: '遊樂設施維修技師',
    hireCost: 920,
    salaryPerSession: 58,
    skill: 8,
    specialty: '負責過山車軌道、摩天輪吊艙與碰碰車電桿網格的緊急搶修',
  },
];

// === v0.9 客群細分與行銷檔期 ===
export const GUEST_SEGMENTS: Record<
  GuestSegmentId,
  {
    label: string;
    boldnessRange: [number, number];
    puzzleRange: [number, number];
    curiosityRange: [number, number];
    spendMultiplier: number;
  }
> = {
  standard: {
    label: '一般體驗團',
    boldnessRange: [0.35, 0.8],
    puzzleRange: [0.4, 0.85],
    curiosityRange: [0.35, 0.85],
    spendMultiplier: 1.0,
  },
  couple: {
    label: '膽小情侶團',
    boldnessRange: [0.2, 0.5],
    puzzleRange: [0.38, 0.72],
    curiosityRange: [0.55, 0.9],
    spendMultiplier: 1.12,
  },
  hardcore: {
    label: '硬核密室團',
    boldnessRange: [0.65, 0.98],
    puzzleRange: [0.72, 0.99],
    curiosityRange: [0.5, 0.85],
    spendMultiplier: 1.08,
  },
  explorer: {
    label: '劇情考據團',
    boldnessRange: [0.4, 0.78],
    puzzleRange: [0.55, 0.9],
    curiosityRange: [0.75, 0.99],
    spendMultiplier: 1.15,
  },
  influencer: {
    label: '實況探險團',
    boldnessRange: [0.3, 0.85],
    puzzleRange: [0.45, 0.82],
    curiosityRange: [0.7, 0.98],
    spendMultiplier: 1.22,
  },
  night_student: {
    label: '夜探學生團',
    boldnessRange: [0.25, 0.55],
    puzzleRange: [0.45, 0.8],
    curiosityRange: [0.7, 0.99],
    spendMultiplier: 0.9,
  },
  vip: {
    label: 'VIP 會員',
    boldnessRange: [0.4, 0.7],
    puzzleRange: [0.4, 0.8],
    curiosityRange: [0.5, 0.8],
    spendMultiplier: 1.25,
  },
  reporter: {
    label: '臥底記者',
    boldnessRange: [0.5, 0.8],
    puzzleRange: [0.5, 0.85],
    curiosityRange: [0.7, 0.95],
    spendMultiplier: 1.0,
  },
  medium: {
    label: '通靈靈媒',
    boldnessRange: [0.9, 1.0],
    puzzleRange: [0.4, 0.7],
    curiosityRange: [0.6, 0.9],
    spendMultiplier: 1.1,
  },
};

export const MARKETING_CAMPAIGNS: MarketingCampaignDef[] = [
  {
    id: 'none',
    name: '自然口碑營運',
    costPerSession: 0,
    reputationReq: 0,
    ticketDemandBonus: 0,
    extraGuests: 0,
    reputationGainBonus: 0,
    preferredSegment: 'standard',
    description: '無額外行銷費用，依自然口碑吸引一般遊客。',
  },
  {
    id: 'social_ads',
    name: '短影音夜場投放',
    costPerSession: 90,
    reputationReq: 0,
    ticketDemandBonus: 0.08,
    extraGuests: 1,
    reputationGainBonus: 0.5,
    preferredSegment: 'couple',
    description: '每場投入 $90 推播夜場花絮，穩定增加來客與情侶檔周邊消費。',
  },
  {
    id: 'ghost_month',
    name: '中元／萬聖限定檔期',
    costPerSession: 180,
    reputationReq: 45,
    ticketDemandBonus: 0.18,
    extraGuests: 2,
    reputationGainBonus: 1.2,
    preferredSegment: 'explorer',
    description: '節慶限定主題宣傳，大幅拉升客團人數與票價承受度。',
  },
  {
    id: 'influencer_collab',
    name: '恐怖實況主聯名探店',
    costPerSession: 260,
    reputationReq: 60,
    ticketDemandBonus: 0.22,
    extraGuests: 1,
    reputationGainBonus: 2.5,
    preferredSegment: 'influencer',
    description: '邀請高人氣實況主入館實測，口碑暴漲並帶動高單價周邊消費。',
  },
];

// === v0.8 二選一互動決策事件池 ===
export const INTERACTIVE_DECISION_EVENTS: Omit<InteractiveEventPrompt, 'venueTheme'>[] = [
  {
    id: 'dec_influencer_freebie',
    title: '突發提案：百萬探險頻道要求免費包場',
    description: '知名靈異實況團隊臨時聯絡，希望能免門票進場拍攝一集特別企劃，並承諾於影片置頂標註本館。',
    optionA: {
      id: 'a',
      label: '答應免費招待換曝光',
      summary: '現金 -$180（招待成本）· 口碑 +5 · 本場滿意度 +6',
      cashDelta: -180,
      reputationDelta: 5,
      satisfactionBonus: 6,
    },
    optionB: {
      id: 'b',
      label: '堅持標準包場報價',
      summary: '現金 +$320 · 口碑 +1',
      cashDelta: 320,
      reputationDelta: 1,
    },
  },
  {
    id: 'dec_rig_overheat',
    title: '中控警示：主氣壓機關過熱異音',
    description: '監控回報場內氣動閥溫度偏高，若不降載可能影響下一段驚嚇演出穩定度。',
    optionA: {
      id: 'a',
      label: '立即耗資緊急降溫檢修',
      summary: '現金 -$160 · 設備耐久 +22% · 口碑 +1',
      cashDelta: -160,
      reputationDelta: 1,
      durabilityDelta: 22,
    },
    optionB: {
      id: 'b',
      label: '撐完本場再行保養',
      summary: '現金 $0 · 設備耐久 -14% · 滿意度 +4（臨場真實感）',
      cashDelta: 0,
      reputationDelta: 0,
      durabilityDelta: -14,
      satisfactionBonus: 4,
    },
  },
  {
    id: 'dec_night_challenge',
    title: '客團提案：硬核玩家要求加開「無手電筒模式」',
    description: '本梯次進場的硬核密室老手願意加價，希望關掉主走廊半數引導燈挑戰極限模式。',
    optionA: {
      id: 'a',
      label: '承接加價極限場',
      summary: '現金 +$260 · 口碑 +3 · 設備耐久 -6%',
      cashDelta: 260,
      reputationDelta: 3,
      durabilityDelta: -6,
    },
    optionB: {
      id: 'b',
      label: '基於安全維持標準照明',
      summary: '現金 +$60 · 口碑 +1 · 滿意度 +3',
      cashDelta: 60,
      reputationDelta: 1,
      satisfactionBonus: 3,
    },
  },
  {
    id: 'dec_press_interview',
    title: '在地媒體採訪：邀請公開幕後機關設計',
    description: '城市生活誌記者想拍攝後台控制室與道具細節，這會提升知名度但也可能微幅劇透。',
    optionA: {
      id: 'a',
      label: '僅開放大廳與氛圍照拍攝',
      summary: '現金 +$120 · 口碑 +3',
      cashDelta: 120,
      reputationDelta: 3,
    },
    optionB: {
      id: 'b',
      label: '加碼舉辦幕後體驗售票活動',
      summary: '現金 +$420 · 口碑 +2 · 設備耐久 -8%',
      cashDelta: 420,
      reputationDelta: 2,
      durabilityDelta: -8,
    },
  },
];

// === v1.2 成就獎盃系統 (8 項成就) ===
export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_combo',
    title: '節奏大師',
    description: '於營運中控台達成 2 次以上連續手動驚嚇（x2 Combo）。',
    rewardCash: 300,
    check: (s) => (s.consoleState?.comboCount ?? 0) >= 2 || s.reports.some((r) => (r.manualComboPeak ?? 0) >= 2),
  },
  {
    id: 'ach_full_team',
    title: '鬼屋夢幻班底',
    description: '同時僱用至少 3 名驚嚇演員或設備技師。',
    rewardCash: 600,
    check: (s) => (s.staff?.length ?? 0) >= 3,
  },
  {
    id: 'ach_multi_venue',
    title: '空間折疊拓荒者',
    description: '解封至少 2 座主題場館同步營運。',
    rewardCash: 800,
    check: (s) => (s.unlockedVenues?.length ?? 1) >= 2,
  },
  {
    id: 'ach_all_venues',
    title: '四大驚魂帝國',
    description: '全數解封廢棄醫院、停屍間、古宅深院與地下實驗室。',
    rewardCash: 2500,
    check: (s) => (s.unlockedVenues?.length ?? 1) >= 4,
  },
  {
    id: 'ach_rep_90',
    title: '傳說級口碑',
    description: '將品牌口碑提升至 90/100 以上。',
    rewardCash: 1000,
    check: (s) => s.reputation >= 90,
  },
  {
    id: 'ach_total_20k',
    title: '驚嚇印鈔機',
    description: '累計總營收突破 $20,000。',
    rewardCash: 1200,
    check: (s) => s.totalEarned >= 20000,
  },
  {
    id: 'ach_10_upgrades',
    title: '硬體改裝狂人',
    description: '於各館累計安裝達 10 項硬體或機關升級。',
    rewardCash: 900,
    check: (s) => asStringArray(s.purchasedUpgrades).length >= 10,
  },
  {
    id: 'ach_contract_pro',
    title: '合約履約王',
    description: '順利完成至少 1 份跨場次挑戰合約。',
    rewardCash: 750,
    check: (s) => (s.completedContracts?.length ?? 0) >= 1,
  },
];

// === v1.2 跨場次挑戰合約 ===
export const CHALLENGE_CONTRACTS: ChallengeContractDef[] = [
  {
    id: 'con_sat_streak',
    title: '五星好評挑戰',
    description: '累計完成 2 場滿意度達 82 以上的精彩場次。',
    targetCount: 2,
    rewardCash: 900,
    rewardReputation: 4,
    kind: 'high_satisfaction',
    threshold: 82,
  },
  {
    id: 'con_combo_master',
    title: '中控連擊演出合約',
    description: '單場營運中達成中控手動驚嚇連擊 x3 以上。',
    targetCount: 1,
    rewardCash: 750,
    rewardReputation: 3,
    kind: 'manual_combo',
    threshold: 3,
  },
  {
    id: 'con_profit_surge',
    title: '高利潤夜場衝刺',
    description: '累計達成 2 場單場淨利超過 $650。',
    targetCount: 2,
    rewardCash: 1100,
    rewardReputation: 3,
    kind: 'profit_target',
    threshold: 650,
  },
  {
    id: 'con_smooth_flow',
    title: '零卡關流暢體驗',
    description: '完成 2 場體驗平衡判定為「剛好」的場次。',
    targetCount: 2,
    rewardCash: 850,
    rewardReputation: 4,
    kind: 'zero_stuck',
    threshold: 1,
  },
];

// === v2.0 動態天氣系統 ===
export const WEATHER_CATALOG: WeatherDef[] = [
  {
    id: 'clear',
    label: '城外晴夜',
    atmosphereBonus: 0,
    revenueMultiplier: 1.0,
    wearMultiplier: 1.0,
    description: '正門外城市街道晴朗乾爽，路過散客與預約團平穩進場；館內為獨立室內空間不受天氣影響。',
  },
  {
    id: 'rain',
    label: '城外細雨',
    atmosphereBonus: 8,
    revenueMultiplier: 1.08,
    wearMultiplier: 1.0,
    description: '正門外街道下起細雨，路人避雨湧入且推門前的濕冷街景強化詭譎感；館內全區保持乾燥。',
  },
  {
    id: 'storm',
    label: '城外雷暴',
    atmosphereBonus: 15,
    revenueMultiplier: 1.16,
    wearMultiplier: 1.0,
    description: '門外城市街區雷電交加，門框外閃電與雨勢拉滿進場前的壓迫感，出口熱飲與紀念品銷量同步走高。',
  },
  {
    id: 'blood_moon',
    label: '城外血月',
    atmosphereBonus: 20,
    revenueMultiplier: 1.25,
    wearMultiplier: 1.0,
    description: '門外城市夜空罕見血月高掛，窄門面招牌成為都市打卡熱點，門票與周邊收益全面大漲。',
  },
];

// === v2.0 商業貸款方案 ===
export const LOAN_OFFERS: LoanOfferDef[] = [
  {
    id: 'loan_starter',
    name: '創業周轉小額貸',
    principal: 2000,
    totalRepayment: 2240,
    sessions: 8,
    reputationReq: 0,
    description: '快速取得 $2,000 改裝資金，分 8 場各還 $280（年化低息）。',
  },
  {
    id: 'loan_expansion',
    name: '分館擴建設備貸',
    principal: 5000,
    totalRepayment: 5700,
    sessions: 10,
    reputationReq: 52,
    description: '籌建停屍間或古宅深院專用融資，分 10 場各還 $570。',
  },
  {
    id: 'loan_empire',
    name: '連鎖品牌擴張融資',
    principal: 10000,
    totalRepayment: 11520,
    sessions: 12,
    reputationReq: 72,
    description: '高口碑專屬大額融資，分 12 場各還 $960，助您直衝四大館全開。',
  },
];

// === v2.0 季節限定佈置 ===
export const SEASONAL_THEMES: SeasonalThemeDef[] = [
  {
    id: 'none',
    name: '常態原貌陳設',
    setupCost: 0,
    revenueBonus: 0,
    atmosphereBonus: 0,
    wearReduction: 0,
    description: '維持各館經典原貌，無額外佈置費用。',
  },
  {
    id: 'summer_ghost',
    name: '盛夏納涼鬼月佈置',
    setupCost: 450,
    revenueBonus: 0.1,
    atmosphereBonus: 6,
    wearReduction: 0.15,
    description: '強化冷氣與低溫白霧循環，降低設備過熱耗損 15% 並提升門票收益 10%。',
  },
  {
    id: 'halloween',
    name: '萬聖驚魂夜限定佈置',
    setupCost: 780,
    revenueBonus: 0.2,
    atmosphereBonus: 14,
    wearReduction: 0,
    description: '全館換裝南瓜冷光與節慶互動彩蛋，大幅拉升收益 20% 與氛圍 +14。',
  },
  {
    id: 'winter_asylum',
    name: '寒冬封院紀實特展',
    setupCost: 620,
    revenueBonus: 0.14,
    atmosphereBonus: 12,
    wearReduction: 0.1,
    description: '主打沉浸式劇情檔案特展，穩定提升解謎滿意度與收益 14%。',
  },
];

// === v2.0 初始同城競品 ===
export const INITIAL_COMPETITORS: CompetitorVenueState[] = [
  {
    id: 'comp_mansion',
    name: '幽冥公館',
    specialty: '傳統跳臉鬼屋',
    rating: 48,
    surpassed: false,
  },
  {
    id: 'comp_room74',
    name: '74 號密室',
    specialty: '硬核機械解謎',
    rating: 66,
    surpassed: false,
  },
  {
    id: 'comp_theater',
    name: '暗影劇院',
    specialty: '大型沉浸式演藝',
    rating: 84,
    surpassed: false,
  },
];

// === v2.0 紀念品與主題餐飲研發 ===
export const MERCH_CATALOG: MerchItemDef[] = [
  {
    id: 'merch_cocoa',
    name: '壓驚熱可可與特調飲',
    researchCost: 380,
    revenuePerGuest: 22,
    description: '出口熱飲吧台招牌，幾乎每位驚魂未定的遊客都會順手帶一杯。',
  },
  {
    id: 'merch_notebook',
    name: '限量封院病歷筆記本',
    researchCost: 560,
    revenuePerGuest: 34,
    description: '復刻 1980 年代醫院卷宗設計，深受劇情考據團喜愛。',
  },
  {
    id: 'merch_charm',
    name: '夜光平安符鑰匙圈',
    researchCost: 720,
    revenuePerGuest: 42,
    description: '結合各分館代表色與夜光塗層，毛利極高的熱銷紀念品。',
  },
  {
    id: 'merch_polaroid',
    name: '機關驚嚇瞬間拍立得相框',
    researchCost: 980,
    revenuePerGuest: 58,
    description: '自動捕捉客團尖叫瞬間印製成紀念相框，大幅拉升副業利潤。',
  },
];

// === v2.0 機關連鎖劇本節奏 ===
export const SCARE_SCRIPTS: ScareScriptDef[] = [
  {
    id: 'balanced',
    name: '均衡標準節奏',
    satisfactionBonus: 0,
    scareMultiplier: 1.0,
    wearMultiplier: 1.0,
    description: '張弛有度的標準劇本，兼顧驚嚇、解謎與設備壽命。',
  },
  {
    id: 'crescendo',
    name: '漸強壓迫劇本',
    satisfactionBonus: 4,
    scareMultiplier: 1.15,
    wearMultiplier: 1.1,
    description: '前半段重氛圍鋪陳、尾段集中爆發，顯著提升離場餘韻與滿意度。',
  },
  {
    id: 'ambush',
    name: '高頻突襲劇本',
    satisfactionBonus: 6,
    scareMultiplier: 1.35,
    wearMultiplier: 1.35,
    description: '密集觸發聲光與跳臉機關，追求極致尖叫但加速設備磨耗。',
  },
  {
    id: 'mystery',
    name: '懸疑敘事劇本',
    satisfactionBonus: 3,
    scareMultiplier: 0.85,
    wearMultiplier: 0.75,
    description: '強調病歷線索與空間探索，大幅降低機關耗損並適合膽小客群。',
  },
];

// === v2.0 營運研發中心（跨館永久科技） ===
export const TECH_RESEARCH_CATALOG: TechResearchDef[] = [
  {
    id: 'tech_online_booking',
    name: '智慧線上預約系統',
    cost: 850,
    category: 'ops',
    effectSummary: '全館門票收益 +10%',
    description: '精準控管報到時段，減少空窗並提升高單價預約客比重。',
  },
  {
    id: 'tech_smart_queue',
    name: '動態動線排程演算法',
    cost: 1100,
    category: 'ops',
    effectSummary: '每場滿意度 +4 · 減少卡關',
    description: '自動預測房間瓶頸並微調進場節奏，改善整體體驗流暢度。',
  },
  {
    id: 'tech_energy_recovery',
    name: '再生能源與節能配電模組',
    cost: 950,
    category: 'energy',
    effectSummary: '配電負載 -20% · 保養費 -15%',
    description: '回收氣動機關與空調餘能，顯著降低全館用電負載與維護開支。',
  },
  {
    id: 'tech_silent_pneumatics',
    name: '靜音低磨耗氣動軸承',
    cost: 1350,
    category: 'energy',
    effectSummary: '全館設備耗損 -25%',
    description: '全面替換工業級低摩擦元件，延長高頻驚嚇機關的保養週期。',
  },
  {
    id: 'tech_viral_clips',
    name: '自動剪輯驚嚇短片推播',
    cost: 1200,
    category: 'marketing',
    effectSummary: '每場額外口碑 +1 · 社群曝光加成',
    description: '經遊客同意後將精彩反應製成短片分享，持續放大自然口碑。',
  },
  {
    id: 'tech_auto_clean',
    name: '夜間自動化場域清潔系統',
    cost: 1500,
    category: 'ops',
    effectSummary: '人員體力消耗 -25% · 氛圍 +6',
    description: '中場自動完成場地復原與氣味淨化，讓演員與技師專注於核心演出。',
  },
  {
    id: 'tech_chrono_overclock',
    name: '時間超頻調度中控',
    cost: 1600,
    category: 'ops',
    effectSummary: '8x 以上高倍速收益 +8% · 場間空檔 -50%',
    description: '專為高速多館並行經營打造的超頻排班系統，大幅縮短換場等待並放大高倍速營運收益。',
  },
  {
    id: 'tech_hyper_turnaround',
    name: '極速清場與自動引導通道',
    cost: 2100,
    category: 'ops',
    effectSummary: '全館客團移動效率 +18% · 翻台率大幅提升',
    description: '以地面感應微光與單向門禁加速進退場動線，讓每小時可承載更多場次。',
  },
  {
    id: 'tech_ai_scare_sync',
    name: 'AI 聲光驚嚇同步神經網',
    cost: 2600,
    category: 'marketing',
    effectSummary: '手動驚嚇冷卻 -35% · 滿意度 +3 · 收益 +6%',
    description: '即時分析客團步伐與驚嚇節拍，自動壓低中控冷卻並強化連擊演出品質。',
  },
  {
    id: 'tech_zero_wear_servos',
    name: '航太級零磨耗伺服馬達',
    cost: 3200,
    category: 'energy',
    effectSummary: '設備耗損 -30% · 配電負載 -15%',
    description: '全館氣動與機械臂全面升級無刷磁浮軸承，即使 32x 極速連開也能維持極低耗損。',
  },
];

// === #02 3D 可點擊觸發機關熱點清單 ===
export const INTERACTIVE_PROP_HOTSPOTS: InteractivePropHotspot[] = [
  { id: 'prop_hosp_wheelchair', venueTheme: 'hospital', name: '走廊滑動輪椅', x: 5.5, y: 0.9, z: 5.05, cooldownSeconds: 7 },
  { id: 'prop_hosp_icu', venueTheme: 'hospital', name: '重症監護儀', x: 6.4, y: 1.2, z: -4.2, cooldownSeconds: 8 },
  { id: 'prop_hosp_linen', venueTheme: 'hospital', name: '布草房跳臉機關', x: 13.15, y: 1.1, z: 5.1, cooldownSeconds: 9 },
  { id: 'prop_hosp_archive', venueTheme: 'hospital', name: '檔案室終段閃光', x: 8.55, y: 1.4, z: -4.4, cooldownSeconds: 10 },
  { id: 'prop_morgue_cabinet', venueTheme: 'morgue', name: '07 號氣動停屍櫃', x: -3.8, y: 1.2, z: -4.5, cooldownSeconds: 8 },
  { id: 'prop_morgue_autopsy', venueTheme: 'morgue', name: '法醫無影燈頻閃', x: 2.5, y: 2.2, z: -6.2, cooldownSeconds: 9 },
  { id: 'prop_manor_shrine', venueTheme: 'manor', name: '中堂祠堂油燈陣', x: 0.0, y: 1.3, z: -6.5, cooldownSeconds: 8 },
  { id: 'prop_manor_screen', venueTheme: 'manor', name: '藏寶室暗軌屏風', x: 4.5, y: 1.2, z: -9.0, cooldownSeconds: 9 },
  { id: 'prop_lab_tanks', venueTheme: 'lab', name: '培養槽液壓敲擊', x: -2.0, y: 1.5, z: -5.5, cooldownSeconds: 8 },
  { id: 'prop_lab_alarm', venueTheme: 'lab', name: '生化離心室警報', x: 4.8, y: 1.6, z: -8.5, cooldownSeconds: 9 },
  { id: 'prop_cinema_seats', venueTheme: 'cinema', name: '觀眾席氣動翻椅', x: -1.5, y: 1.0, z: -3.6, cooldownSeconds: 8 },
  { id: 'prop_cinema_stage', venueTheme: 'cinema', name: '大舞台紅幕聚光燈', x: -1.5, y: 1.8, z: -12.4, cooldownSeconds: 10 },
  { id: 'prop_subway_headlights', venueTheme: 'subway', name: '幽靈末班車頭燈暴閃', x: 4.0, y: 1.2, z: 2.6, cooldownSeconds: 8 },
  { id: 'prop_subway_signal', venueTheme: 'subway', name: '深軌號誌紅燈緊急煞車', x: 3.5, y: 2.0, z: -12.8, cooldownSeconds: 10 },
  { id: 'prop_cruise_chandelier', venueTheme: 'cruise', name: '大宴會廳水晶吊燈墜閃', x: -1.5, y: 3.0, z: -3.2, cooldownSeconds: 8 },
  { id: 'prop_cruise_sonar', venueTheme: 'cruise', name: '船長艦橋深海聲納鳴笛', x: -1.5, y: 1.5, z: -13.0, cooldownSeconds: 10 },
  { id: 'prop_obs_orrery', venueTheme: 'observatory', name: '黃銅星象儀超速反轉', x: -1.5, y: 2.6, z: -3.2, cooldownSeconds: 8 },
  { id: 'prop_obs_telescope', venueTheme: 'observatory', name: '巨型望遠鏡轉向爆閃', x: -1.5, y: 2.5, z: -11.5, cooldownSeconds: 10 },
  { id: 'prop_amu_coaster', venueTheme: 'amusement', name: '鬼屋過山車車廂餘燼', x: -6.0, y: 1.0, z: -4.0, cooldownSeconds: 9 },
  { id: 'prop_amu_carousel', venueTheme: 'amusement', name: '旋轉木馬串燈呼吸閃爍', x: 0.0, y: 2.6, z: 0.0, cooldownSeconds: 8 },
  { id: 'prop_amu_mirror', venueTheme: 'amusement', name: '鏡迷宮錯位假門', x: 6.0, y: 1.6, z: -2.0, cooldownSeconds: 9 },
  { id: 'prop_amu_01_drop', venueTheme: 'amusement', name: 'AMU-01 跳樓機頂點靜止', x: -9.0, y: 6.0, z: -10.0, cooldownSeconds: 12 },
  { id: 'prop_amu_02_clown', venueTheme: 'amusement', name: 'AMU-02 小丑屋埋伏假人', x: -4.0, y: 1.2, z: -11.0, cooldownSeconds: 9 },
  { id: 'prop_amu_03_train', venueTheme: 'amusement', name: 'AMU-03 殭屍列車前撲', x: 2.0, y: 1.0, z: -12.0, cooldownSeconds: 9 },
  { id: 'prop_amu_04_scream', venueTheme: 'amusement', name: 'AMU-04 尖叫鬼屋黑暗迴聲', x: 8.0, y: 1.2, z: -9.0, cooldownSeconds: 10 },
  { id: 'prop_amu_05_teacup', venueTheme: 'amusement', name: 'AMU-05 旋轉杯人頭浮現', x: -2.0, y: 0.9, z: 4.0, cooldownSeconds: 11 },
  { id: 'prop_amu_06_wheel', venueTheme: 'amusement', name: 'AMU-06 死亡摩天輪吊艙搖擺', x: 7.0, y: 4.0, z: 3.0, cooldownSeconds: 11 },
  { id: 'prop_amu_07_boat', venueTheme: 'amusement', name: 'AMU-07 幽靈船船底敲擊', x: -7.0, y: 0.8, z: 7.0, cooldownSeconds: 10 },
  { id: 'prop_amu_08_bumper', venueTheme: 'amusement', name: 'AMU-08 喪屍碰碰車撞擊', x: 3.0, y: 0.8, z: 8.0, cooldownSeconds: 8 },
  { id: 'prop_amu_09_nursery', venueTheme: 'amusement', name: 'AMU-09 恐怖嬰兒房同步啼哭', x: -3.0, y: 1.0, z: 11.0, cooldownSeconds: 11 },
  { id: 'prop_amu_10_circus', venueTheme: 'amusement', name: 'AMU-10 午夜馬戲團帳篷', x: 0.0, y: 2.0, z: 13.0, cooldownSeconds: 12 },
];

// === #03 驚嚇演員各館埋伏點 ===
export const AMBUSH_SPOTS: Record<VenueThemeId, { id: string; x: number; z: number }[]> = {
  hospital: [
    { id: 'amb_h1', x: 4.4, z: 2.2 },
    { id: 'amb_h2', x: -1.8, z: -4.8 },
    { id: 'amb_h3', x: 7.4, z: -3.2 },
  ],
  morgue: [
    { id: 'amb_m1', x: -4.0, z: -4.5 },
    { id: 'amb_m2', x: 3.8, z: -7.2 },
  ],
  manor: [
    { id: 'amb_n1', x: -3.6, z: -4.2 },
    { id: 'amb_n2', x: 4.2, z: -7.8 },
  ],
  lab: [
    { id: 'amb_l1', x: 6.2, z: -4.8 },
    { id: 'amb_l2', x: -4.8, z: -8.0 },
  ],
  cinema: [
    { id: 'amb_c1', x: 4.2, z: -3.6 },
    { id: 'amb_c2', x: 4.8, z: -10.4 },
  ],
  subway: [
    { id: 'amb_s1', x: 1.6, z: -3.6 },
    { id: 'amb_s2', x: -6.8, z: -10.2 },
  ],
  cruise: [
    { id: 'amb_r1', x: 2.6, z: -3.2 },
    { id: 'amb_r2', x: 5.2, z: -9.5 },
  ],
  observatory: [
    { id: 'amb_o1', x: 3.2, z: -3.2 },
    { id: 'amb_o2', x: 5.4, z: -9.8 },
  ],
  amusement: [
    { id: 'amb_a1', x: -4.2, z: -2.4 },
    { id: 'amb_a2', x: 5.6, z: -8.6 },
    { id: 'amb_a3', x: 2.4, z: 6.8 },
  ],
};

// === #04 停工期可自由配置之節點機關插槽 ===
export const PROP_SLOTS: PropSlotDef[] = [
  { id: 'slot_hosp_1', venueTheme: 'hospital', label: '醫院主走廊中段', x: 4.6, z: 3.5, defaultMode: 'scare' },
  { id: 'slot_hosp_2', venueTheme: 'hospital', label: '病房走道入口', x: -1.2, z: -2.0, defaultMode: 'atmosphere' },
  { id: 'slot_hosp_3', venueTheme: 'hospital', label: '藥劑室轉角', x: -5.2, z: -1.5, defaultMode: 'guidance' },
  { id: 'slot_hosp_4', venueTheme: 'hospital', label: '檔案室前廳', x: 8.2, z: 1.5, defaultMode: 'atmosphere' },
  { id: 'slot_morgue_1', venueTheme: 'morgue', label: '停屍櫃廳入口', x: -3.2, z: -2.5, defaultMode: 'scare' },
  { id: 'slot_morgue_2', venueTheme: 'morgue', label: '解剖主室側壁', x: 2.8, z: -5.5, defaultMode: 'atmosphere' },
  { id: 'slot_manor_1', venueTheme: 'manor', label: '青石前庭廊角', x: -3.0, z: -2.0, defaultMode: 'atmosphere' },
  { id: 'slot_manor_2', venueTheme: 'manor', label: '中堂祠堂暗門', x: 1.5, z: -6.8, defaultMode: 'scare' },
  { id: 'slot_lab_1', venueTheme: 'lab', label: '培養槽主廳通道', x: -2.5, z: -4.5, defaultMode: 'scare' },
  { id: 'slot_lab_2', venueTheme: 'lab', label: '零號密室氣閘前', x: 4.5, z: -9.5, defaultMode: 'guidance' },
  { id: 'slot_cinema_1', venueTheme: 'cinema', label: '復古售票口長廊', x: -3.2, z: 6.0, defaultMode: 'atmosphere' },
  { id: 'slot_cinema_2', venueTheme: 'cinema', label: '階梯觀眾席側道', x: 2.5, z: -3.6, defaultMode: 'scare' },
  { id: 'slot_subway_1', venueTheme: 'subway', label: '驗票閘門大廳', x: -2.8, z: 7.4, defaultMode: 'atmosphere' },
  { id: 'slot_subway_2', venueTheme: 'subway', label: '幽靈末班車廂口', x: 1.2, z: -3.6, defaultMode: 'scare' },
  { id: 'slot_cruise_1', venueTheme: 'cruise', label: '傾斜甲板大廳', x: -3.2, z: 6.8, defaultMode: 'atmosphere' },
  { id: 'slot_cruise_2', venueTheme: 'cruise', label: '船長艦橋操舵室', x: -1.5, z: -12.4, defaultMode: 'scare' },
  { id: 'slot_obs_1', venueTheme: 'observatory', label: '星圖門廳入口', x: -3.2, z: 6.8, defaultMode: 'atmosphere' },
  { id: 'slot_obs_2', venueTheme: 'observatory', label: '巨型望遠鏡穹頂', x: -1.5, z: -11.5, defaultMode: 'scare' },
  { id: 'slot_amu_1', venueTheme: 'amusement', label: '售票拱門與攤位區', x: -8.0, z: 8.0, defaultMode: 'atmosphere' },
  { id: 'slot_amu_2', venueTheme: 'amusement', label: '鏡迷宮通道口', x: 5.0, z: -1.0, defaultMode: 'scare' },
];
