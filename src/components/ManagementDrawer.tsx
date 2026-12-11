import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDialogFocus } from './useDialogFocus';
import {
  ACHIEVEMENTS,
  CHALLENGE_CONTRACTS,
  EXPANSION_BLUEPRINTS,
  getUpgradesForVenue,
  GUEST_SEGMENTS,
  MARKETING_CAMPAIGNS,
  MILESTONES,
  PROP_SLOTS,
  STAFF_ROSTER_CATALOG,
  UPGRADE_CATALOG,
  VENUE_META,
  VENUE_ORDER,
} from '../game/catalog';
import {
  canPurchaseUpgrade,
  canUnlockExpansionVenue,
  computeBrandStarRating,
  computeVenueMetrics,
  getSmartAdvisorTip,
  hasVenueStaffSynergy,
} from '../game/simulation';
import type {
  DynamicPricingMode,
  ScentProfileId,
  WaiverMode,
} from '../game/v3Systems';
import type {
  FestivalId,
  GameState,
  InsurancePlanId,
  MarketingCampaignId,
  PropSlotMode,
  SaveSlotMeta,
  ScareScriptModeId,
  SeasonalThemeId,
  UpgradeCategory,
  VenueMetrics,
  VenueThemeId,
} from '../game/types';
import { AnalyticsPanel } from './AnalyticsPanel';
import { EmpirePanel } from './EmpirePanel';
import { V3HubPanel } from './V3HubPanel';
import { V4FlagshipPanel } from './V4FlagshipPanel';
import { V5MasterPanel } from './V5MasterPanel';
import { V8ApexPanel } from './V8ApexPanel';
import { V9PrestigePanel } from './V9PrestigePanel';
import { V11StudioPanel } from './V11StudioPanel';
import { V15GrandPanel } from './V15GrandPanel';
import { V16ExpansionPanel } from './V16ExpansionPanel';
import { V16_2DirectorPanel } from './V16_2DirectorPanel';
import type { DirectorBlueprintId, DirectorSkillId, NightModifierId } from '../game/v16_2Systems';
import type { SymphonyMovementId } from '../game/v16_5Systems';
import type { OptimizePresetId } from '../game/v16_6Systems';
import type { NocturneFestivalId } from '../game/v16_8Systems';
import type { V15CategoryId } from '../game/v15Systems';
import type { CustomScenarioDef } from '../game/v11Systems';
import { MULTIPLEX_VIP_TIERS, MULTIPLEX_WINGS, USHER_ESCORT_TIERS, computeMultiplexDiagnostics, computeWingLiveStats, computeWingSynergies, getMultiplexVipTier, getUsherEscortTier } from '../game/multiplexSystem';
import type { V8CategoryId } from '../game/v8Systems';
import type { DrawerTab } from './BottomDock';
import {
  IconAlert,
  IconChart,
  IconCheck,
  IconClipboard,
  IconClose,
  IconLock,
  IconOverview,
  IconPlay,
  IconSave,
  IconStop,
} from './Icons';

interface ManagementDrawerProps {
  activeTab: DrawerTab;
  state: GameState;
  metrics: VenueMetrics;
  saveSlots: SaveSlotMeta[];
  onClose: () => void;
  onSelectTab?: (tab: Exclude<DrawerTab, null>) => void;
  onBuyUpgrade: (upgradeId: string) => void;
  onUnlockVenue: (themeId: VenueThemeId) => void;
  onSwitchVenue: (themeId: VenueThemeId) => void;
  onGracefulStop: () => void;
  onForcedStop: () => void;
  onResume: () => void;
  onChangeTicketPrice: (price: number) => void;
  onChangeVenueTicketPrice: (themeId: VenueThemeId, price: number) => void;
  onToggleComboPass: () => void;
  onVenueGracefulStop: (themeId: VenueThemeId) => void;
  onVenueForcedStop: (themeId: VenueThemeId) => void;
  onVenueResume: (themeId: VenueThemeId) => void;
  onHireStaff: (staffId: string, venueTheme: VenueThemeId) => void;
  onAssignStaff: (staffId: string, venueTheme: VenueThemeId) => void;
  onToggleStaffRest: (staffId: string) => void;
  onSelectCampaign: (campaignId: MarketingCampaignId) => void;
  onRepairVenue: (themeId: VenueThemeId) => void;
  onAcceptContract: (contractId: string) => void;
  onAbandonContract: () => void;
  onToggleNightmareMode: () => void;
  onExportSaveJson: () => void;
  onImportSaveJson: (raw: string) => { ok: boolean; error?: string };
  onTrainStaff: (staffId: string) => void;
  onToggleAutoRepair: () => void;
  onUpgradePower: () => void;
  onBuyGenerator: () => void;
  onBuySafetyStation: () => void;
  onUpgradeSecurity: () => void;
  onTakeLoan: (offerId: string) => void;
  onRepayLoanEarly: () => void;
  onSelectSeasonalTheme: (themeId: SeasonalThemeId) => void;
  onResearchMerch: (merchId: string) => void;
  onSelectScareScript: (scriptId: ScareScriptModeId) => void;
  onResearchTech: (techId: string) => void;
  onUpgradeSignboard: () => void;
  onBuyCurbsideService: () => void;
  onBuyMembership: () => void;
  onSelectInsurance: (plan: InsurancePlanId) => void;
  onRepairAllVenues: () => void;
  onSetAllStaffDuty: (resting: boolean) => void;
  onLaunchFestival: (festivalId: FestivalId) => void;
  onStopAllVenues: () => void;
  onResumeAllVenues: () => void;
  onOpenFranchise: () => void;
  onSetDynamicPricing: (mode: DynamicPricingMode) => void;
  onSetWaiverMode: (mode: WaiverMode) => void;
  onSetScent: (scent: ScentProfileId) => void;
  onToggleStaffBonus: () => void;
  onToggleContrast: () => void;
  onBuyV3OneTime: (f: 'vip_fastpass' | 'shuttle_bus' | 'street_photo' | 'pr_office' | 'subscription_box') => void;
  onUpgradeV3Tier: (t: 'photo_studio' | 'breakroom' | 'costume' | 'street_partner') => void;
  onDepositTreasury: (amt: number) => void;
  onWithdrawTreasury: (amt: number) => void;
  onClaimGrant: (grantId: string) => void;
  onEnterAward: () => void;
  onTrainAllStaff: () => void;
  onUpgradeV4Facility: (facilityId: string) => void;
  onIssueBond: () => void;
  onLaunchAnnualPass: () => void;
  onAutoInvestV4: () => void;
  onBuyV5Upgrade: (upgradeId: string) => void;
  onToggleV5Policy: (policyId: string) => void;
  onAutoInvestV5Batch: () => void;
  onEnableRecommendedPolicies: () => void;
  onBuyV8Upgrade: (id: string) => void;
  onBuyV8Batch: (count: number) => void;
  onBuyV8CategoryAll: (category: V8CategoryId) => void;
  onAscend: () => void;
  onBuyV9Talent: (talentId: string) => void;
  onClaimRivalBounty: (rivalId: string) => void;
  onSaveScenario: (draft: Omit<CustomScenarioDef, 'id' | 'createdAt'> & { id?: string }) => void;
  onSelectScenario: (id: string | null) => void;
  onDeleteScenario: (id: string) => void;
  onRunFleetTuneUp: () => void;
  onUpgradeUsherEscort: () => void;
  onBuyV15Item: (id: string) => void;
  onBuyV15Batch: (count: number) => void;
  onBuyV15CategoryAll: (category: V15CategoryId) => void;
  onSetWingFocus: (focus: 'all' | 'wing_a' | 'wing_b' | 'wing_c') => void;
  onToggleAutoInvestAll: () => void;
  onSupremeSweep: () => void;
  onUpgradeMultiplexVipPass: () => void;
  onOptimizeMultiplexFlow: () => void;
  onSetPropSlot: (slotId: string, mode: PropSlotMode) => void;
  onForceStaffStrike: (staffId: string) => void;
  onPurchaseVip: () => void;
  onPlaceAd: (tier: 0 | 1 | 2 | 3) => void;
  onToggleForumAd: () => void;
  onUnlockBranch: (templateId: string) => void;
  onAssignBranchStaff: (branchId: string, staffId: string) => void;
  onRemoveBranchStaff: (branchId: string, staffId: string) => void;
  onSaveSlot: (slotId: 2 | 3 | 4) => void;
  onLoadSlot: (slotId: 1 | 2 | 3 | 4) => void;
  onCastDirectorSkill: (skillId: DirectorSkillId) => void;
  onCaptureAnomaly: (anomalyId: string, x: number, z: number) => void;
  onSelectNightModifier: (modId: NightModifierId) => void;
  onApplyBlueprint: (bpId: DirectorBlueprintId) => void;
  onClaimMission: (templateId: string) => void;
  onRerollMissions: () => void;
  onForgeRelic: (relicId: string) => void;
  onSocketRelic: (venueId: VenueThemeId, relicId: string | null) => void;
  onAutoSocketRelics: () => void;
  onOpenCrisisModal: () => void;
  onSetSymphonyMovement: (movId: SymphonyMovementId) => void;
  onTriggerGrandFinale: () => void;
  onSmartOptimize: () => void;
  onSetOptimizePreset: (preset: OptimizePresetId) => void;
  onToggleSchedule: (enabled: boolean) => void;
  onApplySchedulePreset: (presetId: string) => void;
  onSummonRiftBoss: () => void;
  onStrikeRiftBoss: () => void;
  onSelectWingContract: (contractId: string) => void;
  onClaimBounty: (bountyId: string) => void;
  onClaimAllBounties: () => void;
  onSetFestival: (festId: NocturneFestivalId) => void;
  onTriggerOverdrive: () => void;
  onUnlockAll?: () => void;
}

