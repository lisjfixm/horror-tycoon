import type {
  CameraPresetId,
  ExpansionVenueDef,
  MilestoneDef,
  RoomId,
  UpgradeDef,
} from './types';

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
    | 'archive_finale'
    | 'hidden_discover'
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
}

export const ROOM_LABELS: Record<RoomId, string> = {
  hub: '經營總大廳（空間折疊節點）',
  entry_corridor: '醫院長廊接入段',
  lobby: '醫院門廳 / 接待哨',
  corridor: '主走廊',
  ward: '一般病房區',
  icu: '重症 / 隔離房',
  pharmacy: '藥劑室 / 配藥房',
  linen: '雜物間 / 布草房',
  archive: '事故檔案室',
  hidden: '機密標本室',
};

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    code: 'OVR',
    label: '全景俯視',
    position: [-1.2, 29.8, 37.2],
    target: [-1.0, 0.5, 10.6],
  },
  {
    id: 'cam_hub',
    code: 'CAM-00',
    label: '總大廳',
    position: [-2.8, 7.8, 30.2],
    target: [-3.2, 1.2, 19.0],
  },
  {
    id: 'cam_entry_corridor',
    code: 'CAM-01',
    label: '醫院長廊',
    position: [-1.2, 10.2, 18.2],
    target: [-7.1, 0.9, 12.6],
  },
  {
    id: 'cam_corridor',
    code: 'CAM-02',
    label: '主走廊',
    position: [-6.0, 5.6, 10.0],
    target: [1.5, 1.0, 4.0],
  },
  {
    id: 'cam_ward_icu',
    code: 'CAM-03',
    label: '病房與重症',
    position: [1.5, 9.2, 6.8],
    target: [1.0, 0.8, -2.2],
  },
  {
    id: 'cam_pharmacy',
    code: 'CAM-04',
    label: '藥劑室',
    position: [-7.2, 6.4, 3.8],
    target: [-9.2, 0.9, -2.5],
  },
  {
    id: 'cam_linen',
    code: 'CAM-05',
    label: '布草房',
    position: [15.0, 6.4, 10.2],
    target: [10.8, 0.9, 5.0],
  },
  {
    id: 'cam_archive',
    code: 'CAM-06',
    label: '事故檔案室',
    position: [15.4, 6.6, 3.8],
    target: [11.0, 0.9, -2.2],
  },
];

/**
 * Primary tour route through 總大廳（空間折疊節點）→ 醫院長廊接入段 → 第一館：廢棄醫院
 * Layout coordinates:
 * - Central Hub Lobby: X [-13.5, 6.5], Z [17, 25]
 * - Hospital Transition Corridor: X [-10.4, -7.6], Z [8, 17]
 * - Hospital Interior Entry (Triage): X [-12, -6], Z [2, 8]
 * - Main Corridor: X [-6, 8], Z [2, 6]
 * - General Ward: X [-6, 2], Z [-6, 2]
 * - ICU Room: X [2, 8], Z [-6, 2]
 * - Pharmacy (mandatory puzzle): X [-12, -6], Z [-6, 2]
 * - Linen Room (optional side room): X [8, 14], Z [2, 8]
 * - Archive Room (finale): X [8, 14], Z [-6, 2]
 * - Hidden Specimen Room (special): X [-12, -6], Z [-10, -6]
 */
