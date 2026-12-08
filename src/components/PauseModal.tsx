import React from 'react';
import { ACHIEVEMENTS, VENUE_META } from '../game/catalog';
import { computeBrandStarRating } from '../game/simulation';
import type { GameState } from '../game/types';
import { IconPlay, IconSave } from './Icons';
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
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="遊戲已暫停"
    >
      <div ref={panelRef} tabIndex={-1} className="hud-glass hud-modal-in w-full max-w-sm rounded-xl border border-[#2e483f] p-6 space-y-5 outline-none">
        <div className="space-y-1">
          <div className="text-[11px] font-mono-nums text-[#7fa194] tracking-wider">PAUSED</div>
          <h2 className="text-xl font-semibold text-[#eef5f2]">暫停經營</h2>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-2.5 rounded border border-[#1f302a] bg-[#111917]">
            <div className="text-[11px] text-[#7f988f]">現金</div>
            <div className="text-sm font-semibold font-mono-nums text-[#f59e0b] mt-0.5">
              ${Math.round(state.cash)}
            </div>
          </div>
          <div className="p-2.5 rounded border border-[#1f302a] bg-[#111917]">
            <div className="text-[11px] text-[#7f988f]">口碑</div>
            <div className="text-sm font-semibold font-mono-nums text-[#34d399] mt-0.5">
              {Math.round(state.reputation)}
            </div>
          </div>
          <div className="p-2.5 rounded border border-[#1f302a] bg-[#111917]">
            <div className="text-[11px] text-[#7f988f]">場次</div>
            <div className="text-sm font-semibold font-mono-nums text-[#e1ece7] mt-0.5">
              {state.sessionCount}
            </div>
          </div>
        </div>

        {/* v2.5 Career Stats Summary & Master Volume Slider */}
        <div className="p-3 rounded border border-[#1d2e28] bg-[#101816] space-y-2 text-[11px]">
          <div className="flex justify-between text-[#b5c9c0]">
            <span>品牌評等</span>
            <span className="text-[#fbbf24] font-semibold">{brand.title}</span>
          </div>
          <div className="flex justify-between text-[#9cb4ab] font-mono-nums">
            <span>累計營收 / 分館</span>
            <span>${Math.round(state.totalEarned).toLocaleString()} · {(state.unlockedVenues ?? ['hospital']).length}/{Object.keys(VENUE_META).length} 館</span>
          </div>
          <div className="flex justify-between text-[#9cb4ab] font-mono-nums">
            <span>會員 / 特許加盟 / 成就</span>
            <span>{state.loyaltyMembers ?? 0} 人 · {state.franchiseCount ?? 0} 店 · {(state.unlockedAchievements ?? []).length}/{ACHIEVEMENTS.length}</span>
          </div>
          <div className="pt-2 border-t border-[#1b2b25] space-y-1">
            <div className="flex justify-between text-[#8ba49b]">
              <span>主音量</span>
              <span className="font-mono-nums text-[#6ee7b7]">{Math.round(masterVolume * 100)}%</span>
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
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded text-sm font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] transition-colors"
          >
            <IconPlay className="w-4 h-4" />
            <span>繼續經營</span>
          </button>
          <button
            type="button"
            onClick={onOpenSaves}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded text-sm font-medium bg-[#15201d] hover:bg-[#1e2f2a] text-[#dce7e2] border border-[#263a33] transition-colors"
          >
            <IconSave className="w-4 h-4" />
            <span>開啟存檔管理</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full px-4 py-2 rounded text-xs font-medium text-[#95ada4] hover:text-[#eef5f2] transition-colors"
          >
            返回主標題畫面
          </button>
        </div>
      </div>
    </div>
  );
}
