import React from 'react';
import type { GameState, GuestReviewPost, SessionReport } from '../game/types';
import { exportReportsCsv } from '../game/v3Systems';
import { computeMultiplexDiagnostics, getMultiplexVipTier } from '../game/multiplexSystem';

interface AnalyticsPanelProps {
  reports: SessionReport[];
  reviews: GuestReviewPost[];
  totalEarned?: number;
  totalGuestsServed?: number;
  state?: GameState;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} 顆星`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          className={`w-3 h-3 ${i <= rating ? 'text-[#f59e0b]' : 'text-[#2b3f38]'}`}
          viewBox="0 0 24 24"
          fill={i <= rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  );
}

export function AnalyticsPanel({
  reports,
  reviews,
  totalEarned = 0,
  totalGuestsServed = 0,
  state,
}: AnalyticsPanelProps) {
  const multiplexDiag = state ? computeMultiplexDiagnostics(state) : null;
  const vipTier = state ? getMultiplexVipTier(state.multiplexVipPassLevel) : null;
  const recent = [...reports].slice(0, 10).reverse();

  // Compute chart points
  const chartW = 360;
  const chartH = 110;
  const pad = 16;

  const profits = recent.map((r) => r.netProfit);
  const maxProfit = Math.max(200, ...profits, 1);
  const minProfit = Math.min(0, ...profits);
  const profitSpan = Math.max(1, maxProfit - minProfit);

  const profitPoints = recent
    .map((r, i) => {
      const x =
        recent.length === 1
          ? chartW / 2
          : pad + (i / (recent.length - 1)) * (chartW - pad * 2);
      const y = chartH - pad - ((r.netProfit - minProfit) / profitSpan) * (chartH - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const repPoints = recent
    .map((r, i) => {
      const x =
        recent.length === 1
          ? chartW / 2
          : pad + (i / (recent.length - 1)) * (chartW - pad * 2);
      const y = chartH - pad - (Math.max(0, Math.min(100, r.reputationAfter)) / 100) * (chartH - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  // Bottleneck frequency aggregation
  const bottleneckCounts = new Map<string, number>();
  for (const r of reports) {
    if (!r.bottleneckRoom) continue;
    bottleneckCounts.set(r.bottleneckRoom, (bottleneckCounts.get(r.bottleneckRoom) ?? 0) + 1);
  }
  const topBottlenecks = [...bottleneckCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const maxBn = Math.max(1, ...topBottlenecks.map((x) => x[1]));

  const avgProfit =
    recent.length > 0
      ? Math.round(recent.reduce((sum, r) => sum + r.netProfit, 0) / recent.length)
      : 0;
  const avgSat =
    recent.length > 0
      ? Math.round(recent.reduce((sum, r) => sum + r.satisfaction, 0) / recent.length)
      : 0;
  const peakCombo = reports.reduce((mx, r) => Math.max(mx, r.manualComboPeak ?? 0), 0);

  return (
    <div className="space-y-5">
      {/* v3.0 CSV Financial Export Bar */}
      {reports.length > 0 && (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              const csv = exportReportsCsv(reports);
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `haunt-tycoon-reports-${reports.length}.csv`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              // m-09: 延後回收 object URL，避免行動裝置下載被攔截
              window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
            className="px-3 py-1 rounded text-[11px] font-medium bg-[#172822] hover:bg-[#203830] text-[#6ee7b7] border border-[#2a4a3f]"
          >
            匯出歷史財務報表 (CSV)
          </button>
        </div>
      )}

      {/* v20.0 Cinema Multiplex 3-Wing Telemetry Overview */}
      {state && multiplexDiag && vipTier && (
        <div className="p-3.5 rounded-lg border border-[#34d399]/35 bg-[#0e1714] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[#eef5f2]">
              影城式三翼多廳聯動遙測（導覽效率 {multiplexDiag.efficiencyPct}%）
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-nums">
              <span className="px-2 py-0.5 rounded bg-[#152520] text-[#6ee7b7] border border-[#2a4a3f]">
                {vipTier.name}
              </span>
              <span className="text-[#fbbf24]">
                聯票累計轉換 {state.vipPassConversions ?? 0} 次
              </span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {multiplexDiag.wings.map((w) => (
              <div
                key={w.wingId}
                className="rounded bg-[#0a110f] border border-[#1d2f28] px-2.5 py-2 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-[11px] font-semibold text-[#d9ebe4]">{w.code}</div>
                  <div className="text-[10px] font-mono-nums text-[#88a499]">
                    客團 {w.guestCount} · 迷航 {w.lostCount}
                  </div>
                </div>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                    w.status === '迷航風險高'
                      ? 'bg-[#2a1414] text-[#f87171]'
                      : w.status === '繁忙'
                        ? 'bg-[#271e10] text-[#fbbf24]'
                        : 'bg-[#12261e] text-[#34d399]'
                  }`}
                >
                  {w.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* v1.4 Executive KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded border border-[#20332d] bg-[#101816]">
          <div className="text-[11px] text-[#7f988f]">累計總營收</div>
          <div className="text-base font-bold font-mono-nums text-[#f59e0b] mt-0.5">
            ${Math.round(totalEarned).toLocaleString()}
          </div>
        </div>
        <div className="p-3 rounded border border-[#20332d] bg-[#101816]">
          <div className="text-[11px] text-[#7f988f]">近 10 場均利</div>
          <div className="text-base font-bold font-mono-nums text-[#34d399] mt-0.5">
            ${avgProfit.toLocaleString()}
          </div>
        </div>
        <div className="p-3 rounded border border-[#20332d] bg-[#101816]">
          <div className="text-[11px] text-[#7f988f]">累計接待人次</div>
          <div className="text-base font-bold font-mono-nums text-[#dce7e2] mt-0.5">
            {totalGuestsServed.toLocaleString()} 人
          </div>
        </div>
        <div className="p-3 rounded border border-[#20332d] bg-[#101816]">
          <div className="text-[11px] text-[#7f988f]">均滿意 / 最高連擊</div>
          <div className="text-base font-bold font-mono-nums text-[#7dd3fc] mt-0.5">
            {avgSat || '--'} / x{peakCombo}
          </div>
        </div>
      </div>
      {/* v2.0 4-Axis Session Diagnostics */}
      {reports[0]?.diagnostics && (
        <div className="p-4 rounded border border-[#20332d] bg-[#101816] space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-[#dce7e2]">最新場次四維體驗診斷</h4>
            <span className="text-[11px] font-mono-nums text-[#7fa195]">
              第 {reports[0].sessionNumber} 場
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: '氛圍營造', val: reports[0].diagnostics.atmosphereScore, color: '#34d399' },
              { label: '驚嚇張力', val: reports[0].diagnostics.scareScore, color: '#f87171' },
              { label: '動線流暢', val: reports[0].diagnostics.flowScore, color: '#fbbf24' },
              { label: '門票性價比', val: reports[0].diagnostics.valueScore, color: '#7dd3fc' },
            ].map((axis) => (
              <div key={axis.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#9cb4ab]">{axis.label}</span>
                  <span className="font-mono-nums text-[#eef5f2]">{axis.val}</span>
                </div>
                <div className="h-1.5 rounded bg-[#182621] overflow-hidden">
                  <div
                    className="h-full rounded"
                    style={{ width: `${Math.min(100, axis.val)}%`, backgroundColor: axis.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Row 1: Revenue & Reputation SVG Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded border border-[#20332d] bg-[#101816]">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold text-[#dce7e2]">近 10 場淨利趨勢</h4>
            <span className="text-[11px] font-mono-nums text-[#f59e0b]">
              最高 ${Math.round(maxProfit).toLocaleString()}
            </span>
          </div>
          {recent.length === 0 ? (
            <div className="h-[110px] flex items-center justify-center text-xs text-[#6f877e]">
              完成首場結算後即顯示趨勢線
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-[110px]"
              role="img"
              aria-label="近 10 場淨利折線圖"
            >
              <line x1={pad} y1={chartH - pad} x2={chartW - pad} y2={chartH - pad} stroke="#1f312b" strokeWidth="1" />
              <line x1={pad} y1={pad} x2={chartW - pad} y2={pad} stroke="#192823" strokeDasharray="3 3" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={profitPoints}
              />
              {recent.map((r, i) => {
                const x =
                  recent.length === 1
                    ? chartW / 2
                    : pad + (i / (recent.length - 1)) * (chartW - pad * 2);
                const y = chartH - pad - ((r.netProfit - minProfit) / profitSpan) * (chartH - pad * 2);
                return <circle key={r.sessionNumber} cx={x} cy={y} r="3" fill="#fbbf24" />;
              })}
            </svg>
          )}
        </div>

        <div className="p-4 rounded border border-[#20332d] bg-[#101816]">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold text-[#dce7e2]">近 10 場口碑走勢</h4>
            <span className="text-[11px] font-mono-nums text-[#34d399]">
              最新 {recent.length > 0 ? Math.round(recent[recent.length - 1].reputationAfter) : '--'}/100
            </span>
          </div>
          {recent.length === 0 ? (
            <div className="h-[110px] flex items-center justify-center text-xs text-[#6f877e]">
              尚無口碑變化紀錄
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-[110px]"
              role="img"
              aria-label="近 10 場口碑折線圖"
            >
              <line x1={pad} y1={chartH - pad} x2={chartW - pad} y2={chartH - pad} stroke="#1f312b" strokeWidth="1" />
              <line x1={pad} y1={chartH / 2} x2={chartW - pad} y2={chartH / 2} stroke="#192823" strokeDasharray="3 3" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#34d399"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={repPoints}
              />
              {recent.map((r, i) => {
                const x =
                  recent.length === 1
                    ? chartW / 2
                    : pad + (i / (recent.length - 1)) * (chartW - pad * 2);
                const y =
                  chartH -
                  pad -
                  (Math.max(0, Math.min(100, r.reputationAfter)) / 100) * (chartH - pad * 2);
                return <circle key={r.sessionNumber} cx={x} cy={y} r="3" fill="#6ee7b7" />;
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Row 2: Bottleneck Heatmap Bars & AI/Local Social Review Wall */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded border border-[#20332d] bg-[#101816] space-y-2.5">
          <h4 className="text-xs font-semibold text-[#dce7e2]">高頻卡關與瓶頸房間統計</h4>
          {topBottlenecks.length === 0 ? (
            <p className="text-xs text-[#6f877e]">尚無房間瓶頸統計。</p>
          ) : (
            <div className="space-y-2">
              {topBottlenecks.map(([room, count]) => (
                <div key={room} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#c5d6cf]">{room}</span>
                    <span className="font-mono-nums text-[#9eb5ac]">{count} 次</span>
                  </div>
                  <div className="h-1.5 rounded bg-[#182621] overflow-hidden">
                    <div
                      className="h-full rounded bg-[#f59e0b]"
                      style={{ width: `${Math.round((count / maxBn) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 rounded border border-[#20332d] bg-[#101816] space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-[#dce7e2]">遊客社群動態口碑牆</h4>
            <span className="text-[10px] text-[#7fa195]">每場結算自動生成</span>
          </div>
          {reviews.length === 0 ? (
            <p className="text-xs text-[#6f877e]">完成場次結算後，遊客打卡評論將即時顯示於此。</p>
          ) : (
            <div className="space-y-2.5 max-h-44 overflow-y-auto console-scroll pr-1">
              {reviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="p-2.5 rounded border border-[#1d2e28] bg-[#0c1412] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-medium text-[#e4efea] truncate">
                      {rev.author}{' '}
                      <span className="text-[#6e877e] font-normal">{rev.handle}</span>
                    </div>
                    <StarRating rating={rev.rating} />
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#b2c7be]">{rev.text}</p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex flex-wrap gap-1">
                      {rev.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#15241f] text-[#7cb8a2]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="text-[10px] text-[#5e776e] font-mono-nums">
                      {rev.source === 'gemini' ? 'AI' : 'LOCAL'} · {rev.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
