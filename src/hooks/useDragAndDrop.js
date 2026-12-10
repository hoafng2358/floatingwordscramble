import { useState, useRef, useCallback } from 'react';

/**
 * Pointer-event-based multi-touch Drag & Drop hook.
 * Tracks pointerId explicitly so two players on an iPad/touchscreen can drag
 * their own word cards simultaneously without any conflict!
 */
export function useDragAndDrop({
  boardId,
  disabled = false,
  floatingAreaRef,
  sentenceAreaRef,
  onMoveToSentence,
  onMoveToFloating,
  onReorderSentence,
  onDragStartSound,
  onDropSound,
}) {
  const [dragState, setDragState] = useState(null);
  const activePointerRef = useRef(null);

  const handlePointerDown = useCallback(
    (e, word, source, sourceIndex = -1) => {
      if (disabled) return;
      // Only track one active pointer per player board
      if (activePointerRef.current !== null) return;

      e.stopPropagation();
      const target = e.currentTarget;
      const rect = target.getBoundingClientRect();

      try {
        target.setPointerCapture(e.pointerId);
      } catch (_) {}

      activePointerRef.current = e.pointerId;
      onDragStartSound?.();

      setDragState({
        pointerId: e.pointerId,
        word,
        source, // 'floating' | 'sentence'
        sourceIndex,
        startX: e.clientX,
        startY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
        moved: false,
      });
    },
    [disabled, onDragStartSound]
  );

  const handlePointerMove = useCallback((e) => {
    if (activePointerRef.current !== e.pointerId) return;
    setDragState((prev) => {
      if (!prev) return null;
      const dist = Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY);
      return {
        ...prev,
        currentX: e.clientX,
        currentY: e.clientY,
        moved: prev.moved || dist > 6,
      };
    });
  }, []);

  const handlePointerUp = useCallback(
    (e) => {
      if (activePointerRef.current !== e.pointerId) return;
      activePointerRef.current = null;

      setDragState((current) => {
        if (!current) return null;

        const { word, source, sourceIndex, moved } = current;
        const dropX = e.clientX;
        const dropY = e.clientY;

        const sentenceEl = sentenceAreaRef.current;
        const floatingEl = floatingAreaRef.current;

        const sRect = sentenceEl?.getBoundingClientRect();
        const fRect = floatingEl?.getBoundingClientRect();

        const isInsideSentence =
          sRect &&
          dropX >= sRect.left - 12 &&
          dropX <= sRect.right + 12 &&
          dropY >= sRect.top - 12 &&
          dropY <= sRect.bottom + 12;

        const isInsideFloating =
          fRect &&
          dropX >= fRect.left &&
          dropX <= fRect.right &&
          dropY >= fRect.top &&
          dropY <= fRect.bottom;

        // Calculate target insertion index inside Sentence Area
        const getSentenceInsertIndex = () => {
          if (!sentenceEl) return undefined;
          const slotEls = Array.from(
            sentenceEl.querySelectorAll(`[data-sentence-slot="${boardId}"]`)
          );
          if (slotEls.length === 0) return 0;

          for (let i = 0; i < slotEls.length; i++) {
            const r = slotEls[i].getBoundingClientRect();
            const midX = r.left + r.width / 2;
            const midY = r.top + r.height / 2;
            if (dropY < r.top - 6) return i;
            if (dropY <= r.bottom + 6 && dropX < midX) return i;
          }
          return slotEls.length;
        };

        // Tap shortcut (if user tapped without dragging)
        if (!moved) {
          onDropSound?.();
          if (source === 'floating') {
            onMoveToSentence(word);
          } else {
            onMoveToFloating(word);
          }
          return null;
        }

        if (source === 'floating') {
          if (isInsideSentence) {
            onDropSound?.();
            const insertIdx = getSentenceInsertIndex();
            onMoveToSentence(word, insertIdx);
          } else if (isInsideFloating && fRect) {
            // Reposition inside floating area
            const relX = Math.max(
              8,
              Math.min(fRect.width - current.width - 8, dropX - fRect.left - current.offsetX)
            );
            const relY = Math.max(
              8,
              Math.min(fRect.height - current.height - 8, dropY - fRect.top - current.offsetY)
            );
            onMoveToFloating(word, { x: relX, y: relY }, true);
          }
        } else if (source === 'sentence') {
          if (isInsideFloating && !isInsideSentence && fRect) {
            onDropSound?.();
            const relX = Math.max(
              8,
              Math.min(fRect.width - current.width - 8, dropX - fRect.left - current.offsetX)
            );
            const relY = Math.max(
              8,
              Math.min(fRect.height - current.height - 8, dropY - fRect.top - current.offsetY)
            );
            onMoveToFloating(word, { x: relX, y: relY }, false);
          } else if (isInsideSentence) {
            onDropSound?.();
            const targetIdx = getSentenceInsertIndex();
            if (targetIdx !== undefined && targetIdx !== sourceIndex) {
              onReorderSentence(sourceIndex, targetIdx);
            }
          }
        }

        return null;
      });
    },
    [
      boardId,
      floatingAreaRef,
      sentenceAreaRef,
      onMoveToSentence,
      onMoveToFloating,
      onReorderSentence,
      onDropSound,
    ]
  );

  return {
    dragState,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
