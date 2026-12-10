import React from 'react';
import { Trophy, RotateCcw, Home, Medal, CheckCircle2, XCircle, Percent } from 'lucide-react';

export default function ScoreBoard({
  mode, // 'single' | 'pvp'
  pvpMode, // 'first-to-finish' | 'score-challenge'
  singleStats, // { score, total, completed }
  p1Stats,
  p2Stats,
  totalQuestions,
  tieBreakerRule = 'accuracy',
  endedByTimeout = false,
  onPlayAgain,
  onBackToMenu,
}) {
  if (mode === 'single') {
    return (
      <div className="max-w-xl mx-auto my-6 bg-white/95 rounded-3xl border-4 border-amber-300 shadow-toy p-6 sm:p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 border-4 border-amber-300 flex items-center justify-center">
          <Trophy className="w-10 h-10 text-amber-500" />
        </div>
        <h2 className="font-title-custom text-3xl sm:text-4xl text-sky-600 mb-2">
          Awesome Job!
        </h2>
        <p className="text-slate-600 font-semibold mb-6">
          You completed all {singleStats.total} sentences in this set!
        </p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4">
            <div className="text-xs font-bold uppercase text-sky-600">Final Score</div>
            <div className="font-title-custom text-3xl text-sky-700 mt-1">{singleStats.score}</div>
          </div>
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-4">
            <div className="text-xs font-bold uppercase text-emerald-600">Completed</div>
            <div className="font-title-custom text-3xl text-emerald-700 mt-1">
              {singleStats.completed}/{singleStats.total}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="px-6 py-3 rounded-2xl bg-[#4ADE80] border-b-4 border-[#16A34A] text-slate-900 font-bold text-lg flex items-center gap-2 shadow-toy-sm hover:brightness-105"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className="px-6 py-3 rounded-2xl bg-white border-b-4 border-slate-300 text-slate-700 font-bold text-lg flex items-center gap-2 shadow-toy-sm hover:bg-slate-50"
          >
            <Home className="w-5 h-5" />
            <span>Back to Menu</span>
          </button>
        </div>
      </div>
    );
  }

  // PVP Final Summary
  const p1Acc = p1Stats.totalAnswered > 0 ? Math.round((p1Stats.correct / p1Stats.totalAnswered) * 100) : 0;
  const p2Acc = p2Stats.totalAnswered > 0 ? Math.round((p2Stats.correct / p2Stats.totalAnswered) * 100) : 0;

  const p1Primary = pvpMode === 'first-to-finish' ? p1Stats.roundsWon : p1Stats.score;
  const p2Primary = pvpMode === 'first-to-finish' ? p2Stats.roundsWon : p2Stats.score;

  let winnerBanner = "It's a Tie!";
  if (p1Primary > p2Primary) {
    winnerBanner = 'Player 1 Wins the Match!';
  } else if (p2Primary > p1Primary) {
    winnerBanner = 'Player 2 Wins the Match!';
  } else if (pvpMode === 'score-challenge' && tieBreakerRule === 'accuracy') {
    if (p1Acc > p2Acc) winnerBanner = 'Player 1 Wins (Higher Accuracy)!';
    else if (p2Acc > p1Acc) winnerBanner = 'Player 2 Wins (Higher Accuracy)!';
    else if (p1Stats.incorrect < p2Stats.incorrect) winnerBanner = 'Player 1 Wins (Fewer Mistakes)!';
    else if (p2Stats.incorrect < p1Stats.incorrect) winnerBanner = 'Player 2 Wins (Fewer Mistakes)!';
  }

  return (
    <div className="max-w-3xl mx-auto my-4 bg-white/95 rounded-3xl border-4 border-amber-300 shadow-toy p-5 sm:p-8 text-center">
      {endedByTimeout && (
        <div className="inline-block mb-3 px-4 py-1 rounded-full bg-rose-100 border border-rose-300 text-rose-700 font-bold text-sm">
          Time's Up! Match Ended Automatically
        </div>
      )}

      <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-amber-100 border-4 border-amber-300 flex items-center justify-center">
        <Medal className="w-10 h-10 text-amber-500" />
      </div>

      <h2 className="font-title-custom text-3xl sm:text-4xl text-amber-500 drop-shadow-sm mb-1">
        {winnerBanner}
      </h2>
      <p className="text-slate-600 font-semibold text-sm sm:text-base mb-6">
        {pvpMode === 'first-to-finish' ? 'Mode A: First to Finish' : 'Mode B: Score Challenge'} • Total Sentences: {totalQuestions}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-left">
        {/* Player 1 Card */}
        <div className="rounded-3xl bg-sky-50 border-4 border-sky-300 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-title-custom text-2xl text-sky-700">Player 1</h3>
            <span className="px-3 py-1 rounded-xl bg-sky-500 text-white font-bold text-sm">
              {pvpMode === 'first-to-finish' ? `${p1Stats.roundsWon} Wins` : `${p1Stats.score} Pts`}
            </span>
          </div>
          <div className="space-y-2 text-sm font-bold text-slate-700">
            <div className="flex justify-between">
              <span>Answered Questions:</span>
              <span>{p1Stats.totalAnswered} / {totalQuestions}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Correct:</span>
              <span>{p1Stats.correct}</span>
            </div>
            <div className="flex justify-between text-rose-600">
              <span className="flex items-center gap-1"><XCircle className="w-4 h-4" /> Incorrect:</span>
              <span>{p1Stats.incorrect}</span>
            </div>
            <div className="flex justify-between text-indigo-700">
              <span className="flex items-center gap-1"><Percent className="w-4 h-4" /> Accuracy:</span>
              <span>{p1Acc}%</span>
            </div>
            <div className="flex justify-between text-slate-500 pt-1 border-t border-sky-200">
              <span>Unanswered:</span>
              <span>{Math.max(0, totalQuestions - p1Stats.totalAnswered)}</span>
            </div>
          </div>
        </div>

        {/* Player 2 Card */}
        <div className="rounded-3xl bg-rose-50 border-4 border-rose-300 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-title-custom text-2xl text-rose-700">Player 2</h3>
            <span className="px-3 py-1 rounded-xl bg-rose-500 text-white font-bold text-sm">
              {pvpMode === 'first-to-finish' ? `${p2Stats.roundsWon} Wins` : `${p2Stats.score} Pts`}
            </span>
          </div>
          <div className="space-y-2 text-sm font-bold text-slate-700">
            <div className="flex justify-between">
              <span>Answered Questions:</span>
              <span>{p2Stats.totalAnswered} / {totalQuestions}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Correct:</span>
              <span>{p2Stats.correct}</span>
            </div>
            <div className="flex justify-between text-rose-600">
              <span className="flex items-center gap-1"><XCircle className="w-4 h-4" /> Incorrect:</span>
              <span>{p2Stats.incorrect}</span>
            </div>
            <div className="flex justify-between text-indigo-700">
              <span className="flex items-center gap-1"><Percent className="w-4 h-4" /> Accuracy:</span>
              <span>{p2Acc}%</span>
            </div>
            <div className="flex justify-between text-slate-500 pt-1 border-t border-rose-200">
              <span>Unanswered:</span>
              <span>{Math.max(0, totalQuestions - p2Stats.totalAnswered)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="px-6 py-3 rounded-2xl bg-[#4ADE80] border-b-4 border-[#16A34A] text-slate-900 font-bold text-lg flex items-center gap-2 shadow-toy-sm hover:brightness-105"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Play Again</span>
        </button>
        <button
          type="button"
          onClick={onBackToMenu}
          className="px-6 py-3 rounded-2xl bg-white border-b-4 border-slate-300 text-slate-700 font-bold text-lg flex items-center gap-2 shadow-toy-sm hover:bg-slate-50"
        >
          <Home className="w-5 h-5" />
          <span>Back to Menu</span>
        </button>
      </div>
    </div>
  );
}
