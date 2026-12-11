import type { V3State } from './v3Systems';
import type { V4State } from './v4Systems';
import type { V5State } from './v5Systems';
import type { V8State } from './v8Systems';
import type { V9State } from './v9Systems';
import type { V11State } from './v11Systems';
import type { V15State } from './v15Systems';
import type { V16_2State } from './v16_2Systems';
import type { V16_3State } from './v16_3Systems';
import type { V16_4State } from './v16_4Systems';
import type { V16_5State } from './v16_5Systems';
import type { V16_6State } from './v16_6Systems';
import type { V16_7State } from './v16_7Systems';
import type { V16_8State } from './v16_8Systems';
export type AppMode = 'title' | 'playing' | 'paused';

export type SpeedMultiplier = 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512 | 1024;

export type VenueStatus =
  | 'running'       // Actively hosting a tour group
  | 'intermission'  // Brief turnaround between groups (auto-admits next group)
  | 'stopping'      // Scheduled graceful stop: waits for current group to finish, then enters construction
  | 'construction'; // Stopped cleanly — hardware/content upgrades unlocked

export type BalanceState = '剛好' | '太嚇' | '太卡';

export type VenueThemeId = 'hospital' | 'manor' | 'lab' | 'morgue' | 'cinema' | 'subway' | 'cruise' | 'observatory' | 'amusement';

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
  | 'cam_street_front'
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
  | 'cam_lab_backstage'
  | 'cam_lab_isolation'
  | 'cam_cinema_foyer'
  | 'cam_cinema_auditorium'
  | 'cam_cinema_booth'
  | 'cam_cinema_backstage'
  | 'cam_cinema_stage'
  | 'cam_subway_turnstiles'
  | 'cam_subway_platform'
  | 'cam_subway_car'
  | 'cam_subway_tunnel'
  | 'cam_subway_dispatch'
  | 'cam_cruise_deck'
  | 'cam_cruise_ballroom'
  | 'cam_cruise_cabin'
  | 'cam_cruise_engine'
  | 'cam_cruise_bridge'
  | 'cam_obs_foyer'
  | 'cam_obs_dome'
  | 'cam_obs_orrery'
  | 'cam_obs_library'
  | 'cam_obs_balcony';

/** v0.7: Dynamic prop trigger states for each expansion venue */
export interface ExpansionPropTriggerState {
  primaryPulse: number;   // 0..1 (Morgue cabinet pop / Manor candle blackout / Lab tank surge)
  secondaryPulse: number; // 0..1 (Morgue autopsy strobe / Manor screen shift / Lab bio alarm)
  finalePulse: number;    // 0..1 (Morgue cold mist burst / Manor shrine chime / Lab airlock lock)
  triggerCooldown: number;
}

export interface ExpansionVenueRunState {
  themeId: Exclude<VenueThemeId, 'hospital'>;
  guests: GuestState[];
  sessionElapsed: number;
  intermissionTimer: number;
  status: VenueStatus;
  sessionCount: number;
  returnPortalCharge: number;
  exitPortalPulse: number;
  props: ExpansionPropTriggerState;
}

export type UpgradeCategory = 'atmosphere' | 'scare' | 'puzzle' | 'special';

