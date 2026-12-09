import React, { useEffect, useRef } from 'react';
import type { InteractiveEventPrompt } from '../game/types';
import { IconAlert } from './Icons';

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

  // Tab 焦點循環陷阱：方案 A／B 兩顆按鈕間循環，焦點不落到背景（強制選擇模態，不補 backdrop 點擊與 Esc 關閉）
  const handleRootKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const panel = e.currentTarget;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => !el.hasAttribute('disabled'));
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = document.activeElement as HTMLElement | null;
    if (!activeEl || !panel.contains(activeEl)) {
      e.preventDefault();
      first.focus();
      return;
    }
    if (e.shiftKey && activeEl === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && activeEl === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!prompt) return null;

  return (
    <div
      onKeyDown={handleRootKeyDown}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label={prompt.title}
    >
      <div
        className="hud-glass hud-modal-in w-full max-w-xl rounded-xl border border-[rgba(245,158,11,0.4)] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#22342e] flex items-center gap-3">
          <span
            className="w-8 h-8 rounded flex items-center justify-center bg-[#1a1811] border border-[rgba(245,158,11,0.4)] text-[#fbbf24] shrink-0"
            aria-hidden="true"
          >
            <IconAlert className="w-4 h-4" />
          </span>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#f59e0b] font-semibold">
              突發經營決策
            </div>
            <h2 className="text-base font-semibold text-[#eef5f2] mt-0.5">{prompt.title}</h2>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto console-scroll">
          <p className="text-xs leading-relaxed text-[#dce7e2]">{prompt.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              ref={optionARef}
              type="button"
              onClick={() => onChoose('a')}
              className="hud-btn-press text-left p-4 rounded-md border border-[rgba(52,211,153,0.35)] bg-[#183329] hover:bg-[#1a2924] hover:border-[#34d399]/70 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-nums tabular-nums text-[#34d399] font-semibold">方案 A</div>
                  <div className="text-sm font-semibold text-[#eef5f2] mt-0.5">
                    {prompt.optionA.label}
                  </div>
                </div>
                <kbd className="shrink-0 px-1.5 py-0.5 rounded border border-[rgba(52,211,153,0.45)] bg-[#101816] font-mono-nums text-[10px] font-semibold text-[#6ee7b7]">
                  A
                </kbd>
              </div>
              <div className="text-[11px] text-[#8ba59b] leading-relaxed">
                {prompt.optionA.summary}
              </div>
            </button>

            <button
              ref={optionBRef}
              type="button"
              onClick={() => onChoose('b')}
              className="hud-btn-press text-left p-4 rounded-md border border-[rgba(245,158,11,0.3)] bg-[#1a1811] hover:bg-[#262216] hover:border-[#f59e0b]/70 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-nums tabular-nums text-[#f59e0b] font-semibold">方案 B</div>
                  <div className="text-sm font-semibold text-[#eef5f2] mt-0.5">
                    {prompt.optionB.label}
                  </div>
                </div>
                <kbd className="shrink-0 px-1.5 py-0.5 rounded border border-[rgba(245,158,11,0.45)] bg-[#101816] font-mono-nums text-[10px] font-semibold text-[#fbbf24]">
                  B
                </kbd>
              </div>
              <div className="text-[11px] text-[#d6c9aa] leading-relaxed">
                {prompt.optionB.summary}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
