import React, { useEffect, useState } from 'react';
import type { SessionReport, VenueThemeId } from '../game/types';
import { IconClipboard, IconClose } from './Icons';

interface SettlementToastProps {
  report: SessionReport | null;
  /** Monotonic timestamp (ms) when this toast expires (createdAt + 10_000) */
  expiresAt: number;
  durationMs?: number;
  onInspect: (report: SessionReport) => void;
  onDismiss: () => void;
}

const VENUE_ACCENTS: Record<VenueThemeId, { dot: string; border: string; badge: string; shortLabel: string }> = {
  hospital: {
    dot: '#34d399',
    border: 'rgba(52, 211, 153, 0.42)',
    badge: '01 廢棄醫院',
    shortLabel: '第一館 · 廢棄醫院',
  },
  manor: {
    dot: '#f59e0b',
    border: 'rgba(245, 158, 11, 0.45)',
    badge: '02 古宅深院',
    shortLabel: '第二館 · 古宅深院',
  },
  lab: {
    dot: '#38bdf8',
    border: 'rgba(56, 189, 248, 0.45)',
    badge: '03 地下實驗室',
    shortLabel: '第三館 · 地下實驗室',
  },
  cinema: {
    dot: '#f43f5e',
    border: 'rgba(244, 63, 94, 0.45)',
    badge: '05 荒廢老戲院',
    shortLabel: '第五館 · 荒廢老戲院',
  },
  subway: {
    dot: '#0ea5e9',
    border: 'rgba(14, 165, 233, 0.45)',
    badge: '06 廢棄地鐵站',
    shortLabel: '第六館 · 廢棄地鐵站',
  },
  cruise: {
    dot: '#14b8a6',
    border: 'rgba(20, 184, 166, 0.45)',
    badge: '07 沉沒深海郵輪',
    shortLabel: '第七館 · 沉沒深海郵輪',
  },
  observatory: {
    dot: '#a78bfa',
    border: 'rgba(167, 139, 250, 0.45)',
    badge: '08 廢棄天文觀測塔',
    shortLabel: '第八館 · 廢棄天文觀測塔',
  },
  morgue: {
    dot: '#7dd3fc',
    border: 'rgba(125, 211, 252, 0.45)',
    badge: '04 停屍間高壓翼',
    shortLabel: '擴充翼 · 停屍間高壓翼',
  },
  amusement: {
    dot: '#d946ef',
    border: 'rgba(217, 70, 239, 0.45)',
    badge: '09 廢棄遊樂園',
    shortLabel: '第九館 · 廢棄遊樂園',
  },
};

export function SettlementToast({
  report,
  expiresAt,
  durationMs = 10000,
  onInspect,
  onDismiss,
}: SettlementToastProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, expiresAt - Date.now()),
  );

  useEffect(() => {
    if (!report) return;
    const tick = () => {
      setRemainingMs(Math.max(0, expiresAt - Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [report, expiresAt]);

  if (!report) return null;

  const theme: VenueThemeId = report.venueTheme ?? 'hospital';
  const accent = VENUE_ACCENTS[theme] ?? VENUE_ACCENTS.hospital;
  const isPositive = report.netProfit >= 0;
  const formattedAmount = isPositive
    ? `+$${report.netProfit.toLocaleString()}`
    : `-$${Math.abs(report.netProfit).toLocaleString()}`;
  const progressPct = Math.max(0, Math.min(100, (remainingMs / durationMs) * 100));
  const secondsLeft = Math.max(1, Math.ceil(remainingMs / 1000));
  const urgent = remainingMs <= 3000;
  const barColor = urgent ? '#f87171' : isPositive ? accent.dot : '#f87171';

  return (
    <div
      data-testid="settlement-toast"
      role="status"
      aria-live="polite"
      className="fixed top-[68px] left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-[calc(100vw-24px)]"
    >
      <div
        className="hud-glass hud-modal-in relative flex items-stretch overflow-hidden rounded-xl shadow-2xl"
        style={{
          backgroundColor: 'rgba(16, 24, 22, 0.92)',
          border: `1px solid ${accent.border}`,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.55)',
        }}
      >
        <button
          type="button"
          data-testid="settlement-toast-open"
          onClick={() => onInspect(report)}
          className="hud-btn-press flex items-center gap-3.5 px-4 py-2.5 text-left hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <span
            className="w-8 h-8 rounded flex items-center justify-center shrink-0"
            style={{
              backgroundColor: '#183329',
              color: accent.dot,
              border: `1px solid ${accent.border}`,
            }}
          >
            <IconClipboard className="w-4 h-4" />
          </span>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 min-w-0 text-[11px] text-[#8ba59b]">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: accent.dot }}
              />
              <span className="truncate min-w-0 font-medium text-[#dce7e2]">{accent.badge}</span>
              <span className="text-[#5e746c] shrink-0">·</span>
              <span className="font-mono-nums text-[#8ba59b] shrink-0">第 {report.sessionNumber} 場結算</span>
            </div>
            <div className="flex items-baseline gap-2.5 mt-0.5 min-w-0">
              <span
                data-testid="settlement-toast-amount"
                className={`text-lg font-bold font-mono-nums tabular-nums leading-none whitespace-nowrap shrink-0 ${
                  isPositive ? 'text-[#fbbf24]' : 'text-[#f87171]'
                }`}
              >
                {formattedAmount}
              </span>
              <span
                className={`text-[11px] truncate min-w-0 ${
                  urgent ? 'text-[#f87171]' : 'text-[#8ba59b]'
                }`}
              >
                點擊查看詳情（{secondsLeft}s）
              </span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="關閉結算通知"
          className="hud-btn-press px-2.5 flex items-center justify-center border-l border-[#22342e] text-[#8ba59b] hover:text-[#eef5f2] hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          <IconClose className="w-3.5 h-3.5" />
        </button>

        {/* 10-second shrinking auto-dismiss progress bar */}
        <div
          className="absolute bottom-0 left-0 h-[2px] transition-[width] duration-100 ease-linear"
          style={{
            width: `${progressPct}%`,
            backgroundColor: barColor,
          }}
        />
      </div>
    </div>
  );
}
