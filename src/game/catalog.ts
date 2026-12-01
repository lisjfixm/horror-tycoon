import type {
  CameraPresetId,
  ExpansionVenueDef,
  MilestoneDef,
  RoomId,
  UpgradeDef,
  VenueThemeId,
} from './types';

export const THEME_PORTAL_COLORS: Record<
  VenueThemeId,
  { hex: number; css: string; label: string }
> = {
  hospital: { hex: 0x22e3a8, css: '#22e3a8', label: '01 廢棄醫院' },
  manor: { hex: 0xf59e0b, css: '#f59e0b', label: '02 古宅深院' },
  lab: { hex: 0x38bdf8, css: '#38bdf8', label: '03 地下實驗室' },
  morgue: { hex: 0x7dd3fc, css: '#7dd3fc', label: '04 停屍間' },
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

export const VENUE_ORDER: VenueThemeId[] = ['hospital', 'morgue', 'manor', 'lab'];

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
    position: [15.4, 10.6, 10.6],
    target: [13.1, 0.9, -1.6],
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
  if (themeId === 'manor') {
    // Connected directly to Hub Portal 02 (X = -4.4, Z = 17.0) -> Bent Timber Corridor -> 9-room Old Manor (X -16.5..9.5, Z -12..10)
    return [
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.4 },
      { x: -4.4, z: 18.6, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
      { x: -4.4, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Bent sightline-blocking timber entry corridor (Z 10..17)
      { x: -4.4, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -1.4, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -1.4, z: 12.2, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 0.7, doorway: true },
      { x: -2.6, z: 10.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Outer Bluestone Courtyard (well & gnarled tree)
      { x: -3.6, z: 7.4, room: 'corridor', actionHint: 'inspect', dwellBase: 1.5 },
      // Steward's Counting Room (SW)
      { x: -8.7, z: 5.4, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -12.0, z: 5.4, room: 'ward', actionHint: 'inspect', dwellBase: 1.4 },
      { x: -8.7, z: 5.4, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Winding Veranda & Brass Combination Lock
      { x: -2.6, z: 2.2, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -4.5, z: -1.2, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.6 },
      // West Wing Scholar's Study
      { x: -8.7, z: -2.6, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -11.5, z: -2.6, room: 'pharmacy', actionHint: 'inspect', dwellBase: 1.5 },
      { x: -8.7, z: -2.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Grand Ancestral Shrine Hall (深院舊事 scroll & altar)
      { x: -2.6, z: -3.4, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.6, z: -8.8, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.6 },
      // Bent Back-Garden Exit Corridor -> Amber Exit Teleport Portal (X = 9.0, Z = -9.6)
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
    // Connected directly to Hub Portal 03 (X = 0.1, Z = 17.0) -> Bent Steel Airlock Corridor -> 9-room Bio-Lab (X -13..13, Z -12..10)
    return [
      { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.4 },
      { x: 0.1, z: 21.6, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
      { x: 0.1, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Bent sightline-blocking steel airlock corridor (Z 10..17)
      { x: 0.1, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.8, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -2.8, z: 12.2, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 0.7, doorway: true },
      { x: -3.0, z: 10.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Decontamination Airlock
      { x: -3.0, z: 6.4, room: 'corridor', actionHint: 'inspect', dwellBase: 1.2 },
      // Central Command & Surveillance Hub
      { x: -3.0, z: 3.8, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -0.2, z: 1.8, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 2.2 },
      // Bio-Analysis & Centrifuge Lab (West)
      { x: -6.8, z: -2.6, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -9.8, z: -1.4, room: 'ward', actionHint: 'inspect', dwellBase: 1.6 },
      { x: -6.8, z: -2.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      // Main Bio-Containment Tank Bay (6 glowing tanks!)
      { x: -0.3, z: -3.4, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -0.3, z: -8.6, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.6 },
      // Back through Command -> Pressurized Exit Vestibule -> Steel-Blue Exit Portal (X = 6.0, Z = 7.2)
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

  // themeId === 'morgue': Connected directly to Hub Portal 04 (X = 4.5, Z = 17.0) -> Bent Cryo Corridor -> 8-room Morgue Wing (X -14..14, Z -4..10)
  return [
    { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.4 },
    { x: 4.5, z: 21.6, room: 'hub', actionHint: 'walk', dwellBase: 0.1 },
    { x: 4.5, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // Bent sightline-blocking cryo corridor (Z 10..17)
    { x: 4.5, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.8, z: 15.2, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.8, z: 12.2, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 0.7, doorway: true },
    { x: 1.8, z: 10.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // High-Voltage Shock Prep Room -> Central Frost Spine Corridor
    { x: 1.8, z: 6.8, room: 'corridor', actionHint: 'inspect', dwellBase: 1.2 },
    { x: 1.6, z: 4.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.6, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    // West down Frost Spine -> 4-Bank Cryo Mortuary Vault
    { x: -8.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    { x: -8.5, z: 1.5, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.5, z: -0.6, room: 'ward', actionHint: 'inspect', dwellBase: 2.0 },
    { x: -8.5, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    // East along Frost Spine -> Central Autopsy Theater (Twin Autopsy Tables)
    { x: 1.0, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    { x: 1.0, z: 1.5, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 1.0, z: -0.8, room: 'archive', actionHint: 'archive_finale', dwellBase: 2.4 },
    { x: 1.0, z: 1.5, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // East to -8°C Deep Freeze Chamber -> Bent Exit Corridor -> Ice-Blue Exit Portal (X = 13.5, Z = 7.4)
    { x: 7.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    { x: 7.5, z: 1.5, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 7.5, z: -0.6, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 1.8 },
    { x: 7.5, z: 3.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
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
    { x: -3.2, z: 24.4, room: 'hub', actionHint: 'exit', dwellBase: 0.25, doorway: true },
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
];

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
    check: (s) => s.purchasedUpgrades.length >= 1,
  },
  {
    id: 'ms_unlock_linen',
    title: '擴建窄道側房',
    description: '解鎖「雜物間 / 布草房」，打造高壓狹窄動線。',
    rewardCash: 650,
    check: (s) => s.purchasedUpgrades.includes('scare_linen_room'),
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
    check: (s) => s.purchasedUpgrades.includes('biz_souvenir'),
  },
  {
    id: 'ms_brand_ready',
    title: '連鎖品牌門檻達成',
    description: '現金達 $5,000 且口碑達 78，具備籌建第二主題館資格。',
    rewardCash: 1500,
    check: (s) => s.cash >= 5000 && s.reputation >= 78,
  },
];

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
