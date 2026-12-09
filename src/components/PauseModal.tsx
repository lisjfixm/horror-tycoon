import React from 'react';
import { ACHIEVEMENTS, VENUE_META } from '../game/catalog';
import { computeBrandStarRating } from '../game/simulation';
import type { GameState } from '../game/types';
import { IconPlay, IconSave, IconVolumeOn, IconVolumeOff } from './Icons';
import { useDialogFocus } from './useDialogFocus';

interface PauseModalProps {
  state: GameState;
  onResume: () => void;
  onOpenSaves: () => void;
  onReturnTitle: () => void;
  masterVolume: number;
  onChangeVolume: (v: number) => void;
}

export function PauseModal({
  state,
  onResume,
  onOpenSaves,
  onReturnTitle,
  masterVolume,
  onChangeVolume,
}: PauseModalProps) {
  const brand = computeBrandStarRating(state);
  const panelRef = useDialogFocus<HTMLDivElement>(true);
  const VolumeIcon = masterVolume <= 0 ? IconVolumeOff : IconVolumeOn;

  const handleBackdropKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      onResume();
    }
  };

  return (
    <div
      onClick={onResume}
      onKeyDown={handleBackdropKeyDown}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="遊戲已暫停"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="hud-glass hud-modal-in w-full max-w-sm rounded-xl border border-[#2c423b] p-6 space-y-5 outline-none max-h-[88vh] overflow-y-auto console-scroll"
      >
        <div className="space-y-1">
          <div className="text-[11px] font-mono-nums text-[#8ba59b] tracking-wider">PAUSED</div>
          <h2 className="text-xl font-semibold text-[#eef5f2]">暫停經營</h2>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-2.5 rounded border border-[#22342e] bg-[#101816]">
            <div className="text-[11px] text-[#8ba59b]">現金</div>
            <div className="text-sm font-semibold font-mono-nums tabular-nums text-[#f59e0b] mt-0.5 whitespace-nowrap">
              ${Math.round(state.cash)}
            </div>
          </div>
          <div className="p-2.5 rounded border border-[#22342e] bg-[#101816]">
            <div className="text-[11px] text-[#8ba59b]">口碑</div>
            <div className="text-sm font-semibold font-mono-nums tabular-nums text-[#34d399] mt-0.5 whitespace-nowrap">
              {Math.round(state.reputation)}
            </div>
          </div>
          <div className="p-2.5 rounded border border-[#22342e] bg-[#101816]">
            <div className="text-[11px] text-[#8ba59b]">場次</div>
            <div className="text-sm font-semibold font-mono-nums tabular-nums text-[#dce7e2] mt-0.5 whitespace-nowrap">
              {state.sessionCount ?? 0}
            </div>
          </div>
        </div>

        {/* v2.5 Career Stats Summary & Master Volume Slider */}
        <div className="p-3 rounded border border-[#22342e] bg-[#101816] space-y-2 text-[11px]">
          <div className="flex justify-between gap-3">
            <span className="text-[#dce7e2] shrink-0">品牌評等</span>
            <span className="text-[#fbbf24] font-semibold whitespace-nowrap min-w-0">{brand.title}</span>
          </div>
          <div className="flex justify-between gap-3 text-[#8ba59b] font-mono-nums">
            <span className="shrink-0">累計營收 / 分館</span>
            <span className="min-w-0 text-right">${Math.round(state.totalEarned ?? 0).toLocaleString()} · {(state.unlockedVenues ?? ['hospital']).length}/{Object.keys(VENUE_META).length} 館</span>
          </div>
          <div className="flex justify-between gap-3 text-[#8ba59b] font-mono-nums">
            <span className="shrink-0">會員 / 特許加盟 / 成就</span>
            <span className="min-w-0 text-right">{state.loyaltyMembers ?? 0} 人 · {state.franchiseCount ?? 0} 店 · {(state.unlockedAchievements ?? []).length}/{ACHIEVEMENTS.length}</span>
          </div>
          <div className="pt-2 border-t border-[#22342e] space-y-1">
            <div className="flex items-center justify-between text-[#8ba59b]">
              <span className="inline-flex items-center gap-1.5">
                <VolumeIcon className="w-3.5 h-3.5" />
                主音量
              </span>
              <span className="font-mono-nums tabular-nums text-[#6ee7b7]">{Math.round(masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(masterVolume * 100)}
              aria-label="調整主音量"
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              className="w-full accent-[#34d399]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="hud-btn-press w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md text-sm font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors"
          >
            <IconPlay className="w-4 h-4" />
            <span>繼續經營</span>
          </button>
          <button
            type="button"
            onClick={onOpenSaves}
            className="hud-btn-press w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium bg-[#121c19] hover:bg-[#1a2924] text-[#dce7e2] border border-[#2c423b] transition-colors"
          >
            <IconSave className="w-4 h-4" />
            <span>開啟存檔管理</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="hud-btn-press w-full px-4 py-2 rounded-md text-xs font-medium text-[#8ba59b] hover:text-[#eef5f2] transition-colors"
          >
            返回主標題畫面
          </button>
        </div>
      </div>
    </div>
  );
}
