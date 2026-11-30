import React from 'react';
import type { SessionReport } from '../game/types';
import { IconCheck, IconClose, IconWrench } from './Icons';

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
  if (!report) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.75)' }}
      role="dialog"
      aria-modal="true"
      aria-label={`第 ${report.sessionNumber} 場次結算報告`}
    >
      <div
        className="w-full max-w-xl rounded-md border border-[#2d443c] shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#0c1311' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f302a]">
          <div>
            <div className="text-[11px] font-mono-nums text-[#7ea194] tracking-wider">
              SESSION REPORT · 第 {report.sessionNumber} 場次
            </div>
            <h2 className="text-lg font-semibold text-[#eef5f2] mt-0.5">
              {report.wasForcedStop ? '中途強制停工結算單' : '遊客離場結算單'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="關閉結算報告"
            className="w-8 h-8 flex items-center justify-center rounded bg-[#14201c] hover:bg-[#1e2f2a] text-[#b4c8c0]"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* 3 Primary Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded border border-[#1f302a] bg-[#111917]">
              <div className="text-[11px] text-[#839b92]">本團滿意度</div>
              <div className="text-2xl font-bold font-mono-nums text-[#34d399] mt-0.5">
                {report.satisfaction}
                <span className="text-xs font-normal text-[#6f8980]">/100</span>
              </div>
            </div>
            <div className="p-3 rounded border border-[#1f302a] bg-[#111917]">
              <div className="text-[11px] text-[#839b92]">本場淨損益</div>
              <div
                className={`text-2xl font-bold font-mono-nums mt-0.5 ${
                  report.netProfit >= 0 ? 'text-[#f59e0b]' : 'text-[#f87171]'
                }`}
              >
                {report.netProfit >= 0 ? `+$${report.netProfit}` : `-$${Math.abs(report.netProfit)}`}
              </div>
            </div>
            <div className="p-3 rounded border border-[#1f302a] bg-[#111917]">
              <div className="text-[11px] text-[#839b92]">口碑變動</div>
              <div
                className={`text-2xl font-bold font-mono-nums mt-0.5 ${
                  report.reputationDelta >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                }`}
              >
                {report.reputationDelta >= 0 ? `+${report.reputationDelta}` : report.reputationDelta}
                <span className="text-xs font-normal text-[#839b92] ml-1">
                  ({report.reputationAfter})
                </span>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown Line */}
          <div className="text-xs font-mono-nums text-[#9eb4ab] flex flex-wrap gap-x-3 gap-y-1 border-b border-[#1c2b26] pb-3">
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
            <span>·</span>
            <span>保養 -${report.maintenanceCost}</span>
            {report.compensationCost > 0 && (
              <>
                <span>·</span>
                <span className="text-[#f87171]">退票補償 -${report.compensationCost}</span>
              </>
            )}
          </div>

          {/* Experience Diagnostics */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-[#7f988f] shrink-0">卡關瓶頸</span>
              <span className="text-[#e1ece7] text-right">{report.bottleneckRoom}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#7f988f] shrink-0">最受歡迎項目</span>
              <span className="text-[#6ee7b7] text-right">{report.favoriteFeature}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#7f988f] shrink-0">評價偏弱項目</span>
              <span className="text-[#fbbf24] text-right">{report.weakestFeature}</span>
            </div>
          </div>

          {/* Guest Individual Highlights */}
          <div className="space-y-1.5 bg-[#101816] p-3.5 rounded border border-[#1d2d28]">
            <div className="text-[11px] font-semibold text-[#b4c8c0]">遊客個別反應摘錄</div>
            {report.guestHighlights.map((line, i) => (
              <p key={i} className="text-xs text-[#9eb4ab] leading-relaxed">
                {line}
              </p>
            ))}
          </div>

          {/* Random / Discovery Event Notice if occurred */}
          {report.randomEvent && (
            <div className="p-3.5 rounded border border-[#5e4620] bg-[#1a160d] space-y-1">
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
          <div className="p-3.5 rounded border border-[#24463b] bg-[#0f1d18] text-xs leading-relaxed text-[#c6ded5]">
            <span className="font-semibold text-[#6ee7b7]">系統升級建議：</span>
            {report.upgradeSuggestion}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onStopAndOpenUpgrades}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-medium bg-[#182722] hover:bg-[#22362f] text-[#e1ece7] border border-[#2d453d] transition-colors whitespace-nowrap"
            >
              <IconWrench className="w-3.5 h-3.5" />
              <span>停工並前往升級樹</span>
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors whitespace-nowrap"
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
