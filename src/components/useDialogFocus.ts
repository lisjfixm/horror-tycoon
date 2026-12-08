import { useEffect, useRef } from 'react';

/**
 * 對話框焦點管理（輕量、不攔截 Tab 循環）：
 * - 開啟時把焦點移到面板內第一個可聚焦元素；若無可聚焦元素則聚焦面板本身。
 * - 卸載／關閉時把焦點還原到開啟前當下聚焦的元素。
 *
 * 保留既有 role="dialog" / aria-modal 與各視覺樣式；此 hook 只處理焦點移入與還原，
 * 不做焦點陷阱（Tab 循環）與 backdrop 點擊關閉，避免改變既有鍵盤與滑鼠行為。
 */
export function useDialogFocus<T extends HTMLElement>(active: boolean) {
  const panelRef = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (panel) {
      const focusable = panel.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      (focusable ?? panel).focus();
    }
    return () => {
      previouslyFocused?.focus?.();
    };
  }, [active]);

  return panelRef;
}
