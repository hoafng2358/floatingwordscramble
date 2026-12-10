import { useEffect, useRef } from 'react';

const SPEED_MULTIPLIERS = {
  slow: 0.45,
  normal: 1.0,
  fast: 1.85,
};

/**
 * Manages smooth, continuous floating motion & soft collision avoidance
 * directly on DOM nodes via requestAnimationFrame (60fps, zero React re-render overhead).
 */
export function useFloatingWords({
  words,
  containerRef,
  cardRefs,
  speedLevel = 'normal',
  draggingWordId = null,
  paused = false,
}) {
  const bodiesRef = useRef(new Map());
  const speedRef = useRef(SPEED_MULTIPLIERS[speedLevel] || 1.0);
  const draggingIdRef = useRef(draggingWordId);
  const pausedRef = useRef(paused);

  // Update speed multiplier immediately without resetting positions
  useEffect(() => {
    speedRef.current = SPEED_MULTIPLIERS[speedLevel] || 1.0;
  }, [speedLevel]);

  useEffect(() => {
    draggingIdRef.current = draggingWordId;
  }, [draggingWordId]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Initialize physics bodies whenever words list changes
  useEffect(() => {
    const container = containerRef.current;
    const rect = container
      ? container.getBoundingClientRect()
      : { width: 640, height: 280 };
    const areaW = Math.max(rect.width, 300);
    const areaH = Math.max(rect.height, 200);

    const activeIds = new Set(words.map((w) => w.id));

    // Remove bodies no longer in floating area
    for (const key of bodiesRef.current.keys()) {
      if (!activeIds.has(key)) {
        bodiesRef.current.delete(key);
      }
    }

    // Place new words in well-spaced grid slots with jitter
    const cols = Math.max(2, Math.min(4, Math.ceil(Math.sqrt(words.length * 1.4))));
    const rows = Math.max(1, Math.ceil(words.length / cols));
    const cellW = (areaW - 32) / cols;
    const cellH = (areaH - 24) / rows;

    words.forEach((word, idx) => {
      if (!bodiesRef.current.has(word.id)) {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const baseX = 16 + col * cellW + cellW * 0.15;
        const baseY = 12 + row * cellH + cellH * 0.15;

        const angle = Math.random() * Math.PI * 2;
        const baseSpeed = 38 + Math.random() * 22; // px per second at 1.0x

        bodiesRef.current.set(word.id, {
          x: Math.max(12, Math.min(areaW - 120, baseX + (Math.random() - 0.5) * 20)),
          y: Math.max(12, Math.min(areaH - 54, baseY + (Math.random() - 0.5) * 16)),
          vx: Math.cos(angle) * baseSpeed,
          vy: Math.sin(angle) * baseSpeed,
          phase: Math.random() * Math.PI * 2,
          w: 96,
          h: 44,
        });
      }
    });
  }, [words, containerRef]);

  useEffect(() => {
    let animId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const container = containerRef.current;
      if (container && !pausedRef.current) {
        const areaW = container.clientWidth;
        const areaH = container.clientHeight;
        const mult = speedRef.current;
        const bodies = bodiesRef.current;

        // Measure actual card dimensions
        for (const [id, body] of bodies.entries()) {
          const el = cardRefs.current.get(id);
          if (el) {
            body.w = el.offsetWidth || 96;
            body.h = el.offsetHeight || 44;
          }
        }

        // Update positions & gentle organic drift
        for (const [id, b] of bodies.entries()) {
          if (id === draggingIdRef.current) continue;

          b.phase += dt * 1.4 * mult;
          const swayX = Math.cos(b.phase) * 6 * mult;
          const swayY = Math.sin(b.phase * 1.2) * 6 * mult;

          b.x += (b.vx * mult + swayX) * dt;
          b.y += (b.vy * mult + swayY) * dt;

          const pad = 10;
          const maxX = Math.max(pad, areaW - b.w - pad);
          const maxY = Math.max(pad, areaH - b.h - pad);

          if (b.x < pad) {
            b.x = pad;
            b.vx = Math.abs(b.vx);
          } else if (b.x > maxX) {
            b.x = maxX;
            b.vx = -Math.abs(b.vx);
          }

          if (b.y < pad) {
            b.y = pad;
            b.vy = Math.abs(b.vy);
          } else if (b.y > maxY) {
            b.y = maxY;
            b.vy = -Math.abs(b.vy);
          }
        }

        // Soft elastic separation so cards don't overlap heavily
        const entries = Array.from(bodies.entries());
        const gap = 12;
        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const [idA, a] = entries[i];
            const [idB, b] = entries[j];
            if (idA === draggingIdRef.current || idB === draggingIdRef.current) continue;

            const cxA = a.x + a.w / 2;
            const cyA = a.y + a.h / 2;
            const cxB = b.x + b.w / 2;
            const cyB = b.y + b.h / 2;

            const dx = cxB - cxA;
            const dy = cyB - cyA;
            const minSepX = (a.w + b.w) / 2 + gap;
            const minSepY = (a.h + b.h) / 2 + gap;

            if (Math.abs(dx) < minSepX && Math.abs(dy) < minSepY) {
              const overlapX = minSepX - Math.abs(dx);
              const overlapY = minSepY - Math.abs(dy);

              if (overlapX < overlapY) {
                const sign = dx >= 0 ? 1 : -1;
                a.x -= sign * overlapX * 0.5;
                b.x += sign * overlapX * 0.5;
                const tmp = a.vx;
                a.vx = b.vx;
                b.vx = tmp;
              } else {
                const sign = dy >= 0 ? 1 : -1;
                a.y -= sign * overlapY * 0.5;
                b.y += sign * overlapY * 0.5;
                const tmp = a.vy;
                a.vy = b.vy;
                b.vy = tmp;
              }
            }
          }
        }

        // Apply GPU-accelerated transforms
        for (const [id, b] of bodies.entries()) {
          if (id === draggingIdRef.current) continue;
          const el = cardRefs.current.get(id);
          if (el) {
            const tilt = Math.sin(b.phase * 0.8) * 2.2;
            el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
          }
        }
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [containerRef, cardRefs]);

  const setBodyPosition = (wordId, x, y) => {
    const body = bodiesRef.current.get(wordId);
    if (body) {
      body.x = x;
      body.y = y;
    }
  };

  return { setBodyPosition };
}
