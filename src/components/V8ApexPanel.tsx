import React, { useMemo, useState } from 'react';
import { IconLock } from './Icons';
import type { GameState } from '../game/types';
import {
  V8_CATEGORIES,
  V8_UPGRADES,
  computeV8Totals,
  type V8CategoryId,
} from '../game/v8Systems';

interface V8ApexPanelProps {
  state: GameState;
  onBuyUpgrade: (id: string) => void;
  onBuyBatch: (count: number) => void;
  onBuyCategoryAll: (category: V8CategoryId) => void;
}

export function V8ApexPanel({
  state,
  onBuyUpgrade,
  onBuyBatch,
  onBuyCategoryAll,
}: V8ApexPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | V8CategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unowned' | 'owned'>('all');

  const ownedSet = useMemo(() => new Set(state.v8?.ownedIds ?? []), [state.v8?.ownedIds]);
  const totals = useMemo(() => computeV8Totals(state), [state]);

  const filteredUpgrades = useMemo(() => {
    return V8_UPGRADES.filter((u) => {
      if (selectedCategory !== 'all' && u.category !== selectedCategory) return false;
      const owned = ownedSet.has(u.id);
      if (statusFilter === 'owned' && !owned) return false;
      if (statusFilter === 'unowned' && owned) return false;
      return true;
    });
  }, [selectedCategory, statusFilter, ownedSet]);

  return (
    <div className="space-y-4">
      {/* Executive Totals Header */}
      <div className="rounded-md border border-[#243830] bg-[#0e1714] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#eef5f2]">
              百項旗艦升級中心（<span className="font-mono-nums">{totals.ownedCount}</span> / <span className="font-mono-nums">{totals.totalCount}</span> 項 · <span className="font-mono-nums">{totals.completionPct}%</span>）
            </h3>
            <p className="text-[11px] text-[#8ba59b] mt-0.5">
              涵蓋六大主題館、超頻倍速、臨街大廳、演職特訓與集團資本共 120 項永久升級
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onBuyBatch(10)}
              className="hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e]"
            >
              一鍵掃貨 10 項
            </button>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => onBuyCategoryAll(selectedCategory)}
                className="hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold bg-[#183129] hover:bg-[#22453a] text-[#6ee7b7] border border-[#34d399]/50"
              >
                買滿本分類
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full rounded-full bg-[#16231e] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#34d399] to-[#f59e0b] transition-all duration-300"
            style={{ width: `${totals.completionPct}%` }}
          />
        </div>

        {/* Aggregate KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">每場被動收益</div>
            <div className="font-mono-nums font-semibold text-[#f59e0b]">
              +${totals.cashPerSession.toLocaleString()}
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">場次滿意度加成</div>
            <div className="font-mono-nums font-semibold text-[#34d399]">
              +{totals.satisfactionBonus}
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">設備耗損減免</div>
            <div className="font-mono-nums font-semibold text-[#7dd3fc]">
              -{totals.wearReductionPct}%
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">跨館節能減載</div>
            <div className="font-mono-nums font-semibold text-[#a78bfa]">
              -{totals.powerSavedKw} kW
            </div>
          </div>
        </div>
      </div>

      {/* Category & Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label="升級分類篩選"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`hud-btn-press px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#223d34] text-[#eef5f2] border-[#34d399]'
                : 'bg-[#121c19] text-[#8ba59b] border-[#21332c] hover:text-[#eef5f2]'
            }`}
          >
            全部分類 (<span className="font-mono-nums">{V8_UPGRADES.length}</span>)
          </button>
          {V8_CATEGORIES.map((cat) => {
            const catInCategory = V8_UPGRADES.filter((u) => u.category === cat.id);
            const catOwned = catInCategory.filter((u) => ownedSet.has(u.id)).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`hud-btn-press px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#223d34] text-[#eef5f2] border-[#34d399]'
                    : 'bg-[#121c19] text-[#8ba59b] border-[#21332c] hover:text-[#eef5f2]'
                }`}
              >
                {cat.shortLabel} (<span className="font-mono-nums">{catOwned}/{catInCategory.length}</span>)
              </button>
            );
          })}
        </div>

        <div
          role="radiogroup"
          aria-label="升級購買狀態篩選"
          className="flex items-center gap-1"
        >
          {([
            ['all', '全部'],
            ['unowned', '未購'],
            ['owned', '已購'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={statusFilter === key}
              onClick={() => setStatusFilter(key)}
              className={`hud-btn-press px-2 py-1 rounded text-[11px] transition-colors ${
                statusFilter === key
                  ? 'bg-[#34d399] text-[#07110e] font-semibold'
                  : 'bg-[#14201c] text-[#8ba59b] hover:text-[#eef5f2]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Upgrade Grid */}
      {filteredUpgrades.length === 0 ? (
        <div className="flex items-center gap-2.5 p-4 rounded-md border border-[#1f302a] bg-[#0e1614] text-[#8ba59b]">
          <IconLock className="w-4 h-4 shrink-0" />
          <span className="text-[11px] leading-relaxed">目前此分類與狀態下尚無可列出的升級項目，請切換篩選條件查看。</span>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {filteredUpgrades.map((u) => {
          const owned = ownedSet.has(u.id);
          const affordable = state.cash >= u.cost;
          const catMeta = V8_CATEGORIES.find((c) => c.id === u.category);
          return (
            <div
              key={u.id}
              className={`rounded-md border p-3 flex flex-col justify-between gap-2 transition-colors ${
                owned
                  ? 'border-[#2b4d3f] bg-[#10201a]'
                  : 'border-[#20312b] bg-[#0e1614]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{u.name}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded bg-[#15221e] text-[#8ba59b] whitespace-nowrap"
                    style={{ borderLeft: `2px solid ${catMeta?.accentHex ?? '#34d399'}` }}
                  >
                    {catMeta?.shortLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#8ba59b] mt-1 leading-relaxed">{u.summary}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#1a2924]">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-nums text-[#8ba59b]">
                  <span className="text-[#f59e0b]">+${u.cashPerSession}/場</span>
                  {u.satisfactionBonus > 0 && <span className="text-[#34d399]">滿意+{u.satisfactionBonus}</span>}
                  {u.wearReductionPct > 0 && <span className="text-[#7dd3fc]">耗損-{u.wearReductionPct}%</span>}
                  {u.powerSavedKw > 0 && <span className="text-[#c4b5fd]">節電-{u.powerSavedKw}kW</span>}
                </div>

                {owned ? (
                  <span className="px-2 py-1 rounded text-[11px] font-semibold bg-[#183329] text-[#6ee7b7] whitespace-nowrap">
                    已安裝
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyUpgrade(u.id)}
                    className={`hud-btn-press px-2.5 py-1 rounded text-[11px] font-mono-nums font-semibold whitespace-nowrap transition-colors ${
                      affordable
                        ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e] cursor-not-allowed'
                    }`}
                  >
                    ${u.cost.toLocaleString()}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