export function buildTourWaypoints(
  linenUnlocked: boolean,
  hiddenRoomUnlocked: boolean,
): Waypoint[] {
  const pts: Waypoint[] = [
    // 0. Central Hub Lobby registration & visitor pass pickup (south of hub desk, north of queue stanchions)
    { x: -3.2, z: 22.25, room: 'hub', actionHint: 'register', dwellBase: 1.8 },
    // 1. Walk cleanly around West side of Hub Desk toward Hospital Spatial-Folding Portal
    { x: -6.6, z: 22.0, room: 'hub', actionHint: 'walk', dwellBase: 0.12 },
    { x: -9.0, z: 18.6, room: 'hub', actionHint: 'walk', dwellBase: 0.15 },
    { x: -9.0, z: 17.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    // 2. Traverse Bent Sightline-Blocking Hospital Transition Corridor (C-bend around central baffle)
    { x: -9.0, z: 15.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
    { x: -5.25, z: 15.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
    { x: -5.25, z: 11.0, room: 'entry_corridor', actionHint: 'inspect', dwellBase: 1.1, doorway: true },
    { x: -9.0, z: 11.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
    { x: -9.0, z: 8.0, room: 'entry_corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
    // 3. Step through corridor seam into Abandoned Hospital Triage Lobby
    { x: -8.8, z: 4.4, room: 'lobby', actionHint: 'walk', dwellBase: 0.25 },
    // 4. Pass through Triage <-> Main Corridor doorway (X = -6.0, Z = 2.8..5.2)
    { x: -6.0, z: 4.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -2.0, z: 4.0, room: 'corridor', actionHint: 'scare_corridor', dwellBase: 1.6 },
    // 5. Enter & exit General Ward through Ward doorway (Z = 2.0, X = -3.2..-0.8)
    { x: -2.0, z: 2.0, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -2.0, z: -0.2, room: 'ward', actionHint: 'inspect', dwellBase: 1.8 },
    { x: -2.0, z: 2.0, room: 'ward', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -2.0, z: 3.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    // 6. Walk east along Main Corridor and enter/exit ICU via ICU doorway (Z = 2.0, X = 3.0..4.5)
    { x: 3.75, z: 3.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
    { x: 3.75, z: 2.0, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 4.4, z: -0.3, room: 'icu', actionHint: 'icu_observe', dwellBase: 1.9 },
    { x: 3.75, z: 2.0, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 3.75, z: 3.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.1, doorway: true },
    // 7. Return west along Main Corridor -> Triage -> Pharmacy doorway (Z = 2.0, X = -10.0..-7.6)
    { x: -4.5, z: 4.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.1 },
    { x: -6.0, z: 4.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.8, z: 4.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.1 },
    { x: -8.8, z: 2.0, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.8, z: -1.2, room: 'pharmacy', actionHint: 'pharmacy_puzzle', dwellBase: 4.2 },
  ];

  // Optional Special Hidden Room off the back of Pharmacy (walk around east side of Pharmacy Counter)
  if (hiddenRoomUnlocked) {
    pts.push(
      { x: -7.5, z: -1.4, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -7.5, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -9.0, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -9.0, z: -6.0, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -9.0, z: -7.4, room: 'hidden', actionHint: 'hidden_discover', dwellBase: 2.0 },
      { x: -9.0, z: -6.0, room: 'hidden', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -9.0, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -7.5, z: -4.8, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -7.5, z: -1.4, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: -8.8, z: -1.2, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08 },
    );
  }

  // Exit Pharmacy -> Triage -> East Main Corridor
  pts.push(
    { x: -8.8, z: 2.0, room: 'pharmacy', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: -8.8, z: 4.0, room: 'lobby', actionHint: 'walk', dwellBase: 0.1 },
    { x: -6.0, z: 4.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 3.75, z: 4.0, room: 'corridor', actionHint: 'walk', dwellBase: 0.12 },
  );

  // Optional Side Room: Linen & Storage narrow aisle (enter/exit via X = 8.0, Z = 3.3..5.6)
  if (linenUnlocked) {
    pts.push(
      { x: 6.8, z: 4.45, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 8.0, z: 4.45, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 11.0, z: 4.8, room: 'linen', actionHint: 'linen_scare', dwellBase: 2.0, doorway: true },
      { x: 8.0, z: 4.45, room: 'linen', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 6.8, z: 4.45, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
      { x: 3.75, z: 3.6, room: 'corridor', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    );
  }

  // Finale: Accident Archive Room via ICU doorway (3.75, 2.0) -> ICU <-> Archive doorway (8.0, -0.25)
  pts.push(
    { x: 3.75, z: 2.0, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 5.4, z: 0.25, room: 'icu', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 8.0, z: -0.25, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 10.6, z: -0.45, room: 'archive', actionHint: 'archive_finale', dwellBase: 3.4 },
    // Exit via East lane clearing Archive Desk & rear cabinets out through rear exit (X = 14.0, Z = -5.6..-3.0)
    { x: 12.6, z: -0.6, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 12.6, z: -4.3, room: 'archive', actionHint: 'walk', dwellBase: 0.08, doorway: true },
    { x: 14.1, z: -4.3, room: 'archive', actionHint: 'exit', dwellBase: 0.4, doorway: true },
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
    name: '第一館：廢棄醫院',
    orientation: '平衡偏恐怖 · 機械機關為主',
    paletteDesc: '冷綠螢光燈、局部暖黃檯燈、貼地薄霧',
    requiredCash: 0,
    requiredReputation: 0,
    summary: '1980 年代封院事故殘留現場，線性主走廊串聯病房、藥劑室必經謎題、布草房與檔案室終點。',
    statusLabel: '營運中',
  },
  {
    id: 'venue_morgue_wing',
    name: '第一館擴充槽位：停屍間 / 高壓翼',
    orientation: '高壓恐怖擴建 · 病房區後段高潮',
    paletteDesc: '低溫冰藍金屬反光、重度貼地冷霧',
    requiredCash: 4500,
    requiredReputation: 70,
    summary: '保留於病房區後段之高壓特殊房槽位，待前期營運成熟後導入獨立高張力演出。',
    statusLabel: '後期規劃',
  },
  {
    id: 'venue_manor',
    name: '第二主題館：古宅深院',
    orientation: '密室逃脫取向 · 重機關鏈與解謎',
    paletteDesc: '暖燭火與深檀木影、青石庭院薄煙',
    requiredCash: 6500,
    requiredReputation: 78,
    summary: '著重多層密碼鎖、機關牆與家族線索推理，並導入遊客分類（學生團、情侶團）與後台快速動線。',
    statusLabel: '籌備門檻',
  },
  {
    id: 'venue_lab',
    name: '第三主題館：地下實驗室',
    orientation: '高驚嚇鬼屋取向 · 演員與機械雙動線',
    paletteDesc: '警示紅燈、不鏽鋼冷白光、氣閘蒸氣',
    requiredCash: 12000,
    requiredReputation: 88,
    summary: '開放 NPC 演員排班、後台隱蔽通道與高單價包場營運，邁向連鎖驚魂品牌。',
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