export interface UpgradeDef {
  id: string;
  name: string;
  /** Target venue theme; defaults to 'hospital' for legacy v0.6 upgrades */
  venueTheme?: VenueThemeId;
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
  | 'wrong_turn'
  | 'listening'
  | 'portal_transit'
  | 'evacuating'
  | 'exited';

/** v0.9: Guest demographic segments with distinct preferences */
export type GuestSegmentId =
  | 'standard'
  | 'couple'
  | 'hardcore'
  | 'explorer'
  | 'influencer'
  | 'night_student'
  | 'vip'
  | 'reporter'
  | 'medium';

export interface GuestState {
  id: string;
  name: string;
  segment?: GuestSegmentId;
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
  justTeleported?: boolean;
  /** #01: True when guest is outside on the city sidewalk (Z > 25.3) during rain/storm */
  carryingUmbrella?: boolean;
  /** v13.0: True if guest took a wrong turn at a multiplex corridor fork when unescorted */
  tookWrongTurn?: boolean;
  /** v17.0: Timid couple flag (couple segment that panics and flees together) */
  timid?: boolean;
  /** v17.0: Streamer livestream flag carried on an influencer guest */
  streamer?: boolean;
  /** v17.0: Student party shared group id (1D student party) */
  partyId?: string;
  /** v17.0: Id of the single troublemaker inside this student party */
  troublemakerId?: string;
  /** v17.0: Reporter undercover state (1B reporter) */
  reporterState?: 'observing' | 'snapping' | 'leaving';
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

/** v0.8: Staff (Scare Actors & Technicians) */
export type StaffRole = 'actor' | 'technician';

export interface StaffCatalogDef {
  id: string;
  name: string;
  role: StaffRole;
  title: string;
  hireCost: number;
  salaryPerSession: number;
  skill: number; // 1..10
  specialty: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  title: string;
  assignedVenue: VenueThemeId;
  skill: number;
  stamina: number; // 0..100
  salaryPerSession: number;
  resting: boolean;
  cooldown: number;
  /** #03 & #05: Real-time 3D AI behavior state & world coordinates */
  aiState?: 'patrolling' | 'ambushing' | 'striking' | 'repairing' | 'resting';
  x?: number;
  z?: number;
  targetSpotId?: string;
  /** v17.0: Psychological fear/stress 0..100 (independent of stamina) */
  stress: number;
  /** v17.0: Remaining seconds of post-scare fear flash (>0 shakes silhouette) */
  fearFlash: number;
  /** v17.0: Resignation buffer sessions left; 0 = has not handed in notice */
  noticeTurns: number;
  /** v17.0: Resigned; kept one extra session for settlement display before removal */
  quit?: boolean;
}

/** v17.0: VIP membership card record (4B) */
export interface VipMember {
  id: string;
  nightsActive: number;
  unscaredNights: number;
  renewals: number;
  companions: number;
}

/** v17.0: Paid advertising campaign state (4C) */
export interface AdCampaignState {
  tier: 0 | 1 | 2 | 3; // 0 none, 1 small, 2 large, 3 trending
  forumAd: boolean;
  spentTotal: number;
  reporterRisk: number;
}

/** v17.0: Managed out-of-town branch (4D) */
export interface BranchState {
  id: string;
  name: string;
  city: string;
  theme: VenueThemeId;
  unlocked: boolean;
  staffIds: string[];
  /** 每場被動權利金收入（非負有限數，存檔經 normalizeBranch 守門） */
  nightlyIncome: number;
  /** 已營運場次（非負整數，存檔經 normalizeBranch 守門） */
  nightsRun: number;
}

/** v0.8: Live Control Console state */
export interface ControlConsoleState {
  manualScareCooldown: number; // seconds remaining
  intercomCooldown: number;    // seconds remaining
  comboCount: number;          // consecutive timely manual scares in current session
  comboTimer: number;          // seconds until combo resets
  lastActionNote: string | null;
  /** #02: Per-prop independent cooldowns (seconds) for 3D click-to-trigger */
  propCooldowns?: Record<string, number>;
}

/** v0.8: Two-choice interactive decision event */
export interface InteractiveEventOption {
  id: 'a' | 'b';
  label: string;
  summary: string;
  cashDelta: number;
  reputationDelta: number;
  durabilityDelta?: number;
  satisfactionBonus?: number;
}

export interface InteractiveEventPrompt {
  id: string;
  title: string;
  description: string;
  venueTheme: VenueThemeId;
  optionA: InteractiveEventOption;
  optionB: InteractiveEventOption;
}

/** v0.9: Marketing campaigns */
export type MarketingCampaignId = 'none' | 'social_ads' | 'ghost_month' | 'influencer_collab';

export interface MarketingCampaignDef {
  id: MarketingCampaignId;
  name: string;
  costPerSession: number;
  reputationReq: number;
  ticketDemandBonus: number; // extra price tolerance or revenue multiplier
  extraGuests: number;
  reputationGainBonus: number;
  preferredSegment: GuestSegmentId;
  description: string;
}

/** v0.9: AI / procedural social media guest review */
export interface GuestReviewPost {
  id: string;
  sessionNumber: number;
  venueTheme: VenueThemeId;
  venueName: string;
  author: string;
  handle: string;
  rating: number; // 1..5
  text: string;
  tags: string[];
  source: 'gemini' | 'local';
  timestamp: string;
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
  venueTheme?: VenueThemeId;
  venueName?: string;
  timestamp: string;
  groupSize: number;
  wasForcedStop: boolean;
  satisfaction: number; // 0 - 100
  durationSeconds: number;
  ticketRevenue: number;
  souvenirRevenue: number;
  charterRevenue: number;
  maintenanceCost: number;
  staffSalaryCost?: number;
  marketingCost?: number;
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
  manualComboPeak?: number;
  diagnostics?: SessionDiagnostics;
  loanPayment?: number;
  weatherAtRun?: WeatherId;
  franchiseRevenue?: number;
}


/** v1.2: Achievements, Challenge Contracts & Brand Star Rating */
export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  check: (state: GameState) => boolean;
}

export interface ChallengeContractDef {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  rewardCash: number;
  rewardReputation: number;
  kind: 'high_satisfaction' | 'manual_combo' | 'profit_target' | 'multi_venue_run' | 'zero_stuck';
  threshold: number;
}

export interface ActiveContractState {
  contractId: string;
  progress: number;
  acceptedAtSession: number;
}


/** v2.0: 12 Deep Tycoon Mechanics Types */
export type WeatherId = 'clear' | 'rain' | 'storm' | 'blood_moon';
export type InsurancePlanId = 'none' | 'basic' | 'premium';
export type FestivalId = 'urban_premiere' | 'campus_cup';

export interface WeatherDef {
  id: WeatherId;
  label: string;
  atmosphereBonus: number;
  revenueMultiplier: number;
  wearMultiplier: number;
  description: string;
}

export interface PowerGridState {
  capacityKw: number;
  backupGeneratorOwned: boolean;
  upgradeLevel: number; // 0..3
}

export interface LoanOfferDef {
  id: string;
  name: string;
  principal: number;
  totalRepayment: number;
  sessions: number;
  reputationReq: number;
  description: string;
}

export interface ActiveLoanState {
  offerId: string;
  name: string;
  remainingBalance: number;
  perSessionPayment: number;
  sessionsLeft: number;
}

export type SeasonalThemeId = 'none' | 'summer_ghost' | 'halloween' | 'winter_asylum';

export interface SeasonalThemeDef {
  id: SeasonalThemeId;
  name: string;
  setupCost: number;
  revenueBonus: number;
  atmosphereBonus: number;
  wearReduction: number;
  description: string;
}

export interface CompetitorVenueState {
  id: string;
  name: string;
  specialty: string;
  rating: number; // 0..100
  surpassed: boolean;
}

export interface MerchItemDef {
  id: string;
  name: string;
  researchCost: number;
  revenuePerGuest: number;
  description: string;
}

export type ScareScriptModeId = 'balanced' | 'crescendo' | 'ambush' | 'mystery';

export interface ScareScriptDef {
  id: ScareScriptModeId;
  name: string;
  satisfactionBonus: number;
  scareMultiplier: number;
  wearMultiplier: number;
  description: string;
}

export interface TechResearchDef {
  id: string;
  name: string;
  cost: number;
  category: 'ops' | 'energy' | 'marketing';
  effectSummary: string;
  description: string;
}

export interface SessionDiagnostics {
  atmosphereScore: number;
  scareScore: number;
  flowScore: number;
  valueScore: number;
}


/** #02: Clickable 3D prop hotspot definition */
export interface InteractivePropHotspot {
  id: string;
  venueTheme: VenueThemeId;
  name: string;
  x: number;
  y: number;
  z: number;
  cooldownSeconds: number;
}

/** #04: Configurable room prop slot mode */
export type PropSlotMode = 'scare' | 'atmosphere' | 'guidance';

export interface PropSlotDef {
  id: string;
  venueTheme: VenueThemeId;
  label: string;
  x: number;
  z: number;
  defaultMode: PropSlotMode;
}

/** #05: Live 3D venue incident (power blackout / smoking broken rig) */
export interface VenueIncident {
  id: string;
  venueTheme: VenueThemeId;
  kind: 'blackout' | 'broken_rig';
  label: string;
  x: number;
  z: number;
  repairProgress: number; // 0..100
  remainingSeconds: number;
}

export interface BrandRating {
  stars: 1 | 2 | 3 | 4 | 5;
  score: number; // 0..100
  title: string;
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
  /** v0.7: Per-venue independent ticket prices */
  venueTicketPrices: Record<VenueThemeId, number>;
  /** v0.7: Multi-venue combo pass toggle */
  comboPassEnabled: boolean;
  sessionCount: number;
  totalGuestsServed: number;
  venueStatus: VenueStatus;
  speedMultiplier: SpeedMultiplier;
  /** v6.2: Auto-assist live console (auto manual scare & intercom rescue at high speed) */
  autoAssistEnabled: boolean;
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
  /** v0.8: Hired staff (actors & technicians) */
  staff: StaffMember[];
  /** v0.8: Live operator console cooldowns & scare combo */
  consoleState: ControlConsoleState;
  /** v0.8: Pending interactive 2-choice decision event */
  pendingDecisionEvent: InteractiveEventPrompt | null;
  /** v0.9: Active marketing campaign */
  activeCampaign: MarketingCampaignId;
  /** v0.9: Per-venue equipment durability (0..100) */
  venueDurability: Record<VenueThemeId, number>;
  /** v0.9: Recent social reviews feed */
  socialReviews: GuestReviewPost[];
  /** v1.2: Unlocked achievement IDs */
  unlockedAchievements: string[];
  /** v1.2: Active challenge contract */
  activeContract: ActiveContractState | null;
  /** v1.2: Completed challenge contract IDs */
  completedContracts: string[];
  /** v1.3: High-stakes Nightmare Mode (+35% revenue, 2x durability wear) */
  nightmareMode: boolean;
  /** v1.4: Auto-repair venues when durability drops below 65% */
  autoRepairEnabled: boolean;
  /** v1.4: Whether a VIP mystery inspector is visiting the current session */
  vipInspectionActive: boolean;
  /** v2.0: Dynamic weather condition */
  weather: WeatherId;
  /** v2.0: Power grid capacity & backup generator */
  powerGrid: PowerGridState;
  /** v2.0: Safety medical station preventing panic refunds */
  safetyStationOwned: boolean;
  /** v2.0: Security & evacuation drill level (0..3) */
  securityLevel: number;
  /** v2.0: Active business loan */
  activeLoan: ActiveLoanState | null;
  /** v2.0: Active seasonal venue decor */
  seasonalTheme: SeasonalThemeId;
  /** v2.0: City competitor venues */
  competitors: CompetitorVenueState[];
  /** v2.0: Researched souvenir/F&B merchandise IDs */
  researchedMerch: string[];
  /** v2.0: Active scare pacing script */
  scareScript: ScareScriptModeId;
  /** v2.0: Completed cross-venue R&D tech IDs */
  researchedTechs: string[];
  /** v2.2: Streetfront neon signboard upgrade level (0..3) */
  signboardLevel: number;
  /** v2.2: Curbside umbrella & hot-drink welcome service outside front door */
  curbsideServiceOwned: boolean;
  /** v2.3: Night operating clock hour (19..26 representing 19:00..02:00) */
  nightHour: number;
  /** v2.3: Loyalty membership program & accumulated returning members（非負整數） */
  membershipProgramOwned: boolean;
  loyaltyMembers: number;
  /** v2.3: Facility liability & blackout insurance tier */
  insurancePlan: InsurancePlanId;
  /** v2.4: Remaining sessions cooldown before next special festival */
  festivalCooldown: number;
  /** v2.5: Out-of-city franchised spatial-fold branches generating passive royalties */
  franchiseCount: number;
  /** v3.0: 30-point deep commercial, lore, staff welfare & urban ecosystem state */
  v3: V3State;
  /** v4.0: 50-point flagship engineering, rigging, corporate finance & urban synergy state */
  v4: V4State;
  /** v5.0: 100-point master collection (70 upgrades, 10 relics, 10 policies) */
  v5: V5State;
  /** v8.0: 120-item Apex Upgrade Mastery System */
  v8: V8State;
  /** v9.0: Prestige Ascension, Permanent Shard Talents & Global Conglomerate Leaderboard */
  v9: V9State;
  /** v11.0: Custom Scenario Studio & Smart Fleet Tune-Up */
  v11: V11State;
  /** v13.0: Cinema-style 3-wing hub staff escort upgrade level (0=unescorted, 1..3=escorted) */
  usherEscortLevel: 0 | 1 | 2 | 3;
  /** v13.0: Cumulative wrong turns taken by unescorted guests at corridor forks */
  wrongTurnCount: number;
  /** v15.0: 200-Item Grand Expansion System */
  v15: V15State;
  /** v16.0: Active corridor escort sprint boost timer (seconds) */
  escortSprintTimer: number;
  /** v16.0: Cooldown before next escort sprint boost */
  escortSprintCooldown: number;
  /** v17.0: Priority wing focus for escort team ('all' | 'wing_a' | 'wing_b' | 'wing_c') */
  wingFocus: 'all' | 'wing_a' | 'wing_b' | 'wing_c';
  /** v17.0: Auto-invest affordable upgrades after session settlement */
  autoInvestAllEnabled: boolean;
  /** v20.0: Cross-wing cinema multiplex VIP pass level (0..3) */
  multiplexVipPassLevel: 0 | 1 | 2 | 3;
  /** v20.0: Cumulative cross-wing VIP pass conversions（非負整數） */
  vipPassConversions: number;
  /** v17.0: Streamer accumulated followers（非負有限數） */
  followers: number;
  /** v17.0: Cumulative livestream gifts / tips revenue（非負有限數） */
  streamRevenue: number;
  /** v17.0: Cumulative streamer bad reviews（非負整數） */
  badReviewCount: number;
  /** v17.0: VIP membership card holders (4B) */
  vipMembers: VipMember[];
  /** v17.0: Paid advertising campaign state (4C) */
  ads: AdCampaignState;
  /** v17.0: Managed out-of-town branches (4D) */
  branches: BranchState[];
  /** #04: Player-customized prop slot modes per room node */
  slotConfigs: Record<string, PropSlotMode>;
  /** #05: Active 3D incidents (blackout / broken rig) awaiting technician or emergency fix */
  activeIncidents: VenueIncident[];
  /** v6.1: Secret 6th venue (Abandoned Subway Station) discovered clue count (0..3) */
  subwayCluesFound: number;
  /** v16.2: Director Tactical Skills, Phantom Anomalies, Night Modifiers, Blueprints & Codex */
  v16_2: V16_2State;
  v16_3: V16_3State;
  v16_4: V16_4State;
  v16_5: V16_5State;
  v16_6: V16_6State;
  v16_7: V16_7State;
  v16_8: V16_8State;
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
  specialRole?: string;
  fear?: number;
}
