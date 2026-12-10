import React from 'react';
import { RotateCcw } from 'lucide-react';

export default function SentenceArea({
  boardId,
  arrangedWords,
  onPointerDown,
  onReturnWord,
  sentenceAreaRef,
  disabled,
  feedbackStatus, // 'idle' | 'correct' | 'wrong'
  compact = false,
}) {
  let borderStyle = 'border-amber-300 bg-white/95';
  if (feedbackStatus === 'correct') {
    borderStyle = 'border-emerald-400 bg-emerald-50/95 ring-4 ring-emerald-200';
  } else if (feedbackStatus === 'wrong') {
    borderStyle = 'border-rose-400 bg-rose-50/95 ring-4 ring-rose-200';
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
          Sentence Area ({arrangedWords.length} {arrangedWords.length === 1 ? 'word' : 'words'})
        </span>
        <span className="text-xs text-slate-500 hidden sm:inline">
          Drag to reorder • Tap or drag up to return
        </span>
      </div>

      <div
        ref={sentenceAreaRef}
        className={`w-full rounded-3xl border-4 border-dashed p-3 transition-all shadow-toy-sm overflow-y-auto
          ${compact ? 'min-h-[96px] max-h-[155px]' : 'min-h-[108px] max-h-[180px]'}
          ${borderStyle}
        `}
      >
        {arrangedWords.length === 0 ? (
          <div className="h-full min-h-[72px] flex items-center justify-center text-slate-400 font-semibold text-sm sm:text-base text-center px-2">
            Drag or tap floating word cards above to build your sentence here!
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {arrangedWords.map((word, index) => (
              <div
                key={word.id}
                data-sentence-slot={boardId}
                onPointerDown={(e) => onPointerDown(e, word, 'sentence', index)}
                style={{
                  backgroundColor: word.color.bg,
                  borderColor: word.color.border,
                  color: word.color.text,
                  touchAction: 'none',
                }}
                className={`group relative select-none no-select-drag rounded-2xl border-b-4 font-body-custom font-bold shadow-toy-sm flex items-center gap-1.5 transition-transform
                  ${compact ? 'px-3 py-1.5 text-base' : 'px-3.5 py-2 text-lg md:text-xl'}
                  ${disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing hover:-translate-y-0.5'}
                `}
              >
                <span>{word.text}</span>
                {!disabled && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onReturnWord(word)}
                    title="Return to floating area"
                    className="ml-0.5 rounded-full bg-black/15 hover:bg-black/30 p-0.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
