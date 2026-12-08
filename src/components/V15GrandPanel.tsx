import React, { useMemo, useState } from 'react';
import type { GameState } from '../game/types';
import {
  V15_CATEGORIES,
  V15_ITEMS,
  computeV15Totals,
  type V15CategoryId,
} from '../game/v15Systems';

interface V15GrandPanelProps {
  state: GameState;
  onBuyItem: (id: string) => void;
  onBuyBatch: (count: number) => void;
  onBuyCategoryAll: (category: V15CategoryId) => void;
}

export function V15GrandPanel({
  state,
  onBuyItem,
  onBuyBatch,
  onBuyCategoryAll,
}: V15GrandPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | V15CategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unowned' | 'owned'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const ownedSet = useMemo(() => new Set(state.v15?.ownedIds ?? []), [state.v15?.ownedIds]);
  const totals = useMemo(() => computeV15Totals(state), [state]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return V15_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      const owned = ownedSet.has(item.id);
      if (statusFilter === 'owned' && !owned) return false;
      if (statusFilter === 'unowned' && owned) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedCategory, statusFilter, searchQuery, ownedSet]);

  return (
    <div className="space-y-4">
      {/* Header & Aggregate KPIs */}
      <div className="hud-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#eef5f2]">
              終極 200 項擴展總部（{totals.ownedCount} / {totals.totalCount} 項 · {totals.completionPct}%）
            </h3>
            <p className="text-[11px] text-[#8ba59b] mt-0.5">
              涵蓋 A/B/C 三翼精修、三翼走廊導引、門外候場、團隊福利、超頻節能與全球營運共 200 項擴展
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onBuyBatch(20)}
              className="hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b100e]"
            >
              一鍵掃貨 20 項
            </button>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => onBuyCategoryAll(selectedCategory)}
                className="hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold bg-[#183129] hover:bg-[#22453a] text-[#6ee7b7] border border-[#34d399]/50"
              >
                買滿本分類 (20 項)
              </button>
            )}
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-[#16231e] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#34d399] via-[#38bdf8] to-[#f59e0b] transition-all duration-300"
            style={{ width: `${totals.completionPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#7f988f]">每場被動收益</div>
            <div className="font-mono-nums font-semibold text-[#f59e0b]">
              +${totals.cashPerSession.toLocaleString()}
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#7f988f]">滿意度加成</div>
            <div className="font-mono-nums font-semibold text-[#34d399]">
              +{totals.satisfactionBonus}
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#7f988f]">設備耗損減免</div>
            <div className="font-mono-nums font-semibold text-[#7dd3fc]">
              -{totals.wearReductionPct}%
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#7f988f]">跨館節電減載</div>
            <div className="font-mono-nums font-semibold text-[#c4b5fd]">
              -{totals.powerSavedKw} kW
            </div>
          </div>
          <div className="rounded bg-[#121e1a] border border-[#1f322b] px-3 py-2">
            <div className="text-[10px] text-[#7f988f]">三翼走廊提速</div>
            <div className="font-mono-nums font-semibold text-[#6ee7b7]">
              x{totals.corridorSpeedBoostMult.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Search + Category + Status Filters */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋 200 項擴展名稱..."
            className="w-full sm:w-64 px-3 py-1.5 rounded bg-[#121c19] border border-[#243830] text-xs text-[#eef5f2] placeholder-[#688077] focus:outline-none focus:border-[#34d399]"
          />
          <div className="flex items-center gap-1">
            {([
              ['all', '全部'],
              ['unowned', '未購'],
              ['owned', '已購'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-2.5 py-1 rounded text-[11px] transition-colors ${
                  statusFilter === key
                    ? 'bg-[#34d399] text-[#07110e] font-semibold'
                    : 'bg-[#14201c] text-[#8da69c] hover:text-[#eef5f2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#223d34] text-[#eef5f2] border-[#34d399]'
                : 'bg-[#121c19] text-[#8da69c] border-[#21332c] hover:text-[#eef5f2]'
            }`}
          >
            全部分類 ({V15_ITEMS.length})
          </button>
          {V15_CATEGORIES.map((cat) => {
            const catOwned = V15_ITEMS.filter((i) => i.category === cat.id && ownedSet.has(i.id)).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                  active
                    ? 'bg-[#223d34] text-[#eef5f2] border-[#34d399]'
                    : 'bg-[#121c19] text-[#8da69c] border-[#21332c] hover:text-[#eef5f2]'
                }`}
              >
                {cat.shortLabel} ({catOwned}/20)
              </button>
            );
          })}
        </div>
      </div>

      {/* 200-Item Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {filteredItems.map((item) => {
          const owned = ownedSet.has(item.id);
          const affordable = state.cash >= item.cost;
          const catMeta = V15_CATEGORIES.find((c) => c.id === item.category);
          return (
            <div
              key={item.id}
              className={`rounded-md border p-2.5 flex flex-col justify-between gap-2 ${
                owned ? 'border-[#2b4d3f] bg-[#10201a]' : 'border-[#20312b] bg-[#0e1614]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#eef5f2] leading-snug">
                  {item.name}
                </span>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded bg-[#15221e] text-[#9bb3aa] whitespace-nowrap shrink-0"
                  style={{ borderLeft: `2px solid ${catMeta?.accentHex ?? '#34d399'}` }}
                >
                  {catMeta?.shortLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#1a2924]">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-nums text-[#a8c2b7]">
                  <span className="text-[#f59e0b]">+${item.cashPerSession}</span>
                  {item.powerSavedKw > 0 && <span className="text-[#c4b5fd]">-{item.powerSavedKw}kW</span>}
                  {item.corridorBoostPct > 0 && <span className="text-[#6ee7b7]">+{item.corridorBoostPct}%速</span>}
                </div>

                {owned ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#183329] text-[#6ee7b7]">
                    已安裝
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyItem(item.id)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono-nums font-semibold transition-colors ${
                      affordable
                        ? 'bg-[#34d399] hover:bg-[#4ade80] text-[#07110e]'
                        : 'bg-[#1a2522] text-[#5e756c] cursor-not-allowed'
                    }`}
                  >
                    ${item.cost.toLocaleString()}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
