import React, { useRef } from 'react';
import { useFloatingWords } from '../hooks/useFloatingWords';
import FloatingWord from './FloatingWord';
import { Sparkles } from 'lucide-react';

export default function FloatingArea({
  words,
  speedLevel,
  draggingWordId,
  onPointerDown,
  disabled,
  compact = false,
  areaRef,
  registerSetPosition,
}) {
  const cardRefs = useRef(new Map());

  const registerRef = (id, el) => {
    if (el) {
      cardRefs.current.set(id, el);
    } else {
      cardRefs.current.delete(id);
    }
  };

  const { setBodyPosition } = useFloatingWords({
    words,
    containerRef: areaRef,
    cardRefs,
    speedLevel,
    draggingWordId,
    paused: disabled,
  });

  if (registerSetPosition) {
    registerSetPosition.current = setBodyPosition;
  }

  return (
    <div
      ref={areaRef}
      className={`play-area relative w-full overflow-hidden rounded-3xl border-4 border-white/90 bg-gradient-to-b from-[#DDF4FF]/90 via-[#EAF9FF]/90 to-[#D9F9D4]/80 shadow-inner transition-all
        ${compact ? 'h-[230px] sm:h-[260px]' : 'h-[260px] sm:h-[310px] md:h-[340px]'}
      `}
    >
      {/* Subtle Sky-to-Grass decorative horizon line inside playfield */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-6 bg-[#9BE870]/45 rounded-b-2xl" />

      {words.length === 0 ? (
        <div className="h-full w-full flex flex-col items-center justify-center text-sky-700/70 gap-1.5 px-4 text-center">
          <Sparkles className="w-7 h-7 text-amber-400" />
          <p className="font-bold text-base md:text-lg">All words moved to the Sentence Area!</p>
          <p className="text-xs md:text-sm opacity-80">Click Check Answer or drag words back here to adjust.</p>
        </div>
      ) : (
        words.map((word) => (
          <FloatingWord
            key={word.id}
            word={word}
            registerRef={registerRef}
            onPointerDown={onPointerDown}
            isDragging={draggingWordId === word.id}
            disabled={disabled}
            compact={compact}
          />
        ))
      )}
    </div>
  );
}