const CATEGORY_TABS: { id: UpgradeCategory; label: string }[] = [
  { id: 'atmosphere', label: '氛圍類' },
  { id: 'scare', label: '驚嚇機關類' },
  { id: 'puzzle', label: '解謎與引導類' },
  { id: 'special', label: '特殊升級（彩蛋槽位）' },
];

export function ManagementDrawer({
  activeTab,
  state,
  metrics,
  saveSlots,
  onClose,
  onSelectTab,
  onBuyUpgrade,
  onUnlockVenue,
  onSwitchVenue,
  onGracefulStop,
  onForcedStop,
  onResume,
  onChangeTicketPrice,
  onChangeVenueTicketPrice,
  onToggleComboPass,
  onVenueGracefulStop,
  onVenueForcedStop,
  onVenueResume,
  onHireStaff,
  onAssignStaff,
  onToggleStaffRest,
  onSelectCampaign,
  onRepairVenue,
  onAcceptContract,
  onAbandonContract,
  onToggleNightmareMode,
  onExportSaveJson,
  onImportSaveJson,
  onTrainStaff,
  onToggleAutoRepair,
  onUpgradePower,
  onBuyGenerator,
  onBuySafetyStation,
  onUpgradeSecurity,
  onTakeLoan,
  onRepayLoanEarly,
  onSelectSeasonalTheme,
  onResearchMerch,
  onSelectScareScript,
  onResearchTech,
  onUpgradeSignboard,
  onBuyCurbsideService,
  onBuyMembership,
  onSelectInsurance,
  onRepairAllVenues,
  onSetAllStaffDuty,
  onLaunchFestival,
  onStopAllVenues,
  onResumeAllVenues,
  onOpenFranchise,
  onSetDynamicPricing,
  onSetWaiverMode,
  onSetScent,
  onToggleStaffBonus,
  onToggleContrast,
  onBuyV3OneTime,
  onUpgradeV3Tier,
  onDepositTreasury,
  onWithdrawTreasury,
  onClaimGrant,
  onEnterAward,
  onTrainAllStaff,
  onUpgradeV4Facility,
  onIssueBond,
  onLaunchAnnualPass,
  onAutoInvestV4,
  onBuyV5Upgrade,
  onToggleV5Policy,
  onAutoInvestV5Batch,
  onEnableRecommendedPolicies,
  onBuyV8Upgrade,
  onBuyV8Batch,
  onBuyV8CategoryAll,
  onAscend,
  onBuyV9Talent,
  onClaimRivalBounty,
  onSaveScenario,
  onSelectScenario,
  onDeleteScenario,
  onRunFleetTuneUp,
  onUpgradeUsherEscort,
  onBuyV15Item,
  onBuyV15Batch,
  onBuyV15CategoryAll,
  onSetWingFocus,
  onToggleAutoInvestAll,
  onSupremeSweep,
  onUpgradeMultiplexVipPass,
  onOptimizeMultiplexFlow,
  onSetPropSlot,
  onForceStaffStrike,
  onPurchaseVip,
  onPlaceAd,
  onToggleForumAd,
  onUnlockBranch,
  onAssignBranchStaff,
  onRemoveBranchStaff,
  onSaveSlot,
  onLoadSlot,
  onUnlockAll,
  onCastDirectorSkill,
  onCaptureAnomaly,
  onSelectNightModifier,
  onApplyBlueprint,
  onClaimMission,
  onRerollMissions,
  onForgeRelic,
  onSocketRelic,
  onAutoSocketRelics,
  onOpenCrisisModal,
  onSetSymphonyMovement,
  onTriggerGrandFinale,
  onSmartOptimize,
  onSetOptimizePreset,
  onToggleSchedule,
  onApplySchedulePreset,
  onSummonRiftBoss,
  onStrikeRiftBoss,
  onSelectWingContract,
  onClaimBounty,
  onClaimAllBounties,
  onSetFestival,
  onTriggerOverdrive,
}: ManagementDrawerProps) {
  const [upgradeCat, setUpgradeCat] = useState<UpgradeCategory>('atmosphere');
  const [upgradeVenue, setUpgradeVenue] = useState<VenueThemeId>(state.activeVenue ?? 'hospital');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const panelRef = useDialogFocus<HTMLDivElement>(activeTab != null);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  // m-02: 外部切館、讀檔後同步 drawer 內部升級樹所選分館
  useEffect(() => {
    setUpgradeVenue(state.activeVenue ?? 'hospital');
  }, [state.activeVenue]);

  // m-11: 存／讀檔回饋數秒後自動清除，並於卸載時清理計時器避免洩漏
  const clearFeedbackLater = useCallback(() => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSaveFeedback(null);
      feedbackTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
    };
  }, []);

  if (!activeTab) return null;

  const selectedVenue: VenueThemeId = (state.unlockedVenues ?? ['hospital']).includes(upgradeVenue)
    ? upgradeVenue
    : 'hospital';
  const selectedVenueMetrics = computeVenueMetrics(state.purchasedUpgrades, selectedVenue, state.slotConfigs);
  const selectedVenueStatus =
    selectedVenue === 'hospital'
      ? state.venueStatus
      : (state.expansionRuns?.[selectedVenue]?.status ?? 'running');
  const selectedVenueHasGuests =
    selectedVenue === 'hospital'
      ? (state.guests ?? []).some((g) => !g.exited)
      : Boolean((state.expansionRuns?.[selectedVenue]?.guests ?? []).some((g) => !g.exited));
  const isHardwareLocked =
    selectedVenueStatus !== 'construction' &&
    (selectedVenueStatus !== 'intermission' || selectedVenueHasGuests);

  // m-03: 所有分館統一套用分類頁籤篩選
  const visibleUpgrades = getUpgradesForVenue(selectedVenue).filter(
    (u) => u.category === upgradeCat,
  );

  const titleMap: Record<Exclude<DrawerTab, null>, string> = {
    v16_2director: '導演指揮部 (v16.9) — 幻影交響、聖物工坊、九館精通與圖鑑',
    upgrades: `${VENUE_META[selectedVenue]?.shortName ?? selectedVenue} — 升級科技樹`,
    staff: '演藝人員排班、檔期行銷與設備保養',
    empire: '帝國策略 — 配電、融資、研發、劇本與同城競品',
    v3hub: '商業中心 — 企業定存、文創補助、金嚇獎、香氛與封院秘辛',
    v4flagship: '旗艦總部 — 40 項跨維度建築、機關、IP 商業與傳奇徽章',
    v5master: '典藏中心 — 70 項精細分館商圈升級、10 項政策與 10 件隱藏文物',
    v8apex: '百項升級中心 — 120 項六館進階機電、超頻自動與帝國資本升級',
    v9prestige: '二周目轉生殿堂 — 驚魂星塵天賦樹與全球驚魂集團即時排行榜',
    v11studio: '自訂劇本工坊 — 打造專屬驚魂劇本、3D 氛圍光色與全館一鍵總體檢',
    v15grand: '終極 200 項擴展總部 — 十維分類精修、三翼走廊、節能超頻與全球營運',
    operations: '分館定價、主線里程碑與擴充藍圖',
    reports: '營運數據趨勢、社群口碑牆與結算紀錄',
    saves: '存檔管理（共四欄）',
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.74)' }}
      role="dialog"
      aria-modal="true"
      aria-label={titleMap[activeTab]}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="hud-glass-elevated hud-modal-in w-full max-w-5xl max-h-[86vh] flex flex-col rounded-2xl border border-[#35594d]/85 overflow-hidden outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#1f302a]">
          <div>
            <h2 className="text-lg font-semibold text-[#eef5f2]">{titleMap[activeTab]}</h2>
            <p className="text-xs text-[#8ba59b] mt-0.5">
              現金資金 <span className="font-mono-nums text-[#f59e0b]">${Math.round(state.cash).toLocaleString()}</span>
              <span className="mx-2 text-[#2c423b]">·</span>
              口碑 <span className="font-mono-nums text-[#34d399]">{Math.round(state.reputation)}/100</span>
              <span className="mx-2 text-[#2c423b]">·</span>
              自動平衡判定：
              <span
                className={
                  metrics.balanceStatus === '剛好'
                    ? 'text-[#6ee7b7]'
                    : metrics.balanceStatus === '太嚇'
                      ? 'text-[#f87171]'
                      : 'text-[#fbbf24]'
                }
              >
                {metrics.balanceStatus}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉面板"
            className="hud-btn-press w-9 h-9 flex items-center justify-center rounded-md bg-[#14201c] hover:bg-[#1e2f2a] text-[#b4c8c0] border border-[#2c423b] transition-colors"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* v18.0 Quick In-Drawer Tab Switcher Strip */}
        {onSelectTab && (
          <div
            role="tablist"
            aria-label="面板分頁切換"
            className="flex items-center gap-1 px-4 py-2 border-b border-[#192823] bg-[#0a110f]/75 overflow-x-auto no-scrollbar shrink-0"
          >
            {(
              [
                ['v16_2director', `導演總控 (${state.v16_2?.activeAnomalies?.length ?? 0})`],
                ['upgrades', '升級樹'],
                ['staff', `人員行銷 (${(state.staff ?? []).length})`],
                ['empire', '帝國策略'],
                ['v3hub', '商業中心'],
                ['v4flagship', '旗艦總部'],
                ['v5master', '典藏中心'],
                ['v8apex', `百項 (${state.v8?.ownedIds?.length ?? 0}/120)`],
                ['v9prestige', '殿堂排行'],
                ['v11studio', '劇本工坊'],
                ['v15grand', `200擴展 (${state.v15?.ownedIds?.length ?? 0}/200)`],
                ['operations', `經營 (領路Lv.${state.usherEscortLevel ?? 0})`],
                ['reports', `報表 (${(state.reports ?? []).length})`],
                ['saves', '存檔管理'],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                onClick={() => onSelectTab(tabId)}
                className={`hud-btn-press px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap ${
                  activeTab === tabId
                    ? 'bg-[#34d399] text-[#07110e] font-semibold shadow-sm'
                    : 'bg-[#121c19] text-[#8da69c] hover:text-[#eef5f2] hover:bg-[#1a2924]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* v2.2 Smart Advisor Strip */}
        {(() => {
          const tip = getSmartAdvisorTip(state);
          const barCls =
            tip.level === 'warn'
              ? 'bg-[#2a1515] border-[#ef4444]/40 text-[#f87171]'
              : tip.level === 'info'
                ? 'bg-[#121c24] border-[#253b4a] text-[#7dd3fc]'
                : 'bg-[#0f1f19] border-[#244e40]/60 text-[#6ee7b7]';
          return (
            <div className={`px-6 py-2 text-xs border-b flex items-center gap-2 ${barCls}`}>
              <span className="font-semibold shrink-0">顧問建議：</span>
              <span className="truncate min-w-0">{tip.text}</span>
            </div>
          );
        })()}

        {/* Scrollable Content */}
        <div ref={bodyScrollRef} className="flex-1 overflow-y-auto console-scroll p-6 space-y-6">
          {/* === TAB 0: V16.2 DIRECTOR HQ === */}
          {activeTab === 'v16_2director' && (
            <V16_2DirectorPanel
              state={state}
              onCastSkill={onCastDirectorSkill}
              onCaptureAnomaly={onCaptureAnomaly}
              onSelectNightModifier={onSelectNightModifier}
              onApplyBlueprint={onApplyBlueprint}
              onClaimMission={onClaimMission}
              onRerollMissions={onRerollMissions}
              onForgeRelic={onForgeRelic}
              onSocketRelic={onSocketRelic}
              onAutoSocketRelics={onAutoSocketRelics}
              onOpenCrisisModal={onOpenCrisisModal}
              onSetSymphonyMovement={onSetSymphonyMovement}
              onTriggerGrandFinale={onTriggerGrandFinale}
              onSmartOptimize={onSmartOptimize}
              onSetOptimizePreset={onSetOptimizePreset}
              onToggleSchedule={onToggleSchedule}
              onApplySchedulePreset={onApplySchedulePreset}
              onSummonRiftBoss={onSummonRiftBoss}
              onStrikeRiftBoss={onStrikeRiftBoss}
              onSelectWingContract={onSelectWingContract}
              onClaimBounty={onClaimBounty}
              onClaimAllBounties={onClaimAllBounties}
              onSetFestival={onSetFestival}
              onTriggerOverdrive={onTriggerOverdrive}
              onLocateVenue={(themeId) => {
                onSwitchVenue(themeId);
                onClose();
              }}
            />
          )}
          {/* === TAB 1: UPGRADES === */}
          {activeTab === 'upgrades' && (
            <>
              {/* v0.7 Per-Venue Upgrade Tree Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div role="radiogroup" aria-label="升級樹分館選擇" className="flex flex-wrap items-center gap-1.5">
                  {VENUE_ORDER.map((themeId) => {
                    const meta = VENUE_META[themeId] ?? VENUE_META.hospital;
                    const unlocked = (state.unlockedVenues ?? ['hospital']).includes(themeId);
                    const active = selectedVenue === themeId;
                    return (
                      <button
                        key={themeId}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={!unlocked}
                        onClick={() => setUpgradeVenue(themeId)}
                        className={`hud-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#1c382f] text-[#eef5f2] border-[#34d399]/70'
                            : unlocked
                              ? 'bg-[#121b18] text-[#a5bbb2] hover:text-[#eef5f2] border-[#22342e]'
                              : 'bg-[#0e1412] text-[#556962] border-[#1a2622]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-sm"
                          style={{ backgroundColor: unlocked ? meta.accentHex : '#42524c' }}
                        />
                        <span>{meta.shortName}</span>
                        {!unlocked && <IconLock className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
                <div className="text-[11px] font-mono-nums text-[#8ab4a5]">
                  氛圍 {selectedVenueMetrics.atmosphere} · 驚嚇 {selectedVenueMetrics.scare} · 引導 {selectedVenueMetrics.guidance}（{selectedVenueMetrics.balanceStatus}）
                </div>
              </div>

              {/* Running Lock Notice Bar */}
              {isHardwareLocked ? (
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded border border-[#5e4620] bg-[#1a160d]">
                  <div className="flex items-start gap-3">
                    <IconLock className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <div className="font-semibold text-[#f8d084]">
                        場次運行中 — 硬體與內容升級目前鎖定
                      </div>
                      <p className="text-[#c6b99c] mt-0.5">
                        調票價與檢視數據可照常操作；若要改裝機關或解鎖側房，請先預約「空檔停工」（免賠償）或執行「強制停工」。
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onVenueGracefulStop(selectedVenue)}
                      className="hud-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#212e29] hover:bg-[#2b3c36] text-[#e1ece7] border border-[#324a42] whitespace-nowrap"
                    >
                      <IconStop className="w-3.5 h-3.5" />
                      <span>預約空檔停工</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onVenueForcedStop(selectedVenue)}
                      className="hud-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#341c1c] hover:bg-[#472424] text-[#fca5a5] border border-[#7f2d2d]/70 whitespace-nowrap"
                    >
                      <IconAlert className="w-3.5 h-3.5" />
                      <span>立即強制停工</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded border border-[#244e40] bg-[#0f211b]">
                  <div className="text-xs leading-relaxed">
                    <div className="font-semibold text-[#6ee7b7]">
                      場內已淨空 — 施工改裝權限已開放
                    </div>
                    <p className="text-[#a5c5b8] mt-0.5">
                      系統會依您安裝的升級自動套算「剛好 / 太嚇 / 太卡」平衡狀態，無須手動調整難度滑桿。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onVenueResume(selectedVenue)}
                    className="hud-btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] whitespace-nowrap"
                  >
                    <IconPlay className="w-3.5 h-3.5" />
                    <span>完工並恢復接客</span>
                  </button>
                </div>
              )}

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[#1d2c27] pb-3" role="tablist">
                {CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={upgradeCat === cat.id}
                    onClick={() => setUpgradeCat(cat.id)}
                    className={`hud-btn-press px-3.5 py-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                      upgradeCat === cat.id
                        ? 'bg-[#1f3a31] text-[#6ee7b7] border border-[#34d399]/50'
                        : 'bg-[#121c19] text-[#9eb4ab] hover:text-[#eef5f2] border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* #04 Per-Room Configurable Prop Slots (Unlocked during construction) */}
              <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#eef5f2]">房間節點機關插槽自由配置（停工期解鎖）</h3>
                  <span className="text-[11px] text-[#8ba49b]">依客群動態切換驚嚇／氛圍／引導流派</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PROP_SLOTS.filter((sl) => sl.venueTheme === selectedVenue).map((sl) => {
                    const curMode = state.slotConfigs?.[sl.id] ?? sl.defaultMode;
                    return (
                      <div key={sl.id} className="p-2.5 rounded border border-[#1d2e28] bg-[#0c1412] flex items-center justify-between gap-2">
                        <span className="text-xs text-[#dce7e2]">{sl.label}</span>
                        <div
                          role="radiogroup"
                          aria-label={`${sl.label} 流派模式`}
                          className="flex items-center gap-1"
                        >
                          {(
                            [
                              { m: 'scare', lbl: '驚嚇' },
                              { m: 'atmosphere', lbl: '氛圍' },
                              { m: 'guidance', lbl: '引導' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.m}
                              type="button"
                              role="radio"
                              aria-checked={curMode === opt.m}
                              disabled={isHardwareLocked}
                              onClick={() => onSetPropSlot(sl.id, opt.m)}
                              className={`hud-btn-press px-2 py-0.5 rounded text-[10px] border transition-colors ${
                                curMode === opt.m
                                  ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/70 font-semibold'
                                  : 'bg-[#121c19] text-[#8ba49b] border-[#20302b] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e]'
                              }`}
                            >
                              {opt.lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Upgrade Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleUpgrades.map((up) => {
                  const owned = (state.purchasedUpgrades ?? []).includes(up.id);
                  const check = canPurchaseUpgrade(state, up.id);
                  const isUndiscoveredSpecial =
                    up.isSpecial && !(state.discoveredSpecials ?? []).includes(up.id);

                  return (
                    <div
                      key={up.id}
                      className={`p-4 rounded border flex flex-col justify-between gap-3 ${
                        owned
                          ? 'border-[#255243] bg-[#10201a]'
                          : 'border-[#21322c] bg-[#111917]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#eef5f2]">
                            {isUndiscoveredSpecial ? '未知特殊槽位（待觸發）' : up.name}
                          </h3>
                          <span className="text-xs font-mono-nums font-semibold text-[#f59e0b] shrink-0">
                            {owned ? '已安裝' : `$${up.cost.toLocaleString()}`}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-[#9cb4ab]">
                          {isUndiscoveredSpecial ? up.specialHint : up.description}
                        </p>

                        <div className="text-[11px] text-[#7db8a2] font-mono-nums pt-0.5">
                          {isUndiscoveredSpecial ? '透過經營事件或彩蛋解鎖' : up.effectSummary}
                        </div>

                        {up.requires.length > 0 && !owned && (
                          <div className="text-[11px] text-[#7f968d]">
                            前置條件：
                            {up.requires
                              .map((r) => UPGRADE_CATALOG.find((x) => x.id === r)?.name ?? r)
                              .join('、')}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#1b2924] flex items-center justify-between gap-2">
                        {owned ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[#34d399] font-medium">
                            <IconCheck className="w-3.5 h-3.5" />
                            <span>已啟用生效</span>
                          </span>
                        ) : (
                          <>
                            <span className="text-[11px] text-[#8aa098] truncate">
                              {check.allowed ? '可立即施工安裝' : check.reason}
                            </span>
                            <button
                              type="button"
                              disabled={!check.allowed}
                              onClick={() => onBuyUpgrade(up.id)}
                              className={`hud-btn-press px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                check.allowed
                                  ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                                  : 'bg-[#192420] text-[#5e746c] border border-[#24342f]'
                              }`}
                            >
                              購買安裝
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
                {visibleUpgrades.length === 0 && (
                  <div className="col-span-full flex flex-col items-center gap-2 py-8 text-center">
                    <IconClipboard className="w-6 h-6 text-[#5e746c]" />
                    <p className="text-xs text-[#8ba59b]">此分館目前沒有該分類的升級項目。</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* === TAB 1.5: STAFF, MARKETING & EQUIPMENT MAINTENANCE (v0.8 & v0.9) === */}
          {activeTab === 'staff' && (
            <div className="space-y-6">
              {/* Equipment Durability Strip */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#eef5f2]">各分館設備耐久與預防保養</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onRepairAllVenues}
                      className="hud-btn-press px-3 py-1 rounded text-xs font-medium bg-[#1a2f28] hover:bg-[#234036] text-[#6ee7b7] border border-[#2d5246] transition-colors"
                    >
                      全館一鍵保養
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetAllStaffDuty(false)}
                      className="hud-btn-press px-3 py-1 rounded text-xs font-medium bg-[#14201c] hover:bg-[#1e2f2a] text-[#dce7e2] border border-[#263b34] transition-colors"
                    >
                      全員恢復上崗
                    </button>
                    <button
                      type="button"
                      aria-pressed={state.autoRepairEnabled}
                      onClick={onToggleAutoRepair}
                    className={`hud-btn-press px-3 py-1 rounded text-xs font-medium border transition-colors ${
                      state.autoRepairEnabled
                        ? 'bg-[#1c382f] text-[#6ee7b7] border-[#34d399]/70'
                        : 'bg-[#131d1a] text-[#9eb5ac] border-[#243731]'
                    }`}
                  >
                    {state.autoRepairEnabled ? '自動預防保養（低於 65%）：已開啟' : '自動預防保養：未開啟'}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(state.unlockedVenues ?? ['hospital']).map((themeId) => {
                    const meta = VENUE_META[themeId] ?? VENUE_META.hospital;
                    const dur = Math.round(state.venueDurability?.[themeId] ?? 100);
                    return (
                      <div
                        key={themeId}
                        className="p-3.5 rounded border border-[#22342e] bg-[#111917] space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#e6f0ec]">{meta.shortName}</span>
                          <span className="font-mono-nums text-[#6ee7b7]">{dur}%</span>
                        </div>
                        <div className="h-1.5 rounded bg-[#1a2823] overflow-hidden">
                          <div
                            className="h-full rounded transition-all"
                            style={{
                              width: `${dur}%`,
                              backgroundColor: dur < 55 ? '#ef4444' : dur < 85 ? '#f59e0b' : '#34d399',
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={dur >= 99}
                          onClick={() => onRepairVenue(themeId)}
                          className={`hud-btn-press w-full py-1 rounded text-[11px] font-medium transition-colors ${
                            dur >= 99
                              ? 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                              : 'bg-[#1f3a31] hover:bg-[#284c40] text-[#6ee7b7]'
                          }`}
                        >
                          {dur >= 99 ? '狀態良好' : '立即保養至 100%'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Staff Roster & Assignment */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#eef5f2]">
                    驚嚇演員與設備技師名錄（已僱用 {(state.staff ?? []).length} 人）
                  </h3>
                  <span className="text-xs text-[#839b92]">
                    同館配置「演員＋技師」可觸發協同連攜（滿意 +4 · 連擊延長至 24s）
                    {(state.unlockedVenues ?? ['hospital']).some((v) => hasVenueStaffSynergy(state, v)) && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-[#183329] text-[#34d399] font-semibold">
                        協同生效中
                      </span>
                    )}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {STAFF_ROSTER_CATALOG.map((def) => {
                    const hired = (state.staff ?? []).find((m) => m.id === def.id);
                    const canAfford = state.cash >= def.hireCost;
                    return (
                      <div
                        key={def.id}
                        className={`p-4 rounded border space-y-2.5 ${
                          hired ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#21322c] bg-[#111917]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#eef5f2] truncate">{def.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#182923] text-[#7dd3fc]">
                                {def.role === 'actor' ? '驚嚇演員' : '設備技師'}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#8ba49b] mt-0.5">
                              {def.title} · 技能 <span className="font-mono-nums">Lv.{def.skill}</span> · 薪資 <span className="font-mono-nums">${def.salaryPerSession}/場</span>
                            </div>
                          </div>
                          {!hired && (
                            <span className="text-xs font-mono-nums font-semibold text-[#f59e0b]">
                              簽約 ${def.hireCost}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#a6bcb3]">{def.specialty}</p>

                        {hired ? (
                          <div className="pt-2 border-t border-[#1c2e28] space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[#8ba49b]">
                                狀態：{hired.quit ? '已離職' : hired.resting ? '輪休恢復中' : '執勤中'}
                              </span>
                              <span className="font-mono-nums text-[#6ee7b7]">
                                體力 {Math.round(hired.stamina)}%
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="flex items-center gap-1.5">
                                壓力
                                <span
                                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                                    hired.quit
                                      ? 'bg-[#5e746c]'
                                      : (hired.noticeTurns ?? 0) > 0
                                        ? 'bg-[#f87171]'
                                        : (hired.stress ?? 0) >= 70
                                          ? 'bg-[#fbbf24]'
                                          : 'bg-[#34d399]'
                                  }`}
                                />
                                <span className="font-mono-nums text-[#a6bcb3]">
                                  {Math.round(hired.stress ?? 0)}%
                                </span>
                              </span>
                              <span className="flex items-center gap-1.5">
                                {(hired.noticeTurns ?? 0) > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#3b1414] text-[#f87171] font-semibold">
                                    辭 · 緩衝 {hired.noticeTurns} 場
                                  </span>
                                )}
                                {(hired.fearFlash ?? 0) > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#2a1f2e] text-[#d8b4fe]">
                                    驚嚇餘暉
                                  </span>
                                )}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div
                                role="radiogroup"
                                aria-label={`${hired.name} 駐館選擇`}
                                className="flex items-center gap-1"
                              >
                                {(state.unlockedVenues ?? ['hospital']).map((v) => (
                                  <button
                                    key={v}
                                    type="button"
                                    role="radio"
                                    aria-checked={hired.assignedVenue === v}
                                    onClick={() => onAssignStaff(hired.id, v)}
                                    className={`hud-btn-press px-2 py-0.5 rounded text-[10px] border transition-colors ${
                                      hired.assignedVenue === v
                                        ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/60'
                                        : 'bg-[#121c19] text-[#8da59c] border-[#22342e] hover:text-[#eef5f2]'
                                    }`}
                                  >
                                    {VENUE_META[v]?.shortName ?? v}
                                  </button>
                                ))}
                              </div>
                              <div className="flex items-center gap-1.5">
                                {hired.role === 'actor' && !hired.resting && (
                                  <button
                                    type="button"
                                    disabled={hired.stamina < 15}
                                    onClick={() => onForceStaffStrike(hired.id)}
                                    className="hud-btn-press px-2 py-1 rounded text-[11px] bg-[#2e1a14] hover:bg-[#3f231b] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#fdba74] border border-[#b45324]/70"
                                  >
                                    立即突襲
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={hired.skill >= 12 || state.cash < 260 + (hired.skill - 6) * 110}
                                  onClick={() => onTrainStaff(hired.id)}
                                  className={`hud-btn-press px-2 py-1 rounded text-[11px] border transition-colors ${
                                    hired.skill >= 12
                                      ? 'bg-[#131c19] text-[#5e746c] border-[#1f2e29]'
                                      : state.cash >= 260 + (hired.skill - 6) * 110
                                        ? 'bg-[#262012] hover:bg-[#352c17] text-[#fcd34d] border-[#8c6a22]'
                                        : 'bg-[#131c19] text-[#5e746c] border-[#1f2e29]'
                                  }`}
                                >
                                  {hired.skill >= 12
                                    ? 'Lv.12 滿等'
                                    : (
                                      <>培訓 <span className="font-mono-nums">Lv.{hired.skill + 1} (${260 + (hired.skill - 6) * 110})</span></>
                                    )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleStaffRest(hired.id)}
                                  className="hud-btn-press px-2.5 py-1 rounded text-[11px] bg-[#1a2924] hover:bg-[#243831] text-[#dce7e2] border border-[#2d453d]"
                                >
                                  {hired.resting ? '恢復上崗' : '安排輪休'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-[#1b2924] flex justify-end">
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onHireStaff(def.id, state.activeVenue ?? 'hospital')}
                              className={`hud-btn-press px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                                canAfford
                                  ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                                  : 'bg-[#192420] text-[#5e746c] border border-[#24342f]'
                              }`}
                            >
                              {canAfford ? '招募入隊' : '資金不足'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Marketing Campaigns & Guest Segments */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#eef5f2]">檔期行銷與目標客群投放</h3>
                <div
                  role="radiogroup"
                  aria-label="檔期行銷活動"
                  className="grid grid-cols-1 md:grid-cols-2 gap-3"
                >
                  {MARKETING_CAMPAIGNS.map((camp) => {
                    const active = (state.activeCampaign ?? 'none') === camp.id;
                    const repOk = state.reputation >= camp.reputationReq;
                    return (
                      <div
                        key={camp.id}
                        className={`p-4 rounded border space-y-2 ${
                          active ? 'border-[#f59e0b]/70 bg-[#1c180f]' : 'border-[#21322c] bg-[#111917]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#eef5f2] truncate min-w-0">{camp.name}</span>
                          <span className="text-xs font-mono-nums text-[#f59e0b]">
                            {camp.costPerSession === 0 ? '免費' : `$${camp.costPerSession}/場`}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#a6bcb3]">{camp.description}</p>
                        <div className="flex items-center justify-between pt-1 text-[11px]">
                          <span className="text-[#7eb8a3]">
                            主力客群：{GUEST_SEGMENTS[camp.preferredSegment]?.label ?? '—'}
                          </span>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={!repOk || active}
                            onClick={() => onSelectCampaign(camp.id)}
                            className={`hud-btn-press px-3 py-1 rounded text-xs font-semibold transition-colors ${
                              active
                                ? 'bg-[#f59e0b] text-[#090d0c]'
                                : repOk
                                  ? 'bg-[#1f3a31] hover:bg-[#2a4e42] text-[#6ee7b7]'
                                  : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                            }`}
                          >
                            {active ? '投放中' : repOk ? '切換檔期' : <>需口碑 <span className="font-mono-nums">{camp.reputationReq}</span></>}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 1.8: EMPIRE STRATEGY (v2.0) === */}
          {activeTab === 'empire' && (
            <EmpirePanel
              state={state}
              onUpgradePower={onUpgradePower}
              onBuyGenerator={onBuyGenerator}
              onBuySafetyStation={onBuySafetyStation}
              onUpgradeSecurity={onUpgradeSecurity}
              onTakeLoan={onTakeLoan}
              onRepayLoanEarly={onRepayLoanEarly}
              onSelectSeasonalTheme={onSelectSeasonalTheme}
              onResearchMerch={onResearchMerch}
              onSelectScareScript={onSelectScareScript}
              onResearchTech={onResearchTech}
              onUpgradeSignboard={onUpgradeSignboard}
              onBuyCurbsideService={onBuyCurbsideService}
              onBuyMembership={onBuyMembership}
              onSelectInsurance={onSelectInsurance}
              onLaunchFestival={onLaunchFestival}
              onOpenFranchise={onOpenFranchise}
              onUnlockAll={onUnlockAll}
            />
          )}

          {activeTab === 'empire' && (
            <V16ExpansionPanel
              state={state}
              onPurchaseVip={onPurchaseVip}
              onPlaceAd={onPlaceAd}
              onToggleForumAd={onToggleForumAd}
              onUnlockBranch={onUnlockBranch}
              onAssignBranchStaff={onAssignBranchStaff}
              onRemoveBranchStaff={onRemoveBranchStaff}
            />
          )}

          {/* === TAB 1.9: V3 COMMERCIAL HUB === */}
          {activeTab === 'v3hub' && (
            <V3HubPanel
              state={state}
              onSetDynamicPricing={onSetDynamicPricing}
              onSetWaiverMode={onSetWaiverMode}
              onSetScent={onSetScent}
              onToggleStaffBonus={onToggleStaffBonus}
              onToggleContrast={onToggleContrast}
              onBuyOneTime={onBuyV3OneTime}
              onUpgradeTier={onUpgradeV3Tier}
              onDeposit={onDepositTreasury}
              onWithdraw={onWithdrawTreasury}
              onClaimGrant={onClaimGrant}
              onEnterAward={onEnterAward}
              onTrainAllStaff={onTrainAllStaff}
            />
          )}

          {/* === TAB 1.95: V4 FLAGSHIP HQ === */}
          {activeTab === 'v4flagship' && (
            <V4FlagshipPanel
              state={state}
              onUpgradeFacility={onUpgradeV4Facility}
              onIssueBond={onIssueBond}
              onLaunchAnnualPass={onLaunchAnnualPass}
              onAutoInvest={onAutoInvestV4}
            />
          )}

          {/* === TAB 1.98: V5 MASTER COLLECTION === */}
          {activeTab === 'v5master' && (
            <V5MasterPanel
              state={state}
              onBuyUpgrade={onBuyV5Upgrade}
              onTogglePolicy={onToggleV5Policy}
              onAutoInvestBatch={onAutoInvestV5Batch}
              onEnableRecommendedPolicies={onEnableRecommendedPolicies}
            />
          )}

          {/* === TAB 1.99: V8 120-UPGRADE APEX CENTER === */}
          {activeTab === 'v8apex' && (
            <V8ApexPanel
              state={state}
              onBuyUpgrade={onBuyV8Upgrade}
              onBuyBatch={onBuyV8Batch}
              onBuyCategoryAll={onBuyV8CategoryAll}
            />
          )}

          {/* === TAB 1.995: V9 PRESTIGE HALL & GLOBAL LEADERBOARD === */}
          {activeTab === 'v9prestige' && (
            <V9PrestigePanel
              state={state}
              onAscend={onAscend}
              onBuyTalent={onBuyV9Talent}
              onClaimRivalBounty={onClaimRivalBounty}
            />
          )}

          {/* === TAB 1.998: V11 CUSTOM SCENARIO STUDIO === */}
          {activeTab === 'v11studio' && (
            <V11StudioPanel
              state={state}
              onSaveScenario={onSaveScenario}
              onSelectScenario={onSelectScenario}
              onDeleteScenario={onDeleteScenario}
              onRunFleetTuneUp={onRunFleetTuneUp}
            />
          )}

          {/* === TAB 1.999: V15 200-ITEM GRAND EXPANSION === */}
          {activeTab === 'v15grand' && (
            <V15GrandPanel
              state={state}
              onBuyItem={onBuyV15Item}
              onBuyBatch={onBuyV15Batch}
              onBuyCategoryAll={onBuyV15CategoryAll}
            />
          )}

          {/* === TAB 2: OPERATIONS, PRICING, MILESTONES & EXPANSION === */}
          {activeTab === 'operations' && (
            <div className="space-y-6">
              {/* v13.0 Cinema-Style 3-Wing Hub & Upgradeable Staff Escort Guide */}
              {(() => {
                const curTier = getUsherEscortTier(state.usherEscortLevel);
                const nextTier = curTier.level < 3 ? USHER_ESCORT_TIERS[curTier.level + 1] : null;
                const canAfford = nextTier ? state.cash >= nextTier.cost : false;
                const curVip = getMultiplexVipTier(state.multiplexVipPassLevel);
                const nextVip = curVip.level < 3 ? MULTIPLEX_VIP_TIERS[curVip.level + 1] : null;
                const canAffordVip = nextVip ? state.cash >= nextVip.cost : false;
                const diag = computeMultiplexDiagnostics(state);
                return (
                  <div className="p-4 rounded-md border border-[#f59e0b]/40 bg-[#121714] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#eef5f2]">
                          電影院式三翼通道與大廳領路帶位員（{curTier.name}）
                        </h3>
                        <p className="text-[11px] text-[#9eb5ac] mt-0.5">{curTier.summary}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={onOptimizeMultiplexFlow}
                          className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold bg-[#132b24] hover:bg-[#1c3e34] text-[#34d399] border border-[#34d399]/60 whitespace-nowrap"
                          title="一鍵救援迷航客、切換至瓶頸通道翼並啟動領路衝刺 (快捷鍵 V)"
                        >
                          智慧分流優化 (V · 效率 <span className="font-mono-nums">{diag.efficiencyPct}%</span>)
                        </button>
                        <button
                          type="button"
                          onClick={onSupremeSweep}
                          className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold bg-[#1b3a30] hover:bg-[#244e41] text-[#6ee7b7] border border-[#34d399]/60 whitespace-nowrap"
                          title="一鍵領取排行榜獎金、啟用正向政策、救援迷航並全館總體檢"
                        >
                          集團總管一鍵執行
                        </button>
                        <button
                          type="button"
                          aria-pressed={state.autoInvestAllEnabled}
                          onClick={onToggleAutoInvestAll}
                          className={`hud-btn-press px-3 py-1.5 rounded text-xs font-semibold border whitespace-nowrap ${
                            state.autoInvestAllEnabled
                              ? 'bg-[#2a2210] text-[#fcd34d] border-[#f59e0b]/70'
                              : 'bg-[#14201c] text-[#9cb4ab] border-[#263c34]'
                          }`}
                        >
                          {state.autoInvestAllEnabled ? '自動投資中' : '自動投資關'}
                        </button>
                      {nextTier ? (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={onUpgradeUsherEscort}
                          className={`hud-btn-press px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                            canAfford
                              ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e0c]'
                              : 'bg-[#17221e] text-[#5e746c] border border-[#22342e] cursor-not-allowed'
                          }`}
                        >
                          升級 {nextTier.name}（<span className="font-mono-nums">${nextTier.cost.toLocaleString()}</span>）
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#183329] text-[#6ee7b7]">
                          已達最高等級 Lv.3
                        </span>
                      )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[#8da69c] mr-1">領路駐守優先區：</span>
                      <div
                        role="radiogroup"
                        aria-label="領路駐守優先區"
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        {(
                          [
                            ['all', '全三翼巡迴'],
                            ['wing_a', 'A 翼駐守 (+4%收益)'],
                            ['wing_b', 'B 翼駐守 (+4%收益)'],
                            ['wing_c', 'C 翼駐守 (+4%收益)'],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={(state.wingFocus ?? 'all') === id}
                            onClick={() => onSetWingFocus(id)}
                            className={`hud-btn-press px-2 py-0.5 rounded border transition-colors ${
                              (state.wingFocus ?? 'all') === id
                                ? 'bg-[#223d34] text-[#eef5f2] border-[#34d399]'
                                : 'bg-[#111917] text-[#8da69c] border-[#20322b] hover:text-[#eef5f2]'
                            }`}
                          >
                          {label}
                        </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded bg-[#0e1513] border border-[#20322b] px-3 py-2">
                        <div className="text-[10px] text-[#8ba59b]">走廊通行速度</div>
                        <div className={`font-mono-nums font-semibold ${curTier.level === 0 ? 'text-[#f87171]' : 'text-[#34d399]'}`}>
                          {curTier.corridorSpeedMult.toFixed(2)}x
                        </div>
                      </div>
                      <div className="rounded bg-[#0e1513] border border-[#20322b] px-3 py-2">
                        <div className="text-[10px] text-[#8ba59b]">岔口走錯路機率</div>
                        <div className={`font-mono-nums font-semibold ${curTier.wrongTurnChance > 0 ? 'text-[#fbbf24]' : 'text-[#34d399]'}`}>
                          {Math.round(curTier.wrongTurnChance * 100)}%
                        </div>
                      </div>
                      <div className="rounded bg-[#0e1513] border border-[#20322b] px-3 py-2">
                        <div className="text-[10px] text-[#8ba59b]">累計走錯路次數</div>
                        <div className="font-mono-nums font-semibold text-[#eef5f2]">
                          {state.wrongTurnCount ?? 0} 次
                        </div>
                      </div>
                    </div>

                    {/* v20.0 Cross-Wing Multiplex VIP Pass */}
                    <div className="rounded bg-[#0c1412] border border-[#2a453b] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-[#eef5f2]">
                          多翼 VIP 聯票：{curVip.name}（累計轉換 {state.vipPassConversions ?? 0} 次）
                        </div>
                        <div className="text-[11px] text-[#8da69c] mt-0.5">{curVip.summary}</div>
                      </div>
                      {nextVip ? (
                        <button
                          type="button"
                          disabled={!canAffordVip}
                          onClick={onUpgradeMultiplexVipPass}
                          className={`hud-btn-press px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                            canAffordVip
                              ? 'bg-[#34d399] hover:bg-[#6ee7b7] text-[#07120e]'
                              : 'bg-[#17221e] text-[#5e746c] border border-[#22342e] cursor-not-allowed'
                          }`}
                        >
                          升級 {nextVip.name}（<span className="font-mono-nums">${nextVip.cost.toLocaleString()}</span>）
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#183329] text-[#6ee7b7]">
                          聯票已達滿級 Lv.3
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                      {MULTIPLEX_WINGS.map((w) => {
                        const syn = computeWingSynergies(state);
                        const mastered = syn.masteredWings.includes(w.id);
                        return (
                          <div
                            key={w.id}
                            className={`rounded border px-2.5 py-2 ${
                              mastered
                                ? 'bg-[#10221c] border-[#34d399]/60'
                                : 'bg-[#0d1412] border-[#1d2c27]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-semibold" style={{ color: w.accentHex }}>
                                {w.code} · {w.name}
                              </span>
                              {mastered && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#18382c] text-[#6ee7b7] font-semibold">
                                  聯票 +10%
                                </span>
                              )}
                            </div>
                            <div className="text-[#8da69c] mt-0.5">
                              {w.venues.map((v) => VENUE_META[v]?.shortName ?? v).join(' / ')}
                            </div>
                            {(() => {
                              const live = computeWingLiveStats(state)[w.id] ?? {
                                guestCount: 0,
                                staffCount: 0,
                                lostCount: 0,
                                mastered: false,
                              };
                              return (
                                <div className="text-[10px] font-mono-nums text-[#7fb5a2] mt-1">
                                  客流 {live.guestCount} 人 · 執勤 {live.staffCount} 人
                                  {live.lostCount > 0 ? ` · 迷航 ${live.lostCount}` : ''}
                                </div>
                              );
                            })()}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
              {/* Ticket Pricing & Revenue Stream Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 rounded border border-[#22342e] bg-[#111917] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#eef5f2]">門票定價（運行中可隨時調整）</h3>
                    <span className="text-lg font-bold font-mono-nums text-[#f59e0b]" data-testid="ticket-price-value">
                      ${state.ticketPrice} / 人
                    </span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={480}
                    step={10}
                    value={state.ticketPrice}
                    aria-label="調整門票單價"
                    onChange={(e) => onChangeTicketPrice(Number(e.target.value))}
                    className="w-full accent-[#34d399]"
                  />
                  <div className="flex items-center justify-between text-xs text-[#8ea59c]">
                    <span>建議定價：<span className="font-mono-nums">${metrics.recommendedTicketPrice}</span></span>
                    <span
                      className={
                        state.ticketPrice > metrics.recommendedTicketPrice * 1.25
                          ? 'text-[#f87171]'
                          : state.ticketPrice < metrics.recommendedTicketPrice * 0.85
                            ? 'text-[#6ee7b7]'
                            : 'text-[#8ba59b]'
                      }
                    >
                      {state.ticketPrice > metrics.recommendedTicketPrice * 1.25
                        ? '偏貴（可能拉低滿意度）'
                        : state.ticketPrice < metrics.recommendedTicketPrice * 0.85
                          ? '親民定價（有利好評）'
                          : '定價合理'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#1c2b26] grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-[#789188]">單團人數</div>
                      <div className="font-mono-nums text-[#e1ece7] mt-0.5">
                        {metrics.minGroupSize}–{metrics.maxGroupSize} 人
                      </div>
                    </div>
                    <div>
                      <div className="text-[#789188]">場次保養費</div>
                      <div className="font-mono-nums text-[#e1ece7] mt-0.5">
                        ${metrics.maintenancePerSession}/場
                      </div>
                    </div>
                    <div>
                      <div className="text-[#789188]">薄霧等級</div>
                      <div className="font-mono-nums text-[#e1ece7] mt-0.5">
                        Lv.{metrics.fogLevel}
                      </div>
                    </div>
                  </div>
                  {(state.unlockedVenues ?? ['hospital']).length > 1 && (
                    <div className="pt-2.5 border-t border-[#1c2b26] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#dce7e2]">多館聯票套票（+12% 擴充館收益）</span>
                        <button
                          type="button"
                          aria-pressed={state.comboPassEnabled}
                          onClick={onToggleComboPass}
                          className={`hud-btn-press px-2.5 py-0.5 rounded text-[11px] font-semibold border ${
                            state.comboPassEnabled
                              ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/60'
                              : 'bg-[#141f1c] text-[#8da59c] border-[#243731] hover:text-[#eef5f2]'
                          }`}
                        >
                          {state.comboPassEnabled ? '已啟用' : '未啟用'}
                        </button>
                      </div>
                      {(state.unlockedVenues ?? ['hospital'])
                        .filter((v) => v !== 'hospital')
                        .map((v) => {
                          const vp = state.venueTicketPrices?.[v] ?? 240;
                          return (
                            <div key={v} className="flex items-center gap-2 text-[11px]">
                              <span className="w-20 text-[#9db4ab] shrink-0">{VENUE_META[v]?.shortName ?? v}</span>
                              <input
                                type="range"
                                min={100}
                                max={600}
                                step={10}
                                value={vp}
                                aria-label={`${VENUE_META[v]?.shortName ?? v} 票價`}
                                onChange={(e) => onChangeVenueTicketPrice(v, Number(e.target.value))}
                                className="flex-1 accent-[#34d399]"
                              />
                              <span className="w-12 text-right font-mono-nums text-[#f59e0b]">${vp}</span>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Auto-Balance & Revenue Cycle Breakdown */}
                <div className="p-4 rounded border border-[#22342e] bg-[#111917] space-y-3">
                  <h3 className="text-sm font-semibold text-[#eef5f2]">館內體驗自動平衡與金錢循環</h3>
                  <p className="text-xs leading-relaxed text-[#a8beb5]">{metrics.balanceNote}</p>
                  <div className="grid grid-cols-3 gap-3 pt-1">
                    <div className="p-2.5 rounded bg-[#0c1311] border border-[#1d2d28]">
                      <div className="text-[11px] text-[#7c948b]">氛圍指標</div>
                      <div className="text-base font-semibold font-mono-nums text-[#6ee7b7]">
                        {metrics.atmosphere}
                      </div>
                    </div>
                    <div className="p-2.5 rounded bg-[#0c1311] border border-[#1d2d28]">
                      <div className="text-[11px] text-[#7c948b]">驚嚇強度</div>
                      <div className="text-base font-semibold font-mono-nums text-[#f87171]">
                        {metrics.scare}
                      </div>
                    </div>
                    <div className="p-2.5 rounded bg-[#0c1311] border border-[#1d2d28]">
                      <div className="text-[11px] text-[#7c948b]">解謎引導</div>
                      <div className="text-base font-semibold font-mono-nums text-[#fbbf24]">
                        {metrics.guidance}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-[#9cb4ab] pt-1">
                    收益來源：門票收入（已啟用）· 周邊販售（{metrics.souvenirUnlocked ? '已啟用' : '中期解鎖'}）· 團體包場（{metrics.charterUnlocked ? '已啟用' : '後期解鎖'}）
                  </div>
                </div>
              </div>

              {/* v1.2 Brand Star Rating, Challenge Contracts & Achievement Trophies */}
              {(() => {
                const rating = computeBrandStarRating(state);
                const activeCon = state.activeContract;
                const activeConDef = activeCon
                  ? CHALLENGE_CONTRACTS.find((c) => c.id === activeCon.contractId)
                  : null;
                return (
                  <div className="space-y-4">
                    <div className="p-4 rounded border border-[#2a4a3f] bg-[#0f1d18] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-[11px] text-[#7ea698]">品牌星級評等</div>
                        <div className="text-sm font-semibold text-[#eef5f2] mt-0.5">
                          {rating.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div
                          role="img"
                          aria-label={`${rating.stars} 星級品牌`}
                          className="inline-flex items-center gap-1"
                        >
                          {[1, 2, 3, 4, 5].map((i) => (
                            <svg
                              key={i}
                              aria-hidden="true"
                              className={`w-4 h-4 ${i <= rating.stars ? 'text-[#f59e0b]' : 'text-[#233630]'}`}
                              viewBox="0 0 24 24"
                              fill={i <= rating.stars ? 'currentColor' : 'none'}
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                          ))}
                        </div>
                        <span className="text-xs font-mono-nums text-[#6ee7b7]">
                          {rating.score} / 100
                        </span>
                        <button
                          type="button"
                          aria-pressed={state.nightmareMode}
                          onClick={onToggleNightmareMode}
                          title="開啟後門票收益 +35%，但設備耐久耗損加倍，考驗技師與中控節奏"
                          className={`hud-btn-press px-3 py-1 rounded text-xs font-semibold border transition-colors ${
                            state.nightmareMode
                              ? 'bg-[#381818] text-[#fca5a5] border-[#ef4444]/70'
                              : 'bg-[#14201c] text-[#9eb5ac] border-[#263b34] hover:text-[#eef5f2]'
                          }`}
                        >
                          {state.nightmareMode ? '午夜極限模式：開啟' : '午夜極限模式：關閉'}
                        </button>
                      </div>
                    </div>

                    {/* Challenge Contracts */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-[#eef5f2]">跨場次挑戰合約</h3>
                        {activeConDef && (
                          <button
                            type="button"
                            onClick={onAbandonContract}
                            className="hud-btn-press text-[11px] text-[#fca5a5] hover:underline"
                          >
                            放棄目前合約
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {CHALLENGE_CONTRACTS.map((con) => {
                          const isCurrent = activeCon?.contractId === con.id;
                          const isCompleted = (state.completedContracts ?? []).includes(con.id);
                          return (
                            <div
                              key={con.id}
                              className={`p-3.5 rounded border space-y-2 ${
                                isCurrent
                                  ? 'border-[#f59e0b]/70 bg-[#1c180f]'
                                  : isCompleted
                                    ? 'border-[#255243] bg-[#0f1f19]'
                                    : 'border-[#20302b] bg-[#101816]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#eef5f2] truncate min-w-0">{con.title}</span>
                                <span className="text-[11px] font-mono-nums text-[#f59e0b]">
                                  +${con.rewardCash} · 口碑 +{con.rewardReputation}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#9eb5ac] leading-relaxed">{con.description}</p>
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-[11px] font-mono-nums text-[#7cb8a2]">
                                  {isCurrent
                                    ? `進度：${activeCon.progress} / ${con.targetCount}`
                                    : isCompleted
                                      ? '已完成（可重複承接）'
                                      : `目標：${con.targetCount} 次`}
                                </span>
                                <button
                                  type="button"
                                  disabled={Boolean(activeCon)}
                                  onClick={() => onAcceptContract(con.id)}
                                  className={`hud-btn-press px-3 py-1 rounded text-[11px] font-semibold transition-colors ${
                                    isCurrent
                                      ? 'bg-[#f59e0b] text-[#090d0c]'
                                      : !activeCon
                                        ? 'bg-[#1f3a31] hover:bg-[#2a4e42] text-[#6ee7b7]'
                                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                                  }`}
                                >
                                  {isCurrent ? '進行中' : '承接合約'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Achievement Trophies */}
                    <div className="space-y-2.5">
                      <h3 className="text-sm font-semibold text-[#eef5f2]">
                        成就獎盃（{(state.unlockedAchievements ?? []).length} / {ACHIEVEMENTS.length}）
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {ACHIEVEMENTS.map((ach) => {
                          const unlocked = (state.unlockedAchievements ?? []).includes(ach.id);
                          return (
                            <div
                              key={ach.id}
                              className={`p-3 rounded border space-y-1 ${
                                unlocked
                                  ? 'border-[#b47c24]/70 bg-[#1a160d]'
                                  : 'border-[#1e2d28] bg-[#0f1614] opacity-75'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <svg
                                  className={`w-3.5 h-3.5 shrink-0 ${unlocked ? 'text-[#f59e0b]' : 'text-[#4c625a]'}`}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                                  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                                  <path d="M4 22h16" />
                                  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                                  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                                  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                                </svg>
                                <span className="text-xs font-semibold text-[#eef5f2] truncate">{ach.title}</span>
                              </div>
                              <p className="text-[10px] leading-relaxed text-[#8fa79e]">{ach.description}</p>
                              <div className="text-[10px] font-mono-nums text-[#f59e0b]">
                                {unlocked ? '已解鎖' : `獎勵 $${ach.rewardCash}`}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Mainline Milestones */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#eef5f2]">主線里程碑進度</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {MILESTONES.map((ms) => {
                    const done = (state.completedMilestones ?? []).includes(ms.id);
                    return (
                      <div
                        key={ms.id}
                        className={`p-3.5 rounded border ${
                          done ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#e6f0ec]">{ms.title}</span>
                          <span
                            className={`text-[11px] font-mono-nums ${
                              done ? 'text-[#34d399]' : 'text-[#f59e0b]'
                            }`}
                          >
                            {done ? '已達成' : `獎勵 $${ms.rewardCash}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8fa79e] mt-1 leading-relaxed">
                          {ms.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dual-Threshold Venue Expansion Blueprint */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold text-[#eef5f2]">空間折疊主題門與後續擴充藍圖（現金＋口碑雙門檻）</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onStopAllVenues}
                      className="hud-btn-press px-2.5 py-1 rounded text-[11px] font-medium bg-[#182420] hover:bg-[#22332d] text-[#d5e3dd] border border-[#2b4039]"
                    >
                      全館空檔停工
                    </button>
                    <button
                      type="button"
                      onClick={onResumeAllVenues}
                      className="hud-btn-press px-2.5 py-1 rounded text-[11px] font-semibold bg-[#1f3a31] hover:bg-[#2a4e42] text-[#6ee7b7] border border-[#34d399]/50"
                    >
                      全館恢復接客
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {EXPANSION_BLUEPRINTS.map((v) => {
                    const unlocked = (state.unlockedVenues ?? ['hospital']).includes(v.themeId);
                    const cashOk = state.cash >= v.requiredCash;
                    const repOk = state.reputation >= v.requiredReputation;
                    const unlockCheck = canUnlockExpansionVenue(state, v.themeId);
                    return (
                      <div
                        key={v.id}
                        className={`p-4 rounded border space-y-2 ${
                          unlocked
                            ? 'border-[#255243] bg-[#0f1f19]'
                            : 'border-[#20302b] bg-[#101816]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#eef5f2] truncate min-w-0">{v.name}</span>
                          <span
                            className={`text-[11px] font-mono-nums ${
                              unlocked ? 'text-[#34d399]' : 'text-[#8ab4a5]'
                            }`}
                          >
                            {unlocked ? (v.themeId === 'hospital' ? '營運中' : '已解封啟用') : v.statusLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#7db8a2]">
                          {v.orientation} · {v.paletteDesc}
                        </div>
                        <p className="text-xs text-[#95ada4] leading-relaxed">{v.summary}</p>
                        {v.requiredCash > 0 && (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-nums pt-1 text-[#8ca39b]">
                            <div>
                              門檻：
                              <span className={cashOk ? 'text-[#34d399]' : 'text-[#f59e0b]'}>
                                現金 ${v.requiredCash.toLocaleString()}
                              </span>
                              <span className="mx-1.5">/</span>
                              <span className={repOk ? 'text-[#34d399]' : 'text-[#f59e0b]'}>
                                口碑 {v.requiredReputation}
                              </span>
                            </div>
                            <span className="text-[#6ee7b7]">
                              品牌收益 +${v.passiveRevenueBonus}/場
                            </span>
                          </div>
                        )}
                        <div className="pt-2 border-t border-[#1c2b26] flex flex-wrap items-center justify-between gap-2">
                          {unlocked ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onSwitchVenue(v.themeId)}
                                className={`hud-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                                  (state.activeVenue ?? 'hospital') === v.themeId
                                    ? 'bg-[#1f3a31] text-[#6ee7b7] border-[#34d399]/60'
                                    : 'bg-[#15221e] hover:bg-[#1e322c] text-[#cde2da] border-[#2a3f38]'
                                }`}
                              >
                                <IconOverview className="w-3.5 h-3.5" />
                                <span>
                                  {(state.activeVenue ?? 'hospital') === v.themeId
                                    ? '目前顯示場域'
                                    : '切換至此密室'}
                                </span>
                              </button>
                              <span className="inline-flex items-center gap-1 text-xs text-[#34d399] font-medium">
                                <IconCheck className="w-3.5 h-3.5" />
                                <span>背景持續營運中</span>
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="inline-flex items-center gap-1.5 text-xs text-[#7e968d]">
                                <IconLock className="w-3.5 h-3.5" />
                                <span>門後空間折疊隱藏中，解封後開啟連接</span>
                              </span>
                              <button
                                type="button"
                                disabled={!unlockCheck.allowed}
                                onClick={() => onUnlockVenue(v.themeId)}
                                title={unlockCheck.reason ?? '解封總大廳折疊門並啟用分館'}
                                className={`hud-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                                  unlockCheck.allowed
                                    ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                                    : 'bg-[#17211e] text-[#6d857c] border border-[#22322d] cursor-not-allowed'
                                }`}
                              >
                                {!unlockCheck.allowed && <IconLock className="w-3.5 h-3.5" />}
                                <span>解封啟用（<span className="font-mono-nums">${v.requiredCash.toLocaleString()}</span>）</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 3: SESSION REPORTS HISTORY === */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <AnalyticsPanel
                reports={state.reports ?? []}
                reviews={state.socialReviews ?? []}
                totalEarned={state.totalEarned}
                totalGuestsServed={state.totalGuestsServed}
                state={state}
              />
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#eef5f2]">歷史場次結算單</h3>
                <div className="space-y-4">
                  {(state.reports ?? []).length === 0 ? (
                    <div className="flex flex-col items-center gap-2 p-8 text-center rounded border border-[#1f2f29] bg-[#101816]">
                      <IconChart className="w-6 h-6 text-[#5e746c]" />
                      <p className="text-xs text-[#8ba59b]">
                        目前尚無場次結算紀錄。請觀察當前遊客完成廢棄醫院行程後查看詳細結算單。
                      </p>
                    </div>
                  ) : (
                (state.reports ?? []).map((rep) => (
                  <div
                    key={rep.sessionNumber}
                    className="p-4 rounded border border-[#22342e] bg-[#111917] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1d2c27] pb-2.5">
                      <div className="flex items-center gap-2.5 text-sm font-semibold text-[#eef5f2]">
                        <span className="font-mono-nums">第 {rep.sessionNumber} 場次</span>
                        <span className="text-xs font-normal text-[#87a097]">
                          {rep.timestamp} · {rep.groupSize} 人入場 · 停留 {rep.durationSeconds} 秒
                        </span>
                        {rep.wasForcedStop && (
                          <span className="text-xs text-[#f87171]">（中途強制停工）</span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs font-mono-nums">
                        <span className="text-[#6ee7b7]">滿意度 {rep.satisfaction}/100</span>
                        <span className={rep.netProfit >= 0 ? 'text-[#f59e0b]' : 'text-[#f87171]'}>
                          淨利 {rep.netProfit >= 0 ? `+$${rep.netProfit}` : `-$${Math.abs(rep.netProfit)}`}
                        </span>
                        <span className={rep.reputationDelta >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'}>
                          口碑 {rep.reputationDelta >= 0 ? `+${rep.reputationDelta}` : rep.reputationDelta}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-[#7e968d]">卡關與瓶頸點：</span>
                        <span className="text-[#dce7e2]">{rep.bottleneckRoom}</span>
                      </div>
                      <div>
                        <span className="text-[#7e968d]">最受歡迎項目：</span>
                        <span className="text-[#6ee7b7]">{rep.favoriteFeature}</span>
                      </div>
                      <div>
                        <span className="text-[#7e968d]">待改善項目：</span>
                        <span className="text-[#fbbf24]">{rep.weakestFeature}</span>
                      </div>
                    </div>

                    <div className="text-xs text-[#a9bfb7] bg-[#0c1311] p-3 rounded border border-[#1c2b26]">
                      <span className="font-semibold text-[#eef5f2]">系統升級建議：</span>
                      {rep.upgradeSuggestion}
                    </div>
                  </div>
                ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 4: 4-SLOT SAVE MANAGER === */}
          {activeTab === 'saves' && (
            <div className="space-y-4">
              {/* v1.3 Cross-Device JSON Backup & Restore */}
              <div className="p-4 rounded border border-[#243b34] bg-[#101a17] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#eef5f2]">跨裝置存檔備份與還原（JSON）</div>
                  <p className="text-[11px] text-[#8ba49b] mt-0.5">
                    適用於 iPad PWA 與桌機之間轉移進度，支援自動遷移所有歷史版本存檔。
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onExportSaveJson();
                      setSaveFeedback('已下載最新 JSON 存檔備份。');
                    }}
                    className="hud-btn-press px-3 py-1.5 rounded text-xs font-medium bg-[#1a2f28] hover:bg-[#234036] text-[#6ee7b7] border border-[#2d5246] transition-colors whitespace-nowrap"
                  >
                    匯出備份檔
                  </button>
                  <label className="px-3 py-1.5 rounded text-xs font-medium bg-[#221d12] hover:bg-[#312918] text-[#fcd34d] border border-[#6e5524] transition-colors cursor-pointer whitespace-nowrap">
                    匯入還原
                    <input
                      type="file"
                      accept="application/json,.json"
                      aria-label="匯入存檔 JSON 檔案"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result !== 'string') {
                            setSaveFeedback('讀取存檔檔案失敗：檔案格式不符。');
                            clearFeedbackLater();
                            return;
                          }
                          const res = onImportSaveJson(reader.result);
                          setSaveFeedback(res.ok ? '已成功匯入並還原進度！' : (res.error ?? '匯入失敗'));
                          clearFeedbackLater();
                        };
                        reader.onerror = () => {
                          setSaveFeedback('讀取存檔檔案失敗，請確認檔案未損毀後重試。');
                          clearFeedbackLater();
                        };
                        reader.readAsText(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
              <p className="text-xs text-[#9cb4ab]">
                欄位 1 為系統自動存檔位（每場結算與安裝升級後自動覆寫）；欄位 2 至 4 供玩家隨時手動存檔與讀取。
              </p>

              {saveFeedback && (
                <div
                  className={`p-3 rounded border text-xs ${
                    /失敗|錯誤|不符|損毀/.test(saveFeedback)
                      ? 'border-[#ef4444]/40 bg-[#2a1515] text-[#f87171]'
                      : 'border-[#255243] bg-[#0f211b] text-[#6ee7b7]'
                  }`}
                >
                  {saveFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {saveSlots.map((slot) => (
                  <div
                    key={slot.slotId}
                    className="p-4 rounded border border-[#22342e] bg-[#111917] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-[#eef5f2]">{slot.label}</h3>
                        <span className="text-[11px] font-mono-nums text-[#839b92]">
                          {slot.savedAt ? slot.savedAt : '空白欄位'}
                        </span>
                      </div>
                      {slot.savedAt ? (
                        <div className="text-xs font-mono-nums text-[#a7bdb4] pt-1">
                          現金 ${Math.round(slot.cash).toLocaleString()} · 口碑 {Math.round(slot.reputation)} · 第 {slot.sessionCount} 場 · 已裝 {slot.upgradeCount} 項升級
                        </div>
                      ) : (
                        <div className="text-xs text-[#6b8279] pt-1">尚未儲存任何經營進度</div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#1c2b26]">
                      {!slot.isAuto && (
                        <button
                          type="button"
                          onClick={() => {
                            onSaveSlot(slot.slotId as 2 | 3 | 4);
                            setSaveFeedback(`已儲存至${slot.label}`);
                            clearFeedbackLater();
                          }}
                          className="hud-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
                        >
                          <IconSave className="w-3.5 h-3.5" />
                          <span>儲存至此欄</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!slot.savedAt}
                        onClick={() => {
                          onLoadSlot(slot.slotId);
                          setSaveFeedback(`已讀取${slot.label}`);
                          clearFeedbackLater();
                        }}
                        className={`hud-btn-press px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                          slot.savedAt
                            ? 'bg-[#1a2924] hover:bg-[#233730] text-[#e1ece7] border border-[#2e453d]'
                            : 'bg-[#141c1a] text-[#556a62] border border-[#1d2925]'
                        }`}
                      >
                        讀取進度
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
