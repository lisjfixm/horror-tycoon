export type AppMode = 'title' | 'playing' | 'paused';

export type VenueStatus =
  | 'running'       // Actively hosting a tour group
  | 'intermission'  // Brief turnaround between groups (auto-admits next group)
  | 'stopping'      // Scheduled graceful stop: waits for current group to finish, then enters construction
  | 'construction'; // Stopped cleanly — hardware/content upgrades unlocked

export type BalanceState = '剛好' | '太嚇' | '太卡';

export type VenueThemeId = 'hospital' | 'manor' | 'lab' | 'morgue';

export type RoomId =
  | 'hub'
  | 'entry_corridor'
  | 'lobby'
  | 'corridor'
  | 'ward'
  | 'icu'
  | 'pharmacy'
  | 'archive_passage'
  | 'linen'
  | 'archive'
  | 'exit_corridor'
  | 'hidden';

export type CameraPresetId =
  | 'overview'
  | 'cam_hub'
  | 'cam_entry_corridor'
  | 'cam_corridor'
  | 'cam_ward_icu'
  | 'cam_pharmacy'
  | 'cam_linen'
  | 'cam_archive'
  | 'cam_morgue_vault'
  | 'cam_morgue_autopsy'
  | 'cam_morgue_cold'
  | 'cam_morgue_prep'
  | 'cam_manor_court'
  | 'cam_manor_study'
  | 'cam_manor_shrine'
  | 'cam_manor_secret'
  | 'cam_lab_command'
  | 'cam_lab_tanks'
  | 'cam_lab_bio'
  | 'cam_lab_backstage';

export interface ExpansionVenueRunState {
  themeId: Exclude<VenueThemeId, 'hospital'>;
  guests: GuestState[];
  sessionElapsed: number;
  intermissionTimer: number;
  status: 'running' | 'intermission';
  sessionCount: number;
  returnPortalCharge: number;
  exitPortalPulse: number;
}

export type UpgradeCategory = 'atmosphere' | 'scare' | 'puzzle' | 'special';

export interface UpgradeDef {
  id: string;
  name: string;
  category: UpgradeCategory;
  cost: number;
  description: string;
  effectSummary: string;
  requires: string[];
  /** Special upgrades are locked until unlocked by an event/milestone */
  isSpecial?: boolean;
  specialHint?: string;
  /** Numeric contributions to venue auto-balance */
  atmosphereDelta: number;
  scareDelta: number;
  guidanceDelta: number;
  fogDelta?: number;
  capacityBonus?: number;
  unlocksRoom?: RoomId;
  unlocksSouvenir?: boolean;
  unlocksCharter?: boolean;
}

export interface VenueMetrics {
  atmosphere: number;
  scare: number;
  guidance: number;
  fogLevel: number; // 0 to 3
  balanceStatus: BalanceState;
  balanceNote: string;
  minGroupSize: number;
  maxGroupSize: number;
  recommendedTicketPrice: number;
  linenUnlocked: boolean;
  hiddenRoomUnlocked: boolean;
  souvenirUnlocked: boolean;
  charterUnlocked: boolean;
  maintenancePerSession: number;
}

export type GuestAction =
  | 'registering'
  | 'walking'
  | 'investigating'
  | 'solving'
  | 'scared'
  | 'fleeing'
  | 'photographing'
  | 'stuck'
  | 'listening'
  | 'portal_transit'
  | 'evacuating'
  | 'exited';

export interface GuestState {
  id: string;
  name: string;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  boldness: number;    // 0.2 - 1.0
  puzzleSkill: number; // 0.3 - 1.0
  curiosity: number;   // 0.2 - 1.0
  x: number;
  z: number;
  rotationY: number;
  speed: number;
  waypointIndex: number;
  action: GuestAction;
  actionTimer: number;
  reactionCooldown: number;
  scareCount: number;
  stuckSeconds: number;
  photoCount: number;
  satisfactionContrib: number;
  hasFlashlight: boolean;
  flashPulse: number; // >0 briefly when photographing
  currentRoom: RoomId;
  justTeleported?: boolean; // True on the single tick a guest teleports between exit & hub return portals
  exited: boolean;
}

