import React from 'react';
import { IconClose } from './Icons';
import { useDialogFocus } from './useDialogFocus';

interface HotkeyHelpModalProps {
  open: boolean;
  onClose: () => void;
}

const HOTKEYS: { keys: string; desc: string }[] = [
  { keys: 'K / Ctrl+K', desc: '開啟全域快速指令面板（搜尋場館、面板、技能與預設方案）' },
  { keys: 'Q / Z / X / C', desc: '即時施放四大導演戰術技能（跳電驚魂／乾冰迷霧／演員總動員／禮賓引導）' },
  { keys: 'G', desc: '釋放幻影交響「終章大合奏」（和弦能量滿 100% 時觸發 18 秒全館爆發）' },
  { keys: '點擊 3D 異象', desc: '直接捕獲場內發光靈異異常，獲得獎金並解鎖靈異檔案圖鑑' },
  { keys: '點擊 3D 遊客', desc: '開啟輕量遊客檢視卡，可精準驚嚇、對講安撫或鏡頭跟隨' },
  { keys: 'W A S D / 方向鍵', desc: '平移 3D 攝影機焦點' },
  { keys: '滑鼠左鍵拖曳 / 滾輪', desc: '旋轉與縮放 3D 場館視角' },
  { keys: 'H', desc: '切換禪意觀賞模式（收合／展開底部操控塢）' },
  { keys: 'T', desc: '開啟／關閉自動巡房鏡頭導覽' },
  { keys: 'R / E', desc: '一鍵救援迷航遊客 ／ 啟動領路員帶隊衝刺' },
  { keys: 'M', desc: '靜音／恢復程序化恐怖音景' },
  { keys: 'P / Esc', desc: '逐層關閉浮層（指令面板 → 抽屜 → 暫停選單）' },
];

export function HotkeyHelpModal({ open, onClose }: HotkeyHelpModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="快捷鍵速查表"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="hud-glass hud-modal-in w-full max-w-lg rounded-xl border border-[#2c423b] p-5 space-y-4 shadow-2xl focus:outline-none"
      >
        <div className="flex items-center justify-between border-b border-[#22342e] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#eef5f2]">導演中控快捷鍵速查表（v16.9）</h2>
            <p className="text-[11px] text-[#8ba59b] mt-0.5">善用鍵盤與 3D 點擊互動，以最清爽的畫面掌控九大主題館</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉快捷鍵速查表"
            className="p-1.5 rounded text-[#8ba59b] hover:text-[#eef5f2] hover:bg-[#182924]"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5 max-h-[60vh] overflow-y-auto console-scroll pr-1">
          {HOTKEYS.map((hk) => (
            <div
              key={hk.keys}
              className="flex items-center justify-between gap-3 rounded-lg bg-[#0f1715] border border-[#20322c] px-3 py-2"
            >
              <span className="text-xs text-[#dce7e2]">{hk.desc}</span>
              <kbd className="px-2 py-0.5 rounded bg-[#182924] border border-[#2c423b] text-[11px] font-mono-nums font-semibold text-[#6ee7b7] whitespace-nowrap shrink-0">
                {hk.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
