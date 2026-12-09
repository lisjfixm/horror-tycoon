import React, { useState } from 'react';
import type { GameState } from '../game/types';
import {
  computePrestigeMultiplier,
  createInitialV5State,
  V5_POLICIES,
  V5_RELICS,
  V5_UPGRADES,
  type V5CategoryId,
} from '../game/v5Systems';

interface V5MasterPanelProps {
  state: GameState;
  onBuyUpgrade: (upgradeId: string) => void;
  onTogglePolicy: (policyId: string) => void;
  onAutoInvestBatch: () => void;
  onEnableRecommendedPolicies: () => void;
}

type MasterTab = V5CategoryId | 'policies' | 'relics';

const TABS: { id: MasterTab; label: string }[] = [
  { id: 'hosp', label: '醫院 (10)' },
  { id: 'morgue', label: '停屍間 (10)' },
  { id: 'manor', label: '古宅 (10)' },
  { id: 'lab', label: '實驗室 (10)' },
  { id: 'street', label: '門外街區 (10)' },
  { id: 'biz', label: '全球 IP (10)' },
  { id: 'hr', label: '團隊後勤 (10)' },
  { id: 'policies', label: '營運政策 (10)' },
  { id: 'relics', label: '隱藏文物 (10)' },
];

export function V5MasterPanel({
  state,
  onBuyUpgrade,
  onTogglePolicy,
  onAutoInvestBatch,
  onEnableRecommendedPolicies,
}: V5MasterPanelProps) {
  const [tab, setTab] = useState<MasterTab>('hosp');
  const v5 = state.v5 ?? createInitialV5State();
  const prestige = computePrestigeMultiplier(state);
  const ownedUpgrades = v5.ownedUpgrades ?? [];
  const activePolicies = v5.activePolicies ?? [];
  const unlockedRelics = v5.unlockedRelics ?? [];
  const ownedSet = new Set(ownedUpgrades);
  const policySet = new Set(activePolicies);
  const relicSet = new Set(unlockedRelics);

  const totalDone = ownedUpgrades.length + activePolicies.length + unlockedRelics.length;
  const totalCatalogCount = V5_UPGRADES.length + V5_POLICIES.length + V5_RELICS.length;
  const estCash =
    V5_UPGRADES.filter((u) => ownedSet.has(u.id)).reduce((s, u) => s + u.cashPerSession, 0) +
    V5_POLICIES.filter((p) => policySet.has(p.id)).reduce((s, p) => s + p.cashPerSession, 0) +
    unlockedRelics.length * 45;

  return (
    <div className="space-y-5">
      {/* Top KPI & Batch Action Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded border border-[#2a4a3f] bg-[#0f1d18]">
          <div className="text-[11px] text-[#8ba59b]">典藏總完成度</div>
          <div className="text-base font-bold font-mono-nums text-[#34d399] mt-0.5">
            {totalDone} / {totalCatalogCount} 項
          </div>
        </div>
        <div className="p-3 rounded border border-[#22342e] bg-[#101816]">
          <div className="text-[11px] text-[#8ba59b]">典藏被動加乘</div>
          <div className="text-base font-bold font-mono-nums text-[#f59e0b] mt-0.5">
            +${estCash.toLocaleString()}/場
          </div>
        </div>
        <div className="p-3 rounded border border-[#22342e] bg-[#101816]">
          <div className="text-[11px] text-[#8ba59b]">百年傳承聲望倍率</div>
          <div className="text-base font-bold font-mono-nums text-[#7dd3fc] mt-0.5">
            x{prestige.toFixed(2)}
          </div>
        </div>
        <div className="p-3 rounded border border-[#22342e] bg-[#101816] flex flex-col gap-1.5 justify-center">
          <button
            type="button"
            onClick={onAutoInvestBatch}
            className="hud-btn-press py-1 px-2 rounded text-[11px] font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]"
          >
            一鍵投資 5 項最划算
          </button>
          <button
            type="button"
            onClick={onEnableRecommendedPolicies}
            className="hud-btn-press py-1 px-2 rounded text-[11px] font-medium bg-[#1a2f28] hover:bg-[#244036] text-[#6ee7b7] border border-[#2a4a3f]"
          >
            一鍵啟用正向政策
          </button>
        </div>
      </div>

      {/* Category Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#1d2c27] pb-3" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`hud-btn-press px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#1f3a31] text-[#6ee7b7] border border-[#34d399]/60'
                : 'bg-[#121c19] text-[#8ba59b] hover:text-[#eef5f2] border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content Grid */}
      {tab === 'policies' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {V5_POLICIES.map((p) => {
            const active = policySet.has(p.id);
            return (
              <div
                key={p.id}
                className={`p-3.5 rounded border flex items-center justify-between gap-3 ${
                  active ? 'border-[#34d399]/60 bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{p.name}</div>
                  <div className="text-[11px] text-[#8ba59b] mt-0.5">{p.effectSummary}</div>
                </div>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTogglePolicy(p.id)}
                  className={`hud-btn-press px-3 py-1 rounded text-xs font-semibold whitespace-nowrap ${
                    active
                      ? 'bg-[#34d399] text-[#07110e]'
                      : 'bg-[#172420] hover:bg-[#22352f] text-[#dce7e2]'
                  }`}
                >
                  {active ? '實施中' : '啟用'}
                </button>
              </div>
            );
          })}
        </div>
      ) : tab === 'relics' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {V5_RELICS.map((r) => {
            const found = relicSet.has(r.id);
            return (
              <div
                key={r.id}
                className={`p-3.5 rounded border space-y-1 ${
                  found ? 'border-[#b47c24]/70 bg-[#1a160d]' : 'border-[#1d2b26] bg-[#0c1210] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#eef5f2] min-w-0 truncate">{r.name}</span>
                  <span className="font-mono-nums text-[11px] text-[#f59e0b]">
                    {found ? '已收藏 (+$45/場)' : '未尋獲'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8ba59b]">解鎖條件：{r.hint}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {V5_UPGRADES.filter((u) => u.category === tab).map((u) => {
            const owned = ownedSet.has(u.id);
            const canAfford = state.cash >= u.cost;
            return (
              <div
                key={u.id}
                className={`p-3.5 rounded border flex items-center justify-between gap-3 ${
                  owned ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{u.name}</div>
                  <div className="text-[11px] text-[#6ee7b7] mt-0.5">{u.effectSummary}</div>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onBuyUpgrade(u.id)}
                  className={`hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums whitespace-nowrap ${
                    owned
                      ? 'bg-[#162b23] text-[#34d399]'
                      : canAfford
                        ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                  }`}
                >
                  {owned ? '已安裝' : `$${u.cost}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
