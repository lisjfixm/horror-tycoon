import React, { useEffect, useRef } from 'react';
import type { InteractiveEventPrompt } from '../game/types';

interface EventDecisionModalProps {
  prompt: InteractiveEventPrompt | null;
  onChoose: (choice: 'a' | 'b') => void;
}

export function EventDecisionModal({ prompt, onChoose }: EventDecisionModalProps) {
  const optionARef = useRef<HTMLButtonElement | null>(null);
  const optionBRef = useRef<HTMLButtonElement | null>(null);

  // m-19: 方案 A／B 鍵盤快捷鍵，Enter 預設觸發方案 A（焦點在 B 時交由原生 click）
  useEffect(() => {
    if (!prompt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const lower = e.key.toLowerCase();
      if (lower === 'a') {
        e.preventDefault();
        onChoose('a');
      } else if (lower === 'b') {
        e.preventDefault();
        onChoose('b');
      } else if (e.key === 'Enter' && document.activeElement !== optionBRef.current) {
        e.preventDefault();
        onChoose('a');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [prompt, onChoose]);

  useEffect(() => {
    optionARef.current?.focus();
  }, [prompt]);

  if (!prompt) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label={prompt.title}
    >
      <div
        className="hud-glass hud-modal-in w-full max-w-xl rounded-xl border border-[#b47c24]/70 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#22342e] flex items-center gap-3">
          <span
            className="w-8 h-8 rounded flex items-center justify-center bg-[#2a2110] border border-[#b47c24]/60 text-[#fbbf24] shrink-0"
            aria-hidden="true"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#f59e0b] font-semibold">
              突發經營決策
            </div>
            <h2 className="text-base font-semibold text-[#eef5f2] mt-0.5">{prompt.title}</h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-xs leading-relaxed text-[#b7cbc2]">{prompt.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              ref={optionARef}
              type="button"
              onClick={() => onChoose('a')}
              className="text-left p-4 rounded border border-[#2a4a3f] bg-[#12221d] hover:bg-[#193029] hover:border-[#34d399]/70 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-[10px] font-mono-nums text-[#34d399] font-semibold">方案 A</div>
                <div className="text-sm font-semibold text-[#eef5f2] mt-0.5">
                  {prompt.optionA.label}
                </div>
              </div>
              <div className="text-[11px] text-[#9ac2b2] leading-relaxed">
                {prompt.optionA.summary}
              </div>
            </button>

            <button
              ref={optionBRef}
              type="button"
              onClick={() => onChoose('b')}
              className="text-left p-4 rounded border border-[#3a3423] bg-[#1a1811] hover:bg-[#262216] hover:border-[#f59e0b]/70 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-[10px] font-mono-nums text-[#f59e0b] font-semibold">方案 B</div>
                <div className="text-sm font-semibold text-[#eef5f2] mt-0.5">
                  {prompt.optionB.label}
                </div>
              </div>
              <div className="text-[11px] text-[#cbbd9c] leading-relaxed">
                {prompt.optionB.summary}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
