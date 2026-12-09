import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * 對話框焦點管理（輕量）：
 * - 開啟時把焦點移到面板內第一個可聚焦元素；若無可聚焦元素則聚焦面板本身。
 * - 卸載／關閉時把焦點還原到開啟前當下聚焦的元素。
 * - （本輪新增）Tab / Shift+Tab 在面板內第一／最後一個可聚焦元素間循環，避免焦點落到背景。
 *
 * 保留既有 role="dialog" / aria-modal 與各視覺樣式；既有焦點移入與卸載還原邏輯未更動，
 * 新增循環邏輯僅掛在獨立 effect 上。
 */
export function useDialogFocus<T extends HTMLElement>(active: boolean) {
  const panelRef = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (panel) {
      const focusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (focusable ?? panel).focus();
    }
    return () => {
      previouslyFocused?.focus?.();
    };
  }, [active]);

  // 新增：Tab 焦點循環陷阱（不改動上方移入／還原邏輯）
  useEffect(() => {
    if (!active) return;
    const panel = panelRef.current;
    if (!panel) return;

    const getFocusable = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
      );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusables = getFocusable();
      if (focusables.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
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

    panel.addEventListener('keydown', onKeyDown);
    return () => panel.removeEventListener('keydown', onKeyDown);
  }, [active]);

  return panelRef;
}
