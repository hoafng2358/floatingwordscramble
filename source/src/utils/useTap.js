import { useRef } from 'react';

/**
 * Browsers only send "click" for the first finger on screen. This also fires the
 * action for a second finger, so both students can press buttons at the same time.
 */
export function useTap(action) {
  const lastTouch = useRef(0);
  return {
    onPointerUp: (e) => {
      if (e.pointerType === 'mouse' || e.isPrimary) return;
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      lastTouch.current = Date.now();
      action?.();
    },
    onClick: () => {
      if (Date.now() - lastTouch.current > 500) action?.();
    },
  };
}
