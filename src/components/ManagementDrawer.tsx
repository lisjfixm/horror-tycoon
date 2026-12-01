import React, { useState } from 'react';
import {
  EXPANSION_BLUEPRINTS,
  MILESTONES,
  UPGRADE_CATALOG,
} from '../game/catalog';
import { canPurchaseUpgrade, canUnlockExpansionVenue } from '../game/simulation';
import type {
  GameState,
  SaveSlotMeta,
  UpgradeCategory,
  VenueMetrics,
  VenueThemeId,
} from '../game/types';
import type { DrawerTab } from './BottomDock';
import {
  IconAlert,
  IconCheck,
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
  onBuyUpgrade: (upgradeId: string) => void;
  onUnlockVenue: (themeId: VenueThemeId) => void;
  onSwitchVenue: (themeId: VenueThemeId) => void;
  onGracefulStop: () => void;
  onForcedStop: () => void;
  onResume: () => void;
  onChangeTicketPrice: (price: number) => void;
  onSaveSlot: (slotId: 2 | 3 | 4) => void;
  onLoadSlot: (slotId: 1 | 2 | 3 | 4) => void;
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
  onBuyUpgrade,
  onUnlockVenue,
  onSwitchVenue,
  onGracefulStop,
  onForcedStop,
  onResume,
  onChangeTicketPrice,
  onSaveSlot,
  onLoadSlot,
}: ManagementDrawerProps) {
  const [upgradeCat, setUpgradeCat] = useState<UpgradeCategory>('atmosphere');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  if (!activeTab) return null;

  const isHardwareLocked =
    state.venueStatus !== 'construction' &&
    (state.venueStatus !== 'intermission' || state.guests.some((g) => !g.exited));

  const titleMap: Record<Exclude<DrawerTab, null>, string> = {
    upgrades: '第一館：廢棄醫院 — 升級科技樹',
    operations: '經營調度、票價與主線里程碑',
    reports: '場次結算紀錄與體驗診斷',
    saves: '存檔管理（共四欄）',
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-auto"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-label={titleMap[activeTab]}
    >
      <div
        className="w-full max-w-4xl max-h-[82vh] flex flex-col rounded-md border border-[#2a3f38] shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#0c1311' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f302a]">
          <div>
            <h2 className="text-lg font-semibold text-[#eef5f2]">{titleMap[activeTab]}</h2>
            <p className="text-xs text-[#89a399] mt-0.5">
              現金資金 <span className="font-mono-nums text-[#f59e0b]">${Math.round(state.cash).toLocaleString()}</span>
              <span className="mx-2 text-[#3c544b]">·</span>
              口碑 <span className="font-mono-nums text-[#34d399]">{Math.round(state.reputation)}/100</span>
              <span className="mx-2 text-[#3c544b]">·</span>
              自動平衡判定：<span className="text-[#dce7e2]">{metrics.balanceStatus}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉面板"
            className="w-9 h-9 flex items-center justify-center rounded bg-[#14201c] hover:bg-[#1e2f2a] text-[#b4c8c0] border border-[#243831] transition-colors"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto console-scroll p-6 space-y-6">
          {/* === TAB 1: UPGRADES === */}
          {activeTab === 'upgrades' && (
            <>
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
                      onClick={onGracefulStop}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#212e29] hover:bg-[#2b3c36] text-[#e1ece7] border border-[#324a42] whitespace-nowrap"
                    >
                      <IconStop className="w-3.5 h-3.5" />
                      <span>預約空檔停工</span>
                    </button>
                    <button
                      type="button"
                      onClick={onForcedStop}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#341c1c] hover:bg-[#472424] text-[#fca5a5] border border-[#7f2d2d]/70 whitespace-nowrap"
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
                    onClick={onResume}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] whitespace-nowrap"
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
                    className={`px-3.5 py-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                      upgradeCat === cat.id
                        ? 'bg-[#1f3a31] text-[#6ee7b7] border border-[#34d399]/50'
                        : 'bg-[#121c19] text-[#9eb4ab] hover:text-[#eef5f2] border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Upgrade Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {UPGRADE_CATALOG.filter((u) => u.category === upgradeCat).map((up) => {
                  const owned = state.purchasedUpgrades.includes(up.id);
                  const check = canPurchaseUpgrade(state, up.id);
                  const isUndiscoveredSpecial =
                    up.isSpecial && !state.discoveredSpecials.includes(up.id);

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
                              className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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
              </div>
            </>
          )}

          {/* === TAB 2: OPERATIONS, PRICING, MILESTONES & EXPANSION === */}
          {activeTab === 'operations' && (
            <div className="space-y-7">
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
                    <span>建議定價：${metrics.recommendedTicketPrice}</span>
                    <span>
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

              {/* Mainline Milestones */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#eef5f2]">主線里程碑進度</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {MILESTONES.map((ms) => {
                    const done = state.completedMilestones.includes(ms.id);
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
                  <span className="text-xs text-[#839b92]">總大廳各主題門對應獨立折疊場域，達標後可逐步解封</span>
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
                          <span className="text-sm font-semibold text-[#eef5f2]">{v.name}</span>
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
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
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
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                                  unlockCheck.allowed
                                    ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                                    : 'bg-[#17211e] text-[#6d857c] border border-[#22322d] cursor-not-allowed'
                                }`}
                              >
                                {!unlockCheck.allowed && <IconLock className="w-3.5 h-3.5" />}
                                <span>解封啟用（${v.requiredCash.toLocaleString()}）</span>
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
            <div className="space-y-4">
              {state.reports.length === 0 ? (
                <div className="p-8 text-center rounded border border-[#1f2f29] bg-[#101816] text-sm text-[#8fa79e]">
                  目前尚無場次結算紀錄。請觀察當前遊客完成廢棄醫院行程後查看詳細結算單。
                </div>
              ) : (
                state.reports.map((rep) => (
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
          )}

          {/* === TAB 4: 4-SLOT SAVE MANAGER === */}
          {activeTab === 'saves' && (
            <div className="space-y-4">
              <p className="text-xs text-[#9cb4ab]">
                欄位 1 為系統自動存檔位（每場結算與安裝升級後自動覆寫）；欄位 2 至 4 供玩家隨時手動存檔與讀取。
              </p>

              {saveFeedback && (
                <div className="p-3 rounded border border-[#255243] bg-[#0f211b] text-xs text-[#6ee7b7]">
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
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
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
                        }}
                        className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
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
