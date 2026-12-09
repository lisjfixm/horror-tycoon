import React, { useState } from 'react';
import type { GameState } from '../game/types';
import {
  computeExecutiveGrade,
  createInitialV4State,
  getV4FacilityCost,
  getV4FacilityLevel,
  V4_FACILITIES,
  V4_LEGEND_BADGES,
  type V4DomainId,
} from '../game/v4Systems';

interface V4FlagshipPanelProps {
  state: GameState;
  onUpgradeFacility: (facilityId: string) => void;
  onIssueBond: () => void;
  onLaunchAnnualPass: () => void;
  onAutoInvest: () => void;
}

type SubTab = V4DomainId | 'badges';

const SUB_TABS: { id: SubTab; label: string }[] = [
  { id: 'arch', label: '建築與折疊工程 (10)' },
  { id: 'rig', label: '機關黑科技 (10)' },
  { id: 'biz', label: '商業與 IP 授權 (10)' },
  { id: 'city', label: '團隊與街區聯動 (10)' },
  { id: 'badges', label: '傳奇徽章 (6)' },
];

export function V4FlagshipPanel({
  state,
  onUpgradeFacility,
  onIssueBond,
  onLaunchAnnualPass,
  onAutoInvest,
}: V4FlagshipPanelProps) {
  const [subTab, setSubTab] = useState<SubTab>('arch');
  const v4 = state.v4 ?? createInitialV4State();
  const exec = computeExecutiveGrade(state);
  const ownedCount = V4_FACILITIES.filter((f) => getV4FacilityLevel(state, f.id) > 0).length;

  return (
    <div className="space-y-5">
      {/* Executive Scorecard & Smart Auto-Invest Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded border border-[#2a4a3f] bg-[#0f1d18]">
          <div className="text-[11px] text-[#8ba59b]">企業營運綜合等級</div>
          <div className="text-xl font-bold font-mono-nums text-[#f59e0b] mt-0.5">
            {exec.grade} 級 <span className="text-xs font-normal text-[#8ba59b]">({exec.score}/100)</span>
          </div>
        </div>
        <div className="p-3 rounded border border-[#22342e] bg-[#101816]">
          <div className="text-[11px] text-[#8ba59b]">旗艦設施完成度</div>
          <div className="text-base font-bold font-mono-nums text-[#34d399] mt-0.5">
            {ownedCount} / {V4_FACILITIES.length} 項
          </div>
        </div>
        <div className="p-3 rounded border border-[#22342e] bg-[#101816]">
          <div className="text-[11px] text-[#8ba59b]">預估被動現金流</div>
          <div className="text-base font-bold font-mono-nums text-[#7dd3fc] mt-0.5">
            +${exec.passivePerSession.toLocaleString()}/場
          </div>
        </div>
        <div className="p-3 rounded border border-[#22342e] bg-[#101816] flex flex-col justify-between">
          <div className="text-[11px] text-[#8ba59b]">智慧自動採購</div>
          <button
            type="button"
            onClick={onAutoInvest}
            className="hud-btn-press mt-1 py-1 px-2 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]"
          >
            一鍵投資最划算設施
          </button>
        </div>
      </div>

      {/* Financial Instruments: Corporate Bond & Annual Pass */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3.5 rounded border border-[#4a3b1f] bg-[#17130c] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#eef5f2]">企業長期債券融資（+$6,000）</div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">
              口碑 75 以上可發行一次，無分期壓力（每場票息 $95）
            </div>
          </div>
          <button
            type="button"
            disabled={v4.bondIssued || state.reputation < 75}
            onClick={onIssueBond}
            className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#f59e0b] hover:bg-[#fbbf24] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e] whitespace-nowrap"
          >
            {v4.bondIssued ? '已發行' : '發行募資'}
          </button>
        </div>

        <div className="p-3.5 rounded border border-[#244238] bg-[#0f1c18] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#eef5f2]">
              年度限量驚魂通行證（已發行 <span className="font-mono-nums">{v4.annualPassCount}</span>/3 批）
            </div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">
              口碑 60 以上可預售年卡：立得 +$1,800 與常客會員 +15
            </div>
          </div>
          <button
            type="button"
            disabled={v4.annualPassCount >= 3 || state.reputation < 60}
            onClick={onLaunchAnnualPass}
            className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#34d399] hover:bg-[#4adeaa] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e] whitespace-nowrap"
          >
            {v4.annualPassCount >= 3 ? '已售罄' : '發行年卡'}
          </button>
        </div>
      </div>

      {/* Sub-Category Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#1d2c27] pb-3" role="tablist">
        {SUB_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={subTab === t.id}
            onClick={() => setSubTab(t.id)}
            className={`hud-btn-press px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
              subTab === t.id
                ? 'bg-[#1f3a31] text-[#6ee7b7] border border-[#34d399]/60'
                : 'bg-[#121c19] text-[#8ba59b] hover:text-[#eef5f2] border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Facility Cards Grid (10 per domain) */}
      {subTab !== 'badges' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {V4_FACILITIES.filter((f) => f.domain === subTab).map((f) => {
            const lv = getV4FacilityLevel(state, f.id);
            const maxed = lv >= f.maxLevel;
            const cost = getV4FacilityCost(f, lv);
            const canAfford = state.cash >= cost;
            return (
              <div
                key={f.id}
                className={`p-3.5 rounded border flex flex-col justify-between gap-2 ${
                  maxed
                    ? 'border-[#255243] bg-[#0f1f19]'
                    : lv > 0
                      ? 'border-[#2b4d40] bg-[#111c19]'
                      : 'border-[#20302b] bg-[#101816]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{f.name}</span>
                    <span className="text-[11px] font-mono-nums text-[#f59e0b] shrink-0">
                      {maxed
                        ? f.maxLevel === 1
                          ? '已啟用'
                          : `Lv.${lv} 滿級`
                        : f.maxLevel > 1
                          ? `Lv.${lv}/${f.maxLevel} · $${cost.toLocaleString()}`
                          : `$${cost.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6ee7b7] mt-0.5">{f.effectSummary}</div>
                  <p className="text-[10px] text-[#8ba59b] mt-1 leading-relaxed">{f.description}</p>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={maxed || !canAfford}
                    onClick={() => onUpgradeFacility(f.id)}
                    className={`hud-btn-press px-3 py-1 rounded text-[11px] font-semibold font-mono-nums transition-colors ${
                      maxed
                        ? 'bg-[#162b23] text-[#34d399]'
                        : canAfford
                          ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                          : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                    }`}
                  >
                    {maxed ? '已完工生效' : lv > 0 ? '進階升級' : '投資建置'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {V4_LEGEND_BADGES.map((b) => {
            const unlocked = (v4.legendBadges ?? []).includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-4 rounded border space-y-1.5 ${
                  unlocked
                    ? 'border-[#b47c24]/80 bg-[#1a160d]'
                    : 'border-[#1f2e29] bg-[#0f1614] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{b.title}</span>
                  <span className="text-[11px] font-mono-nums text-[#f59e0b]">
                    {unlocked ? '已加冕' : `+$${b.rewardCash.toLocaleString()}`}
                  </span>
                </div>
                <p className="text-[11px] text-[#8ba59b] leading-relaxed">{b.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
