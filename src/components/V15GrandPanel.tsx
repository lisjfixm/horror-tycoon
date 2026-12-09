import React, { useMemo, useState } from 'react';
import type { GameState } from '../game/types';
import { IconLock, IconSearch } from './Icons';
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

  /** 未購項目與可負擔判定（僅用於按鈕啟用/停用態，不改變業務規則） */
  const unownedItems = useMemo(
    () => V15_ITEMS.filter((item) => !ownedSet.has(item.id)),
    [ownedSet],
  );
  const anyAffordable = useMemo(
    () => unownedItems.some((item) => state.cash >= item.cost),
    [unownedItems, state.cash],
  );

  const categoryRemaining = useMemo(() => {
    if (selectedCategory === 'all') return [];
    return V15_ITEMS.filter(
      (item) => item.category === selectedCategory && !ownedSet.has(item.id),
    );
  }, [selectedCategory, ownedSet]);
  const categoryCanAfford = useMemo(
    () => categoryRemaining.some((item) => state.cash >= item.cost),
    [categoryRemaining, state.cash],
  );

  /** 各分類總數 / 已購數，避免按鈕上寫死分母 */
  const catCounts = useMemo(() => {
    const map = new Map<V15CategoryId, { total: number; owned: number }>();
    for (const cat of V15_CATEGORIES) map.set(cat.id, { total: 0, owned: 0 });
    for (const item of V15_ITEMS) {
      const entry = map.get(item.category);
      if (!entry) continue;
      entry.total += 1;
      if (ownedSet.has(item.id)) entry.owned += 1;
    }
    return map;
  }, [ownedSet]);

  const emptyMessage = useMemo(() => {
    const q = searchQuery.trim();
    if (q) return `找不到符合「${q}」的擴展項目，請嘗試其他關鍵字。`;
    if (statusFilter === 'owned') return '目前尚未安裝任何擴展項目。';
    if (selectedCategory !== 'all' && categoryRemaining.length === 0) {
      return '本分類項目已全部安裝完成。';
    }
    return '目前此篩選條件下尚無可列出的擴展項目，請切換篩選條件查看。';
  }, [searchQuery, statusFilter, selectedCategory, categoryRemaining.length]);

  return (
    <div className="space-y-4">
      {/* Header & Aggregate KPIs */}
      <div className="hud-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#eef5f2]">
              終極 200 項擴展總部（
              <span className="font-mono-nums tabular-nums">
                {totals.ownedCount} / {totals.totalCount} 項 · {totals.completionPct}%
              </span>
              ）
            </h3>
            <p className="text-[11px] text-[#8ba59b] mt-0.5">
              涵蓋 A/B/C 三翼精修、三翼走廊導引、門外候場、團隊福利、超頻節能與全球營運共 200 項擴展
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!anyAffordable}
              onClick={() => onBuyBatch(20)}
              className={`hud-btn-press border px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                anyAffordable
                  ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e] border-transparent'
                  : ''
              }`}
            >
              一鍵掃貨 20 項
            </button>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                disabled={categoryRemaining.length === 0 || !categoryCanAfford}
                onClick={() => onBuyCategoryAll(selectedCategory)}
                className={`hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap border disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                  categoryRemaining.length > 0 && categoryCanAfford
                    ? 'bg-[#183329] hover:bg-[#22453a] text-[#6ee7b7] border-[#34d399]/50'
                    : ''
                }`}
              >
                買滿本分類（剩{' '}
                <span className="font-mono-nums tabular-nums">{categoryRemaining.length}</span> 項）
              </button>
            )}
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-[#121c19] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#34d399] via-[#38bdf8] to-[#f59e0b] transition-all duration-300"
            style={{ width: `${totals.completionPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          <div className="rounded bg-[#121c19] border border-[#22342e] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">每場被動收益</div>
            <div className="font-mono-nums tabular-nums font-semibold text-[#f59e0b]">
              +${totals.cashPerSession.toLocaleString()}
            </div>
          </div>
          <div className="rounded bg-[#121c19] border border-[#22342e] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">滿意度加成</div>
            <div className="font-mono-nums tabular-nums font-semibold text-[#34d399]">
              +{totals.satisfactionBonus}
            </div>
          </div>
          <div className="rounded bg-[#121c19] border border-[#22342e] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">設備耗損減免</div>
            <div className="font-mono-nums tabular-nums font-semibold text-[#7dd3fc]">
              -{totals.wearReductionPct}%
            </div>
          </div>
          <div className="rounded bg-[#121c19] border border-[#22342e] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">跨館節電減載</div>
            <div className="font-mono-nums tabular-nums font-semibold text-[#c4b5fd]">
              -{totals.powerSavedKw} kW
            </div>
          </div>
          <div className="rounded bg-[#121c19] border border-[#22342e] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">三翼走廊提速</div>
            <div className="font-mono-nums tabular-nums font-semibold text-[#6ee7b7]">
              x{totals.corridorSpeedBoostMult.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Search + Category + Status Filters */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative w-full sm:w-64">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5e746c]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋 200 項擴展名稱..."
              aria-label="搜尋擴展項目名稱"
              className="w-full pl-9 pr-3 py-1.5 rounded bg-[#121c19] border border-[#22342e] text-xs text-[#eef5f2] placeholder-[#5e746c] focus:border-[#34d399]"
            />
          </div>
          <div
            role="radiogroup"
            aria-label="項目購買狀態篩選"
            className="flex flex-wrap items-center gap-1"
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
                className={`hud-btn-press px-2.5 py-1 rounded text-[11px] transition-colors ${
                  statusFilter === key
                    ? 'bg-[#34d399] text-[#07110e] font-semibold'
                    : 'bg-[#121c19] text-[#8ba59b] hover:text-[#eef5f2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="擴展項目分類篩選"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`hud-btn-press px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#223d34] text-[#eef5f2] border-[#34d399]'
                : 'bg-[#121c19] text-[#8ba59b] border-[#22342e] hover:text-[#eef5f2] hover:border-[#34d399]/45'
            }`}
          >
            全部分類 (
            <span className="font-mono-nums tabular-nums">{V15_ITEMS.length}</span>)
          </button>
          {V15_CATEGORIES.map((cat) => {
            const count = catCounts.get(cat.id) ?? { total: 0, owned: 0 };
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
                    : 'bg-[#121c19] text-[#8ba59b] border-[#22342e] hover:text-[#eef5f2] hover:border-[#34d399]/45'
                }`}
              >
                {cat.shortLabel}{' '}
                <span className="font-mono-nums tabular-nums">
                  ({count.owned}/{count.total})
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] text-[#8ba59b] font-mono-nums tabular-nums">
          顯示 {filteredItems.length} / {V15_ITEMS.length} 項
        </div>
      </div>

      {/* 200-Item Grid */}
      {filteredItems.length === 0 ? (
        <div className="flex items-center gap-2.5 p-4 rounded-md border border-[#22342e] bg-[#101816] text-[#8ba59b]">
          <IconLock className="w-4 h-4 shrink-0" />
          <span className="text-[11px] leading-relaxed">{emptyMessage}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredItems.map((item) => {
            const owned = ownedSet.has(item.id);
            const affordable = state.cash >= item.cost;
            const catMeta = V15_CATEGORIES.find((c) => c.id === item.category);
            return (
              <div
                key={item.id}
                className={`rounded-md border p-3 flex flex-col justify-between gap-2 transition-colors ${
                  owned ? 'border-[#2c423b] bg-[#121c19]' : 'border-[#22342e] bg-[#101816]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 truncate text-xs font-semibold text-[#eef5f2] leading-snug">
                    {item.name}
                  </span>
                  <span
                    className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-[#183329] text-[#8ba59b] whitespace-nowrap"
                    style={{ borderLeft: `2px solid ${catMeta?.accentHex ?? '#34d399'}` }}
                  >
                    {catMeta?.shortLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#22342e]">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono-nums tabular-nums text-[#8ba59b]">
                    <span className="text-[#f59e0b]">+${item.cashPerSession}</span>
                    {item.powerSavedKw > 0 && <span className="text-[#c4b5fd]">-{item.powerSavedKw}kW</span>}
                    {item.corridorBoostPct > 0 && <span className="text-[#6ee7b7]">+{item.corridorBoostPct}%速</span>}
                  </div>

                  {owned ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#183329] text-[#6ee7b7] whitespace-nowrap">
                      已安裝
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onBuyItem(item.id)}
                      className={`hud-btn-press border px-2 py-0.5 rounded text-[11px] font-mono-nums tabular-nums font-semibold whitespace-nowrap transition-colors disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] ${
                        affordable
                          ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] border-transparent'
                          : ''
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
      )}
    </div>
  );
}