export interface PropTriggerState {
  wheelchairPos: number;       // 0..1 slide progress
  wheelchairActive: boolean;
  wheelchairTriggeredOnce: boolean;
  icuFlickerIntensity: number; // 0..1
  icuAlarmTimer: number;
  pharmacyVialSlide: number;   // 0..1
  pharmacyCabinetOpen: number; // 0..1
  pharmacyStage: 0 | 1 | 2;    // 0: start, 1: code matched, 2: tray sorted (door open)
  pharmacyDoorUnlocked: boolean; // Auto-opens after Pharmacy puzzle completed
  pharmacyDoorOpen: number;      // 0..1 sliding leaf progress
  archiveDoorUnlocked: boolean;  // Unlocks only after prior tasks & exploration complete
  archiveDoorOpen: number;       // 0..1 sliding leaf progress
  archiveExitWallUnlocked: boolean; // Secret wall-door at Exit Corridor entrance — unlocks after Archive finale completes
  archiveExitWallOpen: number;   // 0..1 concealed wall-panel slide progress
  returnPortalTheme: VenueThemeId | null; // Active venue color matched by Hub Left Return Portal
  returnPortalCharge: number;    // 0..1 glow intensity ramp before/during guest emergence
  exitPortalPulse: number;       // 0..1 glow intensity at Hospital Exit Portal
  linenPopupHeight: number;    // 0..1
  linenPopupTimer: number;
  archiveTapePlaying: boolean;
  archiveTapeProgress: number; // 0..1
  archiveFlashTimer: number;   // >0 during finale flash/shadow beat
  powerSurgeTimer: number;     // >0 when ultimate blackout rig fires
}

export interface RandomEventNotice {
  id: string;
  title: string;
  description: string;
  impactText: string;
  tone: 'positive' | 'negative' | 'discovery';
  sessionNumber: number;
}

export interface SessionReport {
  sessionNumber: number;
  timestamp: string;
  groupSize: number;
  wasForcedStop: boolean;
  satisfaction: number; // 0 - 100
  durationSeconds: number;
  ticketRevenue: number;
  souvenirRevenue: number;
  charterRevenue: number;
  maintenanceCost: number;
  compensationCost: number;
  netProfit: number;
  reputationBefore: number;
  reputationAfter: number;
  reputationDelta: number;
  balanceAtRun: BalanceState;
  bottleneckRoom: string;
  favoriteFeature: string;
  weakestFeature: string;
  guestHighlights: string[];
  upgradeSuggestion: string;
  suggestedUpgradeId?: string;
  randomEvent?: RandomEventNotice;
}

export interface MilestoneDef {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  check: (state: GameState) => boolean;
}

export interface ExpansionVenueDef {
  id: string;
  themeId: VenueThemeId;
  cameraPresetId: CameraPresetId;
  name: string;
  orientation: string;
  paletteDesc: string;
  requiredCash: number;
  requiredReputation: number;
  passiveRevenueBonus: number;
  reputationBonus: number;
  summary: string;
  statusLabel: string;
}

export interface GameState {
  cash: number;
  totalEarned: number;
  reputation: number; // 0 - 100
  ticketPrice: number;
  sessionCount: number;
  totalGuestsServed: number;
  venueStatus: VenueStatus;
  speedMultiplier: 1 | 2 | 4;
  purchasedUpgrades: string[];
  unlockedVenues: VenueThemeId[];
  activeVenue: VenueThemeId;
  expansionRuns: Partial<Record<Exclude<VenueThemeId, 'hospital'>, ExpansionVenueRunState>>;
  discoveredSpecials: string[];
  completedMilestones: string[];
  intermissionTimer: number;
  sessionElapsed: number;
  currentGroupType: string;
  guests: GuestState[];
  props: PropTriggerState;
  reports: SessionReport[];
  activeEventBanner: RandomEventNotice | null;
  pendingSettlementModal: SessionReport | null;
  rngSeed: number;
}

export interface SaveSlotMeta {
  slotId: 1 | 2 | 3 | 4;
  label: string;
  isAuto: boolean;
  savedAt: string | null;
  cash: number;
  reputation: number;
  sessionCount: number;
  upgradeCount: number;
}

export interface GuestScreenProjection {
  id: string;
  name: string;
  action: GuestAction;
  x: number;
  y: number;
  visible: boolean;
}
