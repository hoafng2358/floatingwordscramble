import React, { useState, useEffect, useRef, useCallback } from 'react';
import FloatingArea from './FloatingArea';
import SentenceArea from './SentenceArea';
import GameControls from './GameControls';
import { useDragAndDrop } from '../hooks/useDragAndDrop';
import { validateAnswer } from '../utils/answerValidator';
import { soundFX } from '../utils/soundEffects';
import { Trophy, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

/**
 * Self-contained Player Board used in PVP Mode (Player 1 Left, Player 2 Right).
 * Completely isolated state, DOM refs, and multi-touch pointer tracking.
 */
export default function PlayerBoard({
  playerId, // 'p1' | 'p2'
  playerName,
  accentColor, // 'sky' | 'rose'
  initialWords,
  targetSentence,
  speedLevel,
  soundEnabled,
  pvpMode, // 'first-to-finish' | 'score-challenge'
  roundLocked, // true when First-to-Finish round ended or Countdown hit 0
  stats, // { roundsWon, correct, incorrect, totalAnswered, score }
  onFirstToFinishWin,
  onScoreChallengeSubmit,
  onReadyNextChallenge,
  hasNextSentence,
}) {
  const [floatingWords, setFloatingWords] = useState([]);
  const [arrangedWords, setArrangedWords] = useState([]);
  const [feedback, setFeedback] = useState('idle'); // 'idle' | 'correct' | 'wrong' | 'locked-submitted'
  const [submittedThisRound, setSubmittedThisRound] = useState(false);

  const floatingAreaRef = useRef(null);
  const sentenceAreaRef = useRef(null);
  const setBodyPosRef = useRef(null);

  // Sync fresh shuffled words whenever a new sentence/round starts
  useEffect(() => {
    setFloatingWords(initialWords.map((w) => ({ ...w })));
    setArrangedWords([]);
    setFeedback('idle');
    setSubmittedThisRound(false);
  }, [initialWords]);

  const handleMoveToSentence = useCallback((word, insertIndex) => {
    setFloatingWords((prev) => prev.filter((w) => w.id !== word.id));
    setArrangedWords((prev) => {
      const filtered = prev.filter((w) => w.id !== word.id);
      if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= filtered.length) {
        const copy = [...filtered];
        copy.splice(insertIndex, 0, word);
        return copy;
      }
      return [...filtered, word];
    });
    if (feedback === 'wrong') setFeedback('idle');
  }, [feedback]);

  const handleMoveToFloating = useCallback((word, coords, alreadyInFloating) => {
    if (!alreadyInFloating) {
      setArrangedWords((prev) => prev.filter((w) => w.id !== word.id));
      setFloatingWords((prev) => {
        if (prev.some((w) => w.id === word.id)) return prev;
        return [...prev, word];
      });
    }
    if (coords && setBodyPosRef.current) {
      requestAnimationFrame(() => {
        setBodyPosRef.current?.(word.id, coords.x, coords.y);
      });
    }
    if (feedback === 'wrong') setFeedback('idle');
  }, [feedback]);

  const handleReorderSentence = useCallback((fromIdx, toIdx) => {
    setArrangedWords((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(fromIdx, 1);
      const adjustedIdx = toIdx > fromIdx ? toIdx - 1 : toIdx;
      copy.splice(Math.max(0, adjustedIdx), 0, item);
      return copy;
    });
  }, []);

  const isBoardDisabled =
    roundLocked ||
    (pvpMode === 'score-challenge' && submittedThisRound);

  const {
    dragState,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useDragAndDrop({
    boardId: playerId,
    disabled: isBoardDisabled,
    floatingAreaRef,
    sentenceAreaRef,
    onMoveToSentence: handleMoveToSentence,
    onMoveToFloating: handleMoveToFloating,
    onReorderSentence: handleReorderSentence,
    onDragStartSound: () => soundFX.playPop(soundEnabled),
    onDropSound: () => soundFX.playDrop(soundEnabled),
  });

  const handleCheck = () => {
    if (isBoardDisabled || arrangedWords.length === 0) return;

    const isCorrect = validateAnswer(arrangedWords, targetSentence);

    if (pvpMode === 'first-to-finish') {
      if (isCorrect) {
        setFeedback('correct');
        soundFX.playCorrect(soundEnabled);
        onFirstToFinishWin(playerId);
      } else {
        setFeedback('wrong');
        soundFX.playWrong(soundEnabled);
      }
    } else {
      // Score Challenge: 1 attempt per question, records correct OR incorrect immediately
      setSubmittedThisRound(true);
      if (isCorrect) {
        setFeedback('correct');
        soundFX.playCorrect(soundEnabled);
        onScoreChallengeSubmit(playerId, true);
      } else {
        setFeedback('wrong');
        soundFX.playWrong(soundEnabled);
        onScoreChallengeSubmit(playerId, false);
      }
    }
  };

  const handleReset = () => {
    if (isBoardDisabled) return;
    soundFX.playPop(soundEnabled);
    setFloatingWords(initialWords.map((w) => ({ ...w })));
    setArrangedWords([]);
    setFeedback('idle');
  };

  const headerTheme =
    accentColor === 'sky'
      ? 'from-[#38BDF8] to-[#0284C7] border-[#0369A1]'
      : 'from-[#FB7185] to-[#E11D48] border-[#BE123C]';

  const accuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.correct / stats.totalAnswered) * 100)
      : 0;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex flex-col bg-white/85 backdrop-blur-md rounded-3xl border-4 border-white shadow-toy p-3 sm:p-4 gap-2.5"
    >
      {/* Player Header & Live Stats */}
      <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r ${headerTheme} border-b-4 px-3.5 py-2 text-white shadow-sm`}>
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-300" />
          <span className="font-title-custom text-xl sm:text-2xl tracking-wide">
            {playerName}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          {pvpMode === 'first-to-finish' ? (
            <span className="bg-white/25 px-3 py-1 rounded-xl">
              Rounds Won: {stats.roundsWon}
            </span>
          ) : (
            <>
              <span className="bg-white/25 px-2.5 py-1 rounded-xl">
                Score: {stats.score}
              </span>
              <span className="bg-emerald-500/80 px-2 py-1 rounded-xl">
                ✓ {stats.correct}
              </span>
              <span className="bg-rose-900/50 px-2 py-1 rounded-xl">
                ✕ {stats.incorrect}
              </span>
              <span className="bg-black/20 px-2 py-1 rounded-xl hidden sm:inline">
                {accuracy}%
              </span>
            </>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback === 'correct' && (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-white font-bold py-1.5 px-3 text-sm sm:text-base shadow-sm">
          <CheckCircle2 className="w-5 h-5" />
          <span>Correct! +1 Point!</span>
        </div>
      )}
      {feedback === 'wrong' && (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-rose-500 text-white font-bold py-1.5 px-3 text-sm sm:text-base shadow-sm">
          <XCircle className="w-5 h-5" />
          <span>
            {pvpMode === 'first-to-finish'
              ? 'Try Again! Rearrange and check again!'
              : 'Incorrect! Recorded for this sentence.'}
          </span>
        </div>
      )}

      {/* Floating Words Area */}
      <FloatingArea
        words={floatingWords}
        speedLevel={speedLevel}
        draggingWordId={dragState?.word?.id || null}
        onPointerDown={handlePointerDown}
        disabled={isBoardDisabled}
        compact
        areaRef={floatingAreaRef}
        registerSetPosition={setBodyPosRef}
      />

      {/* Sentence Area */}
      <SentenceArea
        boardId={playerId}
        arrangedWords={arrangedWords}
        onPointerDown={handlePointerDown}
        onReturnWord={(w) => handleMoveToFloating(w, null, false)}
        sentenceAreaRef={sentenceAreaRef}
        disabled={isBoardDisabled}
        feedbackStatus={feedback}
        compact
      />

      {/* Player Controls */}
      <GameControls
        onCheck={handleCheck}
        onReset={handleReset}
        onNext={onReadyNextChallenge}
        canCheck={arrangedWords.length > 0 && !isBoardDisabled}
        canNext={pvpMode === 'score-challenge' && submittedThisRound && !roundLocked}
        checkDisabled={isBoardDisabled}
        resetDisabled={isBoardDisabled || arrangedWords.length === 0}
        nextLabel={hasNextSentence ? 'Next Sentence' : 'Finish Match'}
        showBack={false}
        compact
      />

      {/* Floating Drag Ghost for smooth multi-touch */}
      {dragState && (
        <div
          style={{
            position: 'fixed',
            left: dragState.currentX - dragState.offsetX,
            top: dragState.currentY - dragState.offsetY,
            backgroundColor: dragState.word.color.bg,
            borderColor: dragState.word.color.border,
            color: dragState.word.color.text,
            zIndex: 9999,
            pointerEvents: 'none',
          }}
          className="px-3.5 py-2 rounded-2xl border-b-4 font-body-custom font-bold text-lg shadow-2xl scale-110 rotate-2"
        >
          {dragState.word.text}
        </div>
      )}
    </div>
  );
}
