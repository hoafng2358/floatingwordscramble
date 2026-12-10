import React from 'react';

export default function FloatingWord({
  word,
  registerRef,
  onPointerDown,
  isDragging,
  disabled,
  compact = false,
}) {
  return (
    <div
      ref={(el) => registerRef(word.id, el)}
      onPointerDown={(e) => onPointerDown(e, word, 'floating')}
      style={{
        backgroundColor: word.color.bg,
        borderColor: word.color.border,
        color: word.color.text,
        touchAction: 'none',
        opacity: isDragging ? 0.25 : 1,
      }}
      className={`word-card floating-card absolute top-0 left-0 select-none no-select-drag rounded-2xl border-b-4 font-body-custom font-bold shadow-toy-sm transition-shadow
        ${compact ? 'px-3 py-1.5 text-base md:text-lg' : 'px-4 py-2 text-lg md:text-xl'}
        ${disabled ? 'cursor-not-allowed opacity-85' : 'cursor-grab active:cursor-grabbing hover:brightness-105'}
      `}
    >
      {word.text}
    </div>
  );
}
