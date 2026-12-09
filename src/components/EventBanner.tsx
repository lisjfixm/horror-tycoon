import React from 'react';
import type { RandomEventNotice } from '../game/types';
import { IconClose } from './Icons';

interface EventBannerProps {
  banner: RandomEventNotice | null;
  onDismiss: () => void;
}

const TONE_MAP = {
  positive: {
    border: 'border-[rgba(52,211,153,0.45)]',
    bg: 'bg-[#183329]',
    dot: '#34d399',
  },
  negative: {
    border: 'border-[rgba(248,113,113,0.45)]',
    bg: 'bg-[#2a1515]',
    dot: '#f87171',
  },
  discovery: {
    border: 'border-[rgba(125,211,252,0.45)]',
    bg: 'bg-[#101816]',
    dot: '#7dd3fc',
  },
} as const;

type BannerTone = keyof typeof TONE_MAP;

export function EventBanner({ banner, onDismiss }: EventBannerProps) {
  if (!banner) return null;

  const tone: BannerTone =
    banner.tone === 'positive' ? 'positive' : banner.tone === 'negative' ? 'negative' : 'discovery';
  const toneStyle = TONE_MAP[tone];

  return (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-20 px-3 w-full max-w-lg pointer-events-none">
      <div
        role="status"
        className={`hud-glass hud-modal-in pointer-events-auto rounded-xl border px-3.5 py-2.5 shadow-xl flex items-start justify-between gap-3 ${toneStyle.border} ${toneStyle.bg}`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="w-2 h-2 rounded-full mt-1.5 shrink-0"
            style={{ backgroundColor: toneStyle.dot }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#eef5f2] truncate">{banner.title}</div>
            <div className="text-[11px] text-[#8ba59b] leading-snug mt-0.5 break-words">
              {banner.impactText}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="關閉事件通知"
          className="hud-btn-press p-1 rounded hover:bg-white/10 hover:text-[#eef5f2] text-[#8ba59b] shrink-0 transition-colors"
        >
          <IconClose className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
