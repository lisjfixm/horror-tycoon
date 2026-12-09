import React, { useMemo, useState } from 'react';
import type { GameState } from '../game/types';
import {
  V9_GLOBAL_RIVALS,
  V9_TALENTS,
  canAscend,
  computeGlobalRank,
  computeV9TalentBonuses,
} from '../game/v9Systems';

interface V9PrestigePanelProps {
  state: GameState;
  onAscend: () => void;
  onBuyTalent: (talentId: string) => void;
  onClaimRivalBounty: (rivalId: string) => void;
}

export function V9PrestigePanel({
  state,
  onAscend,
  onBuyTalent,
  onClaimRivalBounty,
}: V9PrestigePanelProps) {
  const [confirmAscend, setConfirmAscend] = useState(false);

  const v9 = state.v9;
  const ascCheck = useMemo(() => canAscend(state), [state]);
  const bonuses = useMemo(() => computeV9TalentBonuses(v9), [v9]);
  const rankInfo = useMemo(() => computeGlobalRank(state), [state]);
  const ownedTalents = useMemo(() => new Set(v9?.ownedTalentIds ?? []), [v9?.ownedTalentIds]);
  const claimedRivals = useMemo(() => new Set(v9?.claimedRivalIds ?? []), [v9?.claimedRivalIds]);

  return (
    <div className="space-y-5">
      {/* Prestige Ascension Banner */}
      <div className="hud-card rounded-xl border border-[#f59e0b]/45 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#fbbf24]">
              二周目品牌轉生殿堂（已轉生 <span className="font-mono-nums">{v9?.ascensionCount ?? 0}</span> 次）
            </h3>
            <p className="text-[11px] text-[#8ba59b] mt-0.5">
              將現有六館與營收轉化為永久「驚魂星塵」，每次轉生全館收益永久 +25% 並保留所有星塵天賦
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!confirmAscend ? (
              <button
                type="button"
                disabled={!ascCheck.allowed}
                onClick={() => setConfirmAscend(true)}
                className={`hud-btn-press px-3.5 py-1.5 rounded-md text-xs font-semibold ${
                  ascCheck.allowed
                    ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e]'
                    : 'bg-[#17221e] text-[#5e746c] border border-[#22342e] cursor-not-allowed'
                }`}
              >
                {ascCheck.allowed ? `啟動轉生 (+${ascCheck.shards} 星塵)` : '尚未達成轉生條件'}
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmAscend(false);
                    onAscend();
                  }}
                  className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold bg-[#ef4444] hover:bg-[#f87171] text-white"
                >
                  確認轉生 (+{ascCheck.shards} 星塵)
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAscend(false)}
                  className="hud-btn-press px-2.5 py-1.5 rounded text-xs bg-[#1e2623] text-[#8ba59b]"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </div>

        {!ascCheck.allowed && ascCheck.reason && (
          <p className="text-[11px] text-[#f59e0b]/90">{ascCheck.reason}</p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="rounded bg-[#1a1810] border border-[#3a311a] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">可用驚魂星塵</div>
            <div className="font-mono-nums font-semibold text-[#fbbf24]">
              {v9?.prestigeShards ?? 0} 顆
            </div>
          </div>
          <div className="rounded bg-[#1a1810] border border-[#3a311a] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">永久收益倍率</div>
            <div className="font-mono-nums font-semibold text-[#34d399]">
              x{bonuses.revenueMultiplier.toFixed(2)}
            </div>
          </div>
          <div className="rounded bg-[#1a1810] border border-[#3a311a] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">全球集團排名</div>
            <div className="font-mono-nums font-semibold text-[#7dd3fc]">
              第 {rankInfo.rank} 名
            </div>
          </div>
          <div className="rounded bg-[#1a1810] border border-[#3a311a] px-3 py-2">
            <div className="text-[10px] text-[#8ba59b]">即時帝國評分</div>
            <div className="font-mono-nums font-semibold text-[#eef5f2]">
              {rankInfo.score.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* 12 Permanent Shard Talents */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-[#dce7e2]">
            永久星塵天賦樹（已習得 <span className="font-mono-nums">{ownedTalents.size}</span> / <span className="font-mono-nums">{V9_TALENTS.length}</span>）
          </h4>
          <span className="text-[11px] text-[#8ba59b]">跨周目永久生效</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {V9_TALENTS.map((tal) => {
            const owned = ownedTalents.has(tal.id);
            const canAfford = (v9?.prestigeShards ?? 0) >= tal.shardCost;
            return (
              <div
                key={tal.id}
                className={`rounded-md border p-3 flex items-center justify-between gap-3 ${
                  owned
                    ? 'border-[#f59e0b]/60 bg-[#1a170e]'
                    : 'border-[#21332c] bg-[#0e1614]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#eef5f2]">{tal.name}</div>
                  <p className="text-[11px] text-[#8ba59b] mt-0.5">{tal.summary}</p>
                </div>
                {owned ? (
                  <span className="px-2.5 py-1 rounded text-[11px] font-semibold bg-[#2e240f] text-[#fbbf24] whitespace-nowrap">
                    已習得
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyTalent(tal.id)}
                    className={`hud-btn-press px-2.5 py-1 rounded text-[11px] font-mono-nums font-semibold whitespace-nowrap transition-colors ${
                      canAfford
                        ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e]'
                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e] cursor-not-allowed'
                    }`}
                  >
                    {tal.shardCost} 星塵
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Conglomerate Leaderboard */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-[#dce7e2]">
            全球驚魂集團即時排行榜（已超越 <span className="font-mono-nums">{rankInfo.surpassedCount}</span> / <span className="font-mono-nums">{V9_GLOBAL_RIVALS.length}</span>）
          </h4>
          <span className="text-[11px] text-[#8ba59b]">超越即可領取霸主獎金</span>
        </div>
        <div className="space-y-1.5">
          {[...V9_GLOBAL_RIVALS].reverse().map((rival, idx) => {
            const rankNum = idx + 1;
            const surpassed = rankInfo.score >= rival.targetScore;
            const claimed = claimedRivals.has(rival.id);
            return (
              <div
                key={rival.id}
                className={`rounded-md border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                  surpassed
                    ? 'border-[#2c4e40] bg-[#10201a]'
                    : 'border-[#1d2c27] bg-[#0d1412]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 text-xs font-mono-nums font-semibold text-[#8ba59b]">
                    #{rankNum}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#eef5f2] truncate">
                      {rival.name}{' '}
                      <span className="text-[10px] font-normal text-[#8ba59b]">· {rival.city}</span>
                    </div>
                    <div className="text-[10px] font-mono-nums text-[#8ba59b]">
                      目標評分 {rival.targetScore.toLocaleString()}
                    </div>
                  </div>
                </div>

                {claimed ? (
                  <span className="px-2 py-1 rounded text-[11px] bg-[#183329] text-[#6ee7b7] whitespace-nowrap">
                    已領獎
                  </span>
                ) : surpassed ? (
                  <button
                    type="button"
                    onClick={() => onClaimRivalBounty(rival.id)}
                    className="hud-btn-press px-2.5 py-1 rounded text-[11px] font-mono-nums font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] whitespace-nowrap"
                  >
                    領取 +${rival.bountyCash.toLocaleString()}
                  </button>
                ) : (
                  <span className="text-[11px] font-mono-nums text-[#5e746c] whitespace-nowrap">
                    獎金 ${rival.bountyCash.toLocaleString()}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
