import React from 'react';
import type { GameState } from '../game/types';
import { IconPlay, IconSave } from './Icons';

interface PauseModalProps {
  state: GameState;
  onResume: () => void;
  onOpenSaves: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  state,
  onResume,
  onOpenSaves,
  onReturnTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="遊戲已暫停"
    >
      <div
        className="w-full max-w-sm rounded-md border border-[#2a3f38] p-6 shadow-2xl space-y-5"
        style={{ backgroundColor: '#0c1311' }}
      >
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
