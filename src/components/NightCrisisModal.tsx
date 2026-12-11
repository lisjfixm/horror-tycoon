import React, { useEffect } from 'react';
import type { ActiveNightCrisis } from '../game/v16_4Systems';
import { getNightCrisisDef } from '../game/v16_4Systems';
import { IconAlert, IconClose } from './Icons';

interface NightCrisisModalProps {
  activeCrisis: ActiveNightCrisis | null;
  cash: number;
  onResolve: (optionId: string) => void;
  onDefer: () => void;
}

export function NightCrisisModal({ activeCrisis, cash, onResolve, onDefer }: NightCrisisModalProps) {
  const def = activeCrisis ? getNightCrisisDef(activeCrisis.crisisId) : undefined;

  useEffect(() => {
    if (!activeCrisis || !def) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onDefer();
        return;
      }
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < def.options.length) {
        const opt = def.options[idx];
        const canAfford = opt.cashDelta >= 0 || cash >= Math.abs(opt.cashDelta);
        if (canAfford) {
          e.preventDefault();
          e.stopPropagation();
          onResolve(opt.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeCrisis, def, cash, onResolve, onDefer]);

  if (!activeCrisis || !def) return null;

  const pct = Math.max(0, Math.min(100, Math.round((activeCrisis.remainingSec / 40) * 100)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`午夜危機：${def.title}`}
      data-testid="night-crisis-modal"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#2d4a40] bg-[#0b1311]/95 shadow-2xl overflow-hidden">
        {/* Top accent strip */}
        <div className="h-1 w-full bg-[#13201c]">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: def.accentHex }}
          />
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  borderColor: `${def.accentHex}66`,
                  backgroundColor: `${def.accentHex}1a`,
                  color: def.accentHex,
                }}
              >
                <IconAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-mono-nums tracking-wider text-[#9db6ac]">
                  {def.subtitle} · 剩餘 {Math.ceil(activeCrisis.remainingSec)}s
                </div>
                <h2 className="text-lg font-bold text-[#f0f6f3] mt-0.5">{def.title}</h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onDefer}
              title="稍後決策（保留於頂部提示膠囊）"
              className="p-1.5 rounded-lg text-[#8ba59b] hover:text-[#f0f6f3] hover:bg-[#162621] transition"
            >
              <IconClose className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-[#c8dbd3] leading-relaxed">{def.description}</p>

          <div className="space-y-2.5">
            {def.options.map((opt, idx) => {
              const cost = opt.cashDelta < 0 ? Math.abs(opt.cashDelta) : 0;
              const disabled = cost > cash;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onResolve(opt.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition ${
                    disabled
                      ? 'border-[#1d2c27] bg-[#0d1614]/60 opacity-50 cursor-not-allowed'
                      : 'border-[#253b34] bg-[#101c19] hover:border-[#34d399]/70 hover:bg-[#142520] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-mono-nums font-semibold bg-[#182924] text-[#34d399] border border-[#2a463d]">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#f0f6f3]">{opt.label}</span>
                    </div>
                    {opt.isSafeDefault && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#142b23] text-[#6ee7b7] border border-[#234d3f]">
                        穩健方案
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#95b0a5] mt-1.5 pl-7">{opt.hint}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#7a968b] pt-1">
            <span>快捷鍵：按 1–{def.options.length} 立即執行 · Esc 暫時收合</span>
            <span>逾時將自動採取穩健方案</span>
          </div>
        </div>
      </div>
    </div>
  );
}
