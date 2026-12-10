import React from 'react';
import { CheckCircle2, RotateCcw, ArrowRight, Home } from 'lucide-react';
import { useTap } from '../utils/useTap';

export default function GameControls({
  onCheck,
  onReset,
  onNext,
  onBackToMenu,
  canCheck,
  canNext,
  checkDisabled,
  resetDisabled,
  nextLabel = 'Next Sentence',
  showBack = true,
  compact = false,
}) {
  const checkTap = useTap(onCheck);
  const resetTap = useTap(onReset);
  const nextTap = useTap(onNext);
  const btnBase = compact
    ? 'px-3 py-2 text-sm rounded-xl border-b-4 font-bold flex items-center justify-center gap-1.5 transition-all active:translate-y-0.5'
    : 'px-4 sm:px-5 py-2.5 text-base sm:text-lg rounded-2xl border-b-4 font-bold flex items-center justify-center gap-2 transition-all active:translate-y-0.5';

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-1">
      <button
        type="button"
        {...checkTap}
        disabled={checkDisabled || !canCheck}
        className={`${btnBase} bg-[#4ADE80] border-[#16A34A] text-slate-900 shadow-toy-sm hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed`}
      >
        <CheckCircle2 className="w-5 h-5" />
        <span>Check Answer</span>
      </button>

      <button
        type="button"
        {...resetTap}
        disabled={resetDisabled}
        className={`${btnBase} bg-[#FFD166] border-[#D97706] text-slate-900 shadow-toy-sm hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed`}
      >
        <RotateCcw className="w-5 h-5" />
        <span>Reset</span>
      </button>

      {canNext && (
        <button
          type="button"
          {...nextTap}
          className={`${btnBase} bg-[#38BDF8] border-[#0284C7] text-white shadow-toy-sm hover:brightness-105 animate-bounce`}
        >
          <span>{nextLabel}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      )}

      {showBack && onBackToMenu && (
        <button
          type="button"
          onClick={onBackToMenu}
          className={`${btnBase} bg-white border-slate-300 text-slate-700 shadow-toy-sm hover:bg-slate-50`}
        >
          <Home className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>
      )}
    </div>
  );
}
