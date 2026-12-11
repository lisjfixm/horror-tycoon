import React from 'react';
import { IconCrown, IconCube, IconPlay, IconSave, IconSpark, TitleEmblemSvg } from './Icons';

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
    <div className="fixed inset-0 z-30 flex flex-col justify-between pointer-events-none p-7 md:p-12">
      {/* Atmospheric left-side vignette so typography stays razor-sharp against the live 3D Grand Atelier */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 72% 48%, rgba(52, 211, 153, 0.05) 0%, transparent 45%), linear-gradient(108deg, rgba(6, 10, 9, 0.90) 0%, rgba(6, 10, 9, 0.56) 44%, rgba(6, 10, 9, 0.08) 76%, rgba(6, 10, 9, 0.38) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top safe margin status badge */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full hud-glass border border-[#34d399]/40 text-[11px] font-mono-nums text-[#a7f3d0] tracking-wide">
          <span className="w-2 h-2 rounded-full bg-[#34d399] hud-status-pulse shadow-[0_0_8px_#34d399]" aria-hidden="true" />
          <span>v16.9 · Grand Atelier</span>
          <span className="hud-pill-divider" aria-hidden="true" />
          <span className="text-[#fbbf24]">TEST BUILD · 全內容解鎖</span>
        </span>
      </div>

      {/* Left-third Title Lockup & Primary CTA over calm negative space */}
      <div className="relative z-10 max-w-[520px] pointer-events-auto hud-glass-elevated hud-modal-in rounded-2xl border border-[#325246]/80 p-6 md:p-8 space-y-5 max-h-full min-h-0 overflow-y-auto console-scroll">
        {/* Subtle brass corner filigree SVG accents */}
        <svg
          className="pointer-events-none absolute top-3 right-3 w-7 h-7 text-[#f5b942]/40"
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 2h22v22" />
          <path d="M12 6h10v10" opacity="0.65" />
        </svg>

        <TitleEmblemSvg className="w-full max-w-[390px]" />

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="hud-card rounded-lg px-2.5 py-2 flex items-center gap-2 text-[#a7f3d0]">
            <IconCube className="w-3.5 h-3.5 shrink-0 text-[#34d399]" />
            <span className="leading-tight font-medium">九館精雕 3D 建築</span>
          </div>
          <div className="hud-card-gold rounded-lg px-2.5 py-2 flex items-center gap-2 text-[#fde68a]">
            <IconCrown className="w-3.5 h-3.5 shrink-0 text-[#fbbf24]" />
            <span className="leading-tight font-medium">永夜慶典 · 傳奇階級</span>
          </div>
          <div className="hud-card rounded-lg px-2.5 py-2 flex items-center gap-2 text-[#bae6fd]">
            <IconSpark className="w-3.5 h-3.5 shrink-0 text-[#38bdf8]" />
            <span className="leading-tight font-medium">靈質超頻 · 裂隙首領</span>
          </div>
        </div>

        <p className="text-[13.5px] leading-relaxed text-[#d9e7e1]">
          統籌 A／B／C 三翼主通道與九大主題密室（含廢棄遊樂園與全館動態 3D 雕塑）、施放導演戰術技能與靈質超頻、舉辦永夜主題慶典並擊退裂隙首領，打造全球頂尖的驚魂娛樂帝國。
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {hasAutoSave ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onContinueAutoSave}
                className="hud-btn-press hud-cta-emerald inline-flex items-center gap-2.5 px-6 py-3 rounded-lg font-semibold text-sm tracking-wide whitespace-nowrap"
              >
                <IconPlay className="w-4 h-4" />
                <span>繼續經營（自動存檔）</span>
              </button>
              <button
                type="button"
                onClick={onStartNew}
                className="hud-btn-press inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#101c18]/90 hover:bg-[#192b25] hover:border-[#34d399]/55 text-[#dce7e2] border border-[#2f4a40] font-medium text-sm transition-colors whitespace-nowrap"
              >
                <span>重新開局（全解鎖）</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onStartNew}
              className="hud-btn-press hud-cta-emerald inline-flex items-center gap-2.5 px-6 py-3 rounded-lg font-semibold text-sm tracking-wide whitespace-nowrap"
            >
              <IconPlay className="w-4 h-4" />
              <span>進入全解鎖測試版</span>
            </button>
          )}
        </div>

        {!hasAutoSave && (
          <p className="inline-flex items-center gap-1.5 text-[11px] leading-relaxed text-[#8ba59b]">
            <IconSave className="w-3.5 h-3.5 text-[#34d399]/80" />
            <span>尚無自動存檔，將從第一館重新開始</span>
          </p>
        )}
      </div>

      {/* Bottom safe-margin sleek shortcut strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[11.5px] leading-relaxed text-[#94b0a5] font-mono-nums">
        <span className="px-3 py-1 rounded-full hud-glass border border-[#284037]/70">
          Enter 進入營運 · K 指令面板 · Q/Z/X/C 導演技能 · 點擊 3D 遊客/異象互動 · H 禪意模式 · P 暫停
        </span>
      </div>
    </div>
  );
}
