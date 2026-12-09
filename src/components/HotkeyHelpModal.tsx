import React from 'react';
import { IconClose } from './Icons';
import { useDialogFocus } from './useDialogFocus';

interface HotkeyHelpModalProps {
  open: boolean;
  onClose: () => void;
}

const HOTKEY_ROWS = [
  { keys: 'F', desc: '立即觸發目前分館手動驚嚇機關（累積連擊加成）' },
  { keys: 'G', desc: '發送對講機語音提示（立即解除卡關客團）' },
  { keys: 'R', desc: '一鍵引導迷航／走錯岔路的遊客回到正確走廊' },
  { keys: 'E', desc: '啟動 10 秒大廳領路員帶隊衝刺加速' },
  { keys: 'V', desc: '智慧分流一鍵優化（自動救援迷航、切換瓶頸翼駐守並觸發衝刺）' },
  { keys: '0', desc: '瞬間切換至 CAM-00 臨街正門（檢視城外天氣與車流）' },
  { keys: '1 – 9', desc: '快速切換已解鎖的九座空間折疊主題館（含 08 廢棄天文觀測塔、09 廢棄遊樂園）' },
  { keys: '[ / ]', desc: '即時降速或加速模擬倍速（1x – 1024x 超維超頻）' },
  { keys: 'T', desc: '開啟或停止自動巡房鏡頭導覽（每 8 秒輪巡）' },
  { keys: 'WASD / 拖曳', desc: '平移與旋轉 3D 監控鏡頭視角（平板支援雙指縮放）' },
  { keys: 'H', desc: '收合或展開底部控制台（電影觀察模式）' },
  { keys: 'M', desc: '切換全局音效與分館環境音景靜音' },
  { keys: 'P / Esc', desc: '開啟暫停選單或關閉目前面板' },
  { keys: '?', desc: '開啟或關閉快捷鍵速查表' },
];

export function HotkeyHelpModal({ open, onClose }: HotkeyHelpModalProps) {
  const panelRef = useDialogFocus<HTMLDivElement>(open);
  if (!open) return null;

  const handleBackdropKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      onKeyDown={handleBackdropKeyDown}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(5, 9, 8, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="操作快捷鍵速查表"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="hud-glass hud-modal-in w-full max-w-md rounded-xl border border-[#2c423b] overflow-hidden outline-none"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#22342e]">
          <h2 className="text-base font-semibold text-[#eef5f2]">操作快捷鍵速查表</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉快捷鍵說明"
            className="hud-btn-press w-8 h-8 flex items-center justify-center rounded-md border border-[#2c423b] bg-[#121c19] hover:bg-[#1a2924] text-[#b4c8c0] transition-colors"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-2.5 max-h-[70vh] overflow-y-auto console-scroll">
          {HOTKEY_ROWS.map((row) => (
            <div
              key={row.keys}
              className="flex items-center justify-between gap-3 py-1.5 border-b border-[#22342e] last:border-b-0"
            >
              <kbd className="px-2 py-0.5 rounded bg-[#101816] border border-[#2c423b] text-[11px] font-mono-nums tabular-nums font-semibold text-[#6ee7b7] whitespace-nowrap">
                {row.keys}
              </kbd>
              <span className="text-xs text-[#dce7e2] text-right leading-relaxed min-w-0">{row.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
