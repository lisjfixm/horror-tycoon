import React from 'react';
import type { RandomEventNotice } from '../game/types';
import { IconClose } from './Icons';

interface EventBannerProps {
  banner: RandomEventNotice | null;
  onDismiss: () => void;
}

export function EventBanner({ banner, onDismiss }: EventBannerProps) {
  if (!banner) return null;

  const toneStyle =
    banner.tone === 'positive'
      ? 'border-[#34d399]/60 bg-[#0d1f19] text-[#a7f3d0]'
      : banner.tone === 'negative'
        ? 'border-[#f87171]/60 bg-[#221212] text-[#fecaca]'
        : 'border-[#f59e0b]/60 bg-[#1d170d] text-[#fde68a]';

  const dotColor =
    banner.tone === 'positive'
      ? '#34d399'
      : banner.tone === 'negative'
        ? '#f87171'
        : '#f59e0b';

  return (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-20 px-3 w-full max-w-lg pointer-events-none">
      <div
        role="status"
        className={`hud-glass hud-modal-in pointer-events-auto rounded-xl border px-3.5 py-2.5 shadow-xl flex items-start justify-between gap-3 ${toneStyle}`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="w-2 h-2 rounded-full mt-1.5 shrink-0"
            style={{ backgroundColor: dotColor }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#eef5f2] truncate">{banner.title}</div>
            <div className="text-[11px] opacity-90 leading-snug mt-0.5">{banner.impactText}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="關閉事件通知"
          className="p-1 rounded hover:bg-white/10 text-[#b4c8c0] shrink-0 transition-colors"
        >
          <IconClose className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
