import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Pointer-event drag & drop, one instance per player board.
 * The dragged card is moved straight on the DOM (no React re-render per move),
 * and each board only follows its own pointerId, so two students can drag at once.
 */
export function useDragAndDrop(options) {
  const [dragState, setDragState] = useState(null); // changes only on start / end
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const dragRef = useRef(null);
  const ghostNodeRef = useRef(null);

  const paintGhost = () => {
    const d = dragRef.current;
    const node = ghostNodeRef.current;
    if (!d || !node) return;
    node.style.transform = `translate3d(${d.x - d.offsetX}px, ${d.y - d.offsetY}px, 0) scale(1.1) rotate(2deg)`;
  };

  const ghostRef = useCallback((node) => {
    ghostNodeRef.current = node;
    paintGhost();
  }, []);

  const finishDrop = (d) => {
    const opts = optionsRef.current;
    // Ignore the drop if the board got locked or a new round replaced the card
    if (opts.disabled || !d.el.isConnected) return;
    const { word, source, sourceIndex, x, y, touch } = d;

    // Tap shortcut
    if (!d.moved) {
      opts.onDropSound?.();
      if (source === 'floating') opts.onMoveToSentence(word);
      else opts.onMoveToFloating(word);
      return;
    }

    const sentenceEl = opts.sentenceAreaRef.current;
    const sRect = sentenceEl?.getBoundingClientRect();
    const fRect = opts.floatingAreaRef.current?.getBoundingClientRect();
    const inside = (r, pad) =>
      r && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;

    // Generous drop zone so small fingers do not have to be precise
    const nearSentence = inside(sRect, source === 'floating' ? (touch ? 48 : 24) : 20);

    const floatingCoords = () => ({
      x: Math.max(8, Math.min(fRect.width - d.width - 8, x - fRect.left - d.offsetX)),
      y: Math.max(8, Math.min(fRect.height - d.height - 8, y - fRect.top - d.offsetY)),
    });

    if (nearSentence) {
      const slots = Array.from(
        sentenceEl.querySelectorAll(`[data-sentence-slot="${opts.boardId}"]`)
      );
      let index = slots.findIndex((slot) => {
        const r = slot.getBoundingClientRect();
        return y < r.top - 6 || (y <= r.bottom + 6 && x < r.left + r.width / 2);
      });
      if (index === -1) index = slots.length;

      opts.onDropSound?.();
      if (source === 'floating') opts.onMoveToSentence(word, index);
      else if (index !== sourceIndex) opts.onReorderSentence(sourceIndex, index);
    } else if (inside(fRect, 0)) {
      if (source === 'sentence') opts.onDropSound?.();
      opts.onMoveToFloating(word, floatingCoords(), source === 'floating');
    }
  };

  const handlersRef = useRef(null);
  if (!handlersRef.current) {
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      dragRef.current = null;
    };
    const move = (e) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      d.x = e.clientX;
      d.y = e.clientY;
      if (!d.moved && Math.hypot(d.x - d.startX, d.y - d.startY) > (d.touch ? 10 : 5)) {
        d.moved = true;
      }
      paintGhost();
    };
    const up = (e) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      move(e);
      stop();
      setDragState(null);
      finishDrop(d);
    };
    const cancel = (e) => {
      if (!dragRef.current || e.pointerId !== dragRef.current.pointerId) return;
      stop();
      setDragState(null);
    };
    handlersRef.current = { move, up, cancel, stop };
  }

  useEffect(() => handlersRef.current.stop, []);

  const handlePointerDown = useCallback((e, word, source, sourceIndex = -1) => {
    const opts = optionsRef.current;
    if (opts.disabled || dragRef.current || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();

    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      touch: e.pointerType !== 'mouse',
      el,
      word,
      source,
      sourceIndex,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      moved: false,
    };

    const { move, up, cancel } = handlersRef.current;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);

    opts.onDragStartSound?.();
    setDragState({ word });
  }, []);

  return { dragState, ghostRef, handlePointerDown };
}
