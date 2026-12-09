import React from 'react';
import { WEATHER_CATALOG } from '../game/catalog';
import type { SessionReport } from '../game/types';
import { IconCheck, IconClose, IconWrench } from './Icons';
import { useDialogFocus } from './useDialogFocus';

interface SettlementModalProps {
  report: SessionReport | null;
  onDismiss: () => void;
  onStopAndOpenUpgrades: () => void;
}

export function SettlementModal({
  report,
  onDismiss,
  onStopAndOpenUpgrades,
}: SettlementModalProps) {
  const panelRef = useDialogFocus<HTMLDivElement>(report != null);
  if (!report) return null;

  const handleBackdropKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      onDismiss();
    }
  };

  return (
    <div
      onClick={onDismiss}
      onKeyDown={handleBackdropKeyDown}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label={`第 ${report.sessionNumber} 場次結算報告`}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="hud-glass hud-modal-in w-full max-w-xl rounded-xl border border-[#2c423b] overflow-hidden outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#22342e]">
          <div>
            <div className="text-[11px] font-mono-nums tabular-nums text-[#8ba59b] tracking-wider">
              {report.venueName ?? '第一館 · 廢棄醫院'} · 第 {report.sessionNumber} 場次
            </div>
            <h2 className="text-lg font-semibold text-[#eef5f2] mt-0.5">
              {report.wasForcedStop ? '中途強制停工結算單' : '遊客離場結算單'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="關閉結算報告"
            className="hud-btn-press w-8 h-8 flex items-center justify-center rounded-md border border-[#2c423b] bg-[#121c19] hover:bg-[#1a2924] text-[#b4c8c0] transition-colors"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto console-scroll">
          {/* 3 Primary Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded border border-[#22342e] bg-[#101816] min-w-0">
              <div className="text-[11px] text-[#8ba59b]">本團滿意度</div>
              <div className="text-2xl font-bold font-mono-nums tabular-nums text-[#34d399] mt-0.5 whitespace-nowrap">
                {report.satisfaction}
                <span className="text-xs font-normal text-[#5e746c]">/100</span>
              </div>
            </div>
            <div className="p-3 rounded border border-[#22342e] bg-[#101816] min-w-0">
              <div className="text-[11px] text-[#8ba59b]">本場淨損益</div>
              <div
                className={`text-2xl font-bold font-mono-nums tabular-nums mt-0.5 whitespace-nowrap ${
                  report.netProfit >= 0 ? 'text-[#f59e0b]' : 'text-[#f87171]'
                }`}
              >
                {report.netProfit >= 0 ? `+$${report.netProfit}` : `-$${Math.abs(report.netProfit)}`}
              </div>
            </div>
            <div className="p-3 rounded border border-[#22342e] bg-[#101816] min-w-0">
              <div className="text-[11px] text-[#8ba59b]">口碑變動</div>
              <div
                className={`text-2xl font-bold font-mono-nums tabular-nums mt-0.5 whitespace-nowrap ${
                  report.reputationDelta >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                }`}
              >
                {report.reputationDelta >= 0 ? `+${report.reputationDelta}` : report.reputationDelta}
                <span className="text-xs font-normal text-[#8ba59b] ml-1">
                  ({report.reputationAfter})
                </span>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown Line */}
          <div className="text-xs font-mono-nums tabular-nums text-[#8ba59b] flex flex-wrap gap-x-3 gap-y-1 border-b border-[#22342e] pb-3">
            <span>入場 {report.groupSize} 人</span>
            <span>·</span>
            <span>停留 {report.durationSeconds} 秒</span>
            <span>·</span>
            <span>門票 +${report.ticketRevenue}</span>
            {report.souvenirRevenue > 0 && (
              <>
                <span>·</span>
                <span>周邊 +${report.souvenirRevenue}</span>
              </>
            )}
            {report.charterRevenue > 0 && (
              <>
                <span>·</span>
                <span>包場 +${report.charterRevenue}</span>
              </>
            )}
            {(report.franchiseRevenue ?? 0) > 0 && (
              <>
                <span>·</span>
                <span className="text-[#6ee7b7]">加盟權利金 +${report.franchiseRevenue}</span>
              </>
            )}
            <span>·</span>
            <span>保養 -${report.maintenanceCost}</span>
            {(report.staffSalaryCost ?? 0) > 0 && (
              <>
                <span>·</span>
                <span>薪資 -${report.staffSalaryCost}</span>
              </>
            )}
            {(report.marketingCost ?? 0) > 0 && (
              <>
                <span>·</span>
                <span>行銷 -${report.marketingCost}</span>
              </>
            )}
            {(report.loanPayment ?? 0) > 0 && (
              <>
                <span>·</span>
                <span>貸款 -${report.loanPayment}</span>
              </>
            )}
            {report.weatherAtRun && (
              <>
                <span>·</span>
                <span className="text-[#7dd3fc]">
                  {WEATHER_CATALOG.find((w) => w.id === report.weatherAtRun)?.label ?? report.weatherAtRun}
                </span>
              </>
            )}
            {(report.manualComboPeak ?? 0) >= 2 && (
              <>
                <span>·</span>
                <span className="text-[#fbbf24]">中控連擊 x{report.manualComboPeak}</span>
              </>
            )}
            {report.compensationCost > 0 && (
              <>
                <span>·</span>
                <span className="text-[#f87171]">退票補償 -${report.compensationCost}</span>
              </>
            )}
          </div>

          {/* v2.4 4-Axis Diagnostics Mini-Strip */}
          {report.diagnostics && (
            <div className="grid grid-cols-4 gap-2 text-[11px] font-mono-nums tabular-nums">
              <div className="p-2 rounded bg-[#101816] border border-[#22342e] text-center">
                <div className="text-[#8ba59b]">氛圍</div>
                <div className="text-[#34d399] font-semibold mt-0.5">{report.diagnostics.atmosphereScore}</div>
              </div>
              <div className="p-2 rounded bg-[#101816] border border-[#22342e] text-center">
                <div className="text-[#8ba59b]">驚嚇</div>
                <div className="text-[#f87171] font-semibold mt-0.5">{report.diagnostics.scareScore}</div>
              </div>
              <div className="p-2 rounded bg-[#101816] border border-[#22342e] text-center">
                <div className="text-[#8ba59b]">動線</div>
                <div className="text-[#fbbf24] font-semibold mt-0.5">{report.diagnostics.flowScore}</div>
              </div>
              <div className="p-2 rounded bg-[#101816] border border-[#22342e] text-center">
                <div className="text-[#8ba59b]">性價比</div>
                <div className="text-[#7dd3fc] font-semibold mt-0.5">{report.diagnostics.valueScore}</div>
              </div>
            </div>
          )}

          {/* Experience Diagnostics */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-[#8ba59b] shrink-0">卡關瓶頸</span>
              <span className="text-[#dce7e2] text-right min-w-0 truncate">{report.bottleneckRoom}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8ba59b] shrink-0">最受歡迎項目</span>
              <span className="text-[#6ee7b7] text-right min-w-0 truncate">{report.favoriteFeature}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#8ba59b] shrink-0">評價偏弱項目</span>
              <span className="text-[#fbbf24] text-right min-w-0 truncate">{report.weakestFeature}</span>
            </div>
          </div>

          {/* Guest Individual Highlights */}
          <div className="space-y-1.5 bg-[#101816] p-3.5 rounded border border-[#22342e]">
            <div className="text-[11px] font-semibold text-[#b4c8c0]">遊客個別反應摘錄</div>
            {(report.guestHighlights ?? []).length === 0 ? (
              <p className="text-xs text-[#5e746c] leading-relaxed">本場無特別反應記錄</p>
            ) : (
              (report.guestHighlights ?? []).map((line, i) => (
                <p key={`${report.sessionNumber}-${i}-${line}`} className="text-xs text-[#8ba59b] leading-relaxed">
                  {line}
                </p>
              ))
            )}
          </div>

          {/* Random / Discovery Event Notice if occurred */}
          {report.randomEvent && (
            <div className="p-3.5 rounded border border-[rgba(245,158,11,0.35)] bg-[#1a1811] space-y-1">
              <div className="text-xs font-semibold text-[#fbbf24]">{report.randomEvent.title}</div>
              <p className="text-xs text-[#d6c9aa] leading-relaxed">
                {report.randomEvent.description}
              </p>
              <div className="text-[11px] text-[#34d399] font-medium">
                {report.randomEvent.impactText}
              </div>
            </div>
          )}

          {/* System Upgrade Suggestion */}
          <div className="p-3.5 rounded border border-[rgba(52,211,153,0.35)] bg-[#183329] text-xs leading-relaxed text-[#dce7e2]">
            <span className="font-semibold text-[#6ee7b7]">系統升級建議：</span>
            {report.upgradeSuggestion}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onStopAndOpenUpgrades}
              className="hud-btn-press inline-flex items-center gap-1.5 px-5 py-2 rounded-md text-xs font-medium bg-[#121c19] hover:bg-[#1a2924] text-[#dce7e2] border border-[#2c423b] transition-colors whitespace-nowrap"
            >
              <IconWrench className="w-3.5 h-3.5" />
              <span>停工並前往升級樹</span>
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="hud-btn-press inline-flex items-center gap-1.5 px-5 py-2 rounded-md text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
            >
              <IconCheck className="w-3.5 h-3.5" />
              <span>確認並繼續營運</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
