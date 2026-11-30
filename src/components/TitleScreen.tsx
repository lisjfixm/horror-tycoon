import React from 'react';
import { IconPlay, TitleEmblemSvg } from './Icons';

interface TitleScreenProps {
  hasAutoSave: boolean;
  onStartNew: () => void;
  onContinueAutoSave: () => void;
}

export function TitleScreen({
  hasAutoSave,
  onStartNew,
  onContinueAutoSave,
}: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between pointer-events-none p-8 md:p-14">
      {/* Subtle left-side scrim over negative space so title reads sharply against live 3D hospital */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, rgba(7, 11, 10, 0.86) 0%, rgba(7, 11, 10, 0.48) 44%, rgba(7, 11, 10, 0.08) 76%, rgba(7, 11, 10, 0.35) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top safe margin spacer */}
      <div className="relative z-10" />

      {/* Left-third Title Lockup & Primary CTA over calm negative space */}
      <div className="relative z-10 max-w-md pointer-events-auto space-y-6">
        <TitleEmblemSvg className="w-full max-w-[400px]" />

        <p className="text-sm md:text-[15px] leading-relaxed text-[#b5c7bf] max-w-sm">
          以空間折疊技術打造的多主題驚魂中轉大廳：遊客於總大廳登記領證、推開冷綠折疊門步入醫院長廊，您則從監控鏡頭觀察反應並於空檔施工升級。
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {hasAutoSave ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onContinueAutoSave}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-md bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] font-semibold text-sm tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399] whitespace-nowrap"
              >
                <IconPlay className="w-4 h-4" />
                <span>繼續經營（自動存檔）</span>
              </button>
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#121c19] hover:bg-[#1a2924] text-[#dce7e2] border border-[#2c423b] font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399] whitespace-nowrap"
              >
                <span>重新開館</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onStartNew}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-md bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e] font-semibold text-sm tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399] whitespace-nowrap"
            >
              <IconPlay className="w-4 h-4" />
              <span>開始經營第一館</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom safe-margin flat inline control hint */}
      <div className="relative z-10 flex items-center justify-between text-xs text-[#8ea59c] font-mono-nums">
        <span>Enter / Space 進入營運 · 拖曳旋轉視角 · WASD 平移鏡頭 · H 收合控制台 · P 暫停</span>
      </div>
    </div>
  );
}
