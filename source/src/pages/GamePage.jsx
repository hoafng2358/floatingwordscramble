import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import FloatingArea from '../components/FloatingArea';
import SentenceArea from '../components/SentenceArea';
import GameControls from '../components/GameControls';
import SpeedSlider from '../components/SpeedSlider';
import PlayerBoard from '../components/PlayerBoard';
import ScoreBoard from '../components/ScoreBoard';
import { useDragAndDrop } from '../hooks/useDragAndDrop';
import { parseSentenceToWords, cloneWordListWithFreshIds } from '../utils/sentenceParser';
import { shuffleWords } from '../utils/shuffleWords';
import { validateAnswer } from '../utils/answerValidator';
import { soundFX } from '../utils/soundEffects';
import {
  Play,
  User,
  Users,
  Volume2,
  VolumeX,
  Shuffle,
  ListOrdered,
  Clock,
  Trophy,
  Type,
  CheckCircle2,
  XCircle,
  Flag,
  Sparkles,
} from 'lucide-react';

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function GamePage({
  sentenceSets,
  settings,
  onUpdateSettings,
  onOpenAppearance,
}) {
  // Phase: 'setup' | 'playing' | 'summary'
  const [phase, setPhase] = useState('setup');
  const [customMinutes, setCustomMinutes] = useState(
    Math.max(1, Math.round((settings.countdownSeconds || 180) / 60))
  );

  // Active Match Queue
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Single Player State
  const [singleFloating, setSingleFloating] = useState([]);
  const [singleArranged, setSingleArranged] = useState([]);
  const [singleFeedback, setSingleFeedback] = useState('idle'); // 'idle' | 'correct' | 'wrong'
  const [singleScore, setSingleScore] = useState(0);
  const [singleCompleted, setSingleCompleted] = useState(0);

  const singleFloatingRef = useRef(null);
  const singleSentenceRef = useRef(null);
  const singleSetPosRef = useRef(null);

  // PVP State
  const [p1InitialWords, setP1InitialWords] = useState([]);
  const [p2InitialWords, setP2InitialWords] = useState([]);
  const [pvpRoundWinner, setPvpRoundWinner] = useState(null); // null | 'p1' | 'p2'
  const [pvpStats, setPvpStats] = useState({
    p1: { roundsWon: 0, correct: 0, incorrect: 0, totalAnswered: 0, score: 0 },
    p2: { roundsWon: 0, correct: 0, incorrect: 0, totalAnswered: 0, score: 0 },
  });
  const [p1ChallengeDone, setP1ChallengeDone] = useState(false);
  const [p2ChallengeDone, setP2ChallengeDone] = useState(false);

  // Shared Countdown Timer for PVP
  const [timeLeft, setTimeLeft] = useState(settings.countdownSeconds || 180);
  const [endedByTimeout, setEndedByTimeout] = useState(false);

  const selectedSet =
    sentenceSets.find((s) => s.id === settings.selectedSetId) || sentenceSets[0];

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.65 },
      });
    } catch (_) {}
  };

  // Setup round words for question at index `idx`
  const prepareQuestion = useCallback(
    (qList, idx, mode) => {
      const sentence = qList[idx];
      if (!sentence) return;
      const parsed = parseSentenceToWords(sentence);
      const shuffled = shuffleWords(parsed);

      if (mode === 'single') {
        setSingleFloating(cloneWordListWithFreshIds(shuffled, 'sp'));
        setSingleArranged([]);
        setSingleFeedback('idle');
      } else {
        // Both PVP players get the exact same shuffled starting order, with completely independent state arrays
        setP1InitialWords(cloneWordListWithFreshIds(shuffled, 'p1'));
        setP2InitialWords(cloneWordListWithFreshIds(shuffled, 'p2'));
        setPvpRoundWinner(null);
        setP1ChallengeDone(false);
        setP2ChallengeDone(false);
      }
    },
    []
  );

  // Start Game
  const handleStartGame = () => {
    if (!selectedSet || selectedSet.sentences.length === 0) return;

    let queue = [...selectedSet.sentences];
    if (settings.questionOrder === 'random') {
      queue = shuffleWords(queue.map((text, i) => ({ text, i }))).map((x) => x.text);
    }

    setQuestions(queue);
    setCurrentIndex(0);
    setSingleScore(0);
    setSingleCompleted(0);
    setEndedByTimeout(false);
    setPvpStats({
      p1: { roundsWon: 0, correct: 0, incorrect: 0, totalAnswered: 0, score: 0 },
      p2: { roundsWon: 0, correct: 0, incorrect: 0, totalAnswered: 0, score: 0 },
    });

    if (settings.gameMode === 'pvp' && settings.countdownEnabled) {
      setTimeLeft(settings.countdownSeconds);
    }

    prepareQuestion(queue, 0, settings.gameMode);
    setPhase('playing');
  };

  // Countdown Effect for PVP (continuous across rounds, never resets on next sentence)
  useEffect(() => {
    if (
      phase !== 'playing' ||
      settings.gameMode !== 'pvp' ||
      !settings.countdownEnabled
    ) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setEndedByTimeout(true);
          setPhase('summary');
          return 0;
        }
        if (prev <= 11) {
          soundFX.playTick(settings.soundEnabled);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, settings.gameMode, settings.countdownEnabled, settings.soundEnabled]);

  // Single Player Drag & Drop handlers
  const spMoveToSentence = useCallback(
    (word, insertIndex) => {
      setSingleFloating((prev) => prev.filter((w) => w.id !== word.id));
      setSingleArranged((prev) => {
        const filtered = prev.filter((w) => w.id !== word.id);
        if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= filtered.length) {
          const copy = [...filtered];
          copy.splice(insertIndex, 0, word);
          return copy;
        }
        return [...filtered, word];
      });
      if (singleFeedback === 'wrong') setSingleFeedback('idle');
    },
    [singleFeedback]
  );

  const spMoveToFloating = useCallback(
    (word, coords, alreadyInFloating) => {
      if (!alreadyInFloating) {
        setSingleArranged((prev) => prev.filter((w) => w.id !== word.id));
        setSingleFloating((prev) => {
          if (prev.some((w) => w.id === word.id)) return prev;
          return [...prev, word];
        });
      }
      if (coords && singleSetPosRef.current) {
        requestAnimationFrame(() => {
          singleSetPosRef.current?.(word.id, coords.x, coords.y);
        });
      }
      if (singleFeedback === 'wrong') setSingleFeedback('idle');
    },
    [singleFeedback]
  );

  const spReorderSentence = useCallback((fromIdx, toIdx) => {
    setSingleArranged((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(fromIdx, 1);
      const adjustedIdx = toIdx > fromIdx ? toIdx - 1 : toIdx;
      copy.splice(Math.max(0, adjustedIdx), 0, item);
      return copy;
    });
  }, []);

  const spDrag = useDragAndDrop({
    boardId: 'single-player',
    disabled: singleFeedback === 'correct',
    floatingAreaRef: singleFloatingRef,
    sentenceAreaRef: singleSentenceRef,
    onMoveToSentence: spMoveToSentence,
    onMoveToFloating: spMoveToFloating,
    onReorderSentence: spReorderSentence,
    onDragStartSound: () => soundFX.playPop(settings.soundEnabled),
    onDropSound: () => soundFX.playDrop(settings.soundEnabled),
  });

  const handleSingleCheck = () => {
    const currentSentence = questions[currentIndex];
    if (!currentSentence || singleArranged.length === 0) return;

    if (validateAnswer(singleArranged, currentSentence)) {
      if (singleFeedback !== 'correct') {
        setSingleFeedback('correct');
        setSingleScore((s) => s + 10);
        setSingleCompleted((c) => c + 1);
        soundFX.playCorrect(settings.soundEnabled);
        triggerCelebration();
      }
    } else {
      setSingleFeedback('wrong');
      soundFX.playWrong(settings.soundEnabled);
    }
  };

  const handleSingleReset = () => {
    soundFX.playPop(settings.soundEnabled);
    prepareQuestion(questions, currentIndex, 'single');
  };

  const handleAdvanceQuestion = () => {
    const nextIdx = currentIndex + 1;
    if (nextIdx >= questions.length) {
      setPhase('summary');
      triggerCelebration();
    } else {
      setCurrentIndex(nextIdx);
      prepareQuestion(questions, nextIdx, settings.gameMode);
    }
  };

  // PVP Mode A: First to Finish
  const handleFirstToFinishWin = (winnerId) => {
    if (pvpRoundWinner) return;
    setPvpRoundWinner(winnerId);
    triggerCelebration();
    setPvpStats((prev) => ({
      ...prev,
      [winnerId]: {
        ...prev[winnerId],
        roundsWon: prev[winnerId].roundsWon + 1,
        correct: prev[winnerId].correct + 1,
        totalAnswered: prev[winnerId].totalAnswered + 1,
        score: prev[winnerId].score + 1,
      },
    }));
  };

  // PVP Mode B: Score Challenge
  const handleScoreChallengeSubmit = (playerId, isCorrect) => {
    if (isCorrect) triggerCelebration();
    setPvpStats((prev) => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        correct: prev[playerId].correct + (isCorrect ? 1 : 0),
        incorrect: prev[playerId].incorrect + (isCorrect ? 0 : 1),
        totalAnswered: prev[playerId].totalAnswered + 1,
        score: prev[playerId].score + (isCorrect ? 1 : 0),
      },
    }));
    if (playerId === 'p1') setP1ChallengeDone(true);
    if (playerId === 'p2') setP2ChallengeDone(true);
  };

  // ==================== RENDER SETUP SCREEN ====================
  if (phase === 'setup') {
    const presetTimes = [
      { label: '1 Min', sec: 60 },
      { label: '3 Mins', sec: 180 },
      { label: '5 Mins', sec: 300 },
      { label: '10 Mins', sec: 600 },
    ];

    return (
      <div className="max-w-5xl mx-auto w-full px-4 py-4 sm:py-6">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white shadow-toy p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-sky-100">
            <div>
              <h2 className="font-title-custom text-2xl sm:text-3xl text-sky-600">
                Classroom Game Setup
              </h2>
              <p className="text-sm text-slate-600 font-semibold">
                Configure your lesson set, game mode, speed, and appearance before starting.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAppearance}
              className="px-4 py-2 rounded-2xl bg-purple-100 hover:bg-purple-200 border-2 border-purple-300 text-purple-800 font-bold text-sm flex items-center gap-2 transition-all"
            >
              <Type className="w-4 h-4" />
              <span>Appearance & Fonts</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
            {/* Group 1: Game Settings */}
            <div className="rounded-3xl bg-sky-50/90 border-2 border-sky-200 p-4 sm:p-5 space-y-4">
              <h3 className="font-title-custom text-xl text-sky-700 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>1. Game Settings</span>
              </h3>

              {/* Sentence Set */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Sentence Set
                </label>
                <select
                  value={selectedSet?.id || ''}
                  onChange={(e) => onUpdateSettings({ selectedSetId: e.target.value })}
                  className="w-full rounded-2xl border-2 border-sky-300 bg-white px-3.5 py-2.5 font-bold text-slate-800 focus:border-sky-500 focus:outline-none"
                >
                  {sentenceSets.map((set) => (
                    <option key={set.id} value={set.id}>
                      {set.name} ({set.sentences.length} sentences)
                    </option>
                  ))}
                </select>
              </div>

              {/* Game Mode */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Game Mode
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ gameMode: 'single' })}
                    className={`p-3 rounded-2xl border-2 font-bold flex items-center justify-center gap-2 transition-all ${
                      settings.gameMode === 'single'
                        ? 'bg-sky-500 border-sky-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                    }`}
                  >
                    <User className="w-5 h-5" />
                    <span>Single Player</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ gameMode: 'pvp' })}
                    className={`p-3 rounded-2xl border-2 font-bold flex items-center justify-center gap-2 transition-all ${
                      settings.gameMode === 'pvp'
                        ? 'bg-rose-500 border-rose-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-rose-300'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <span>PVP (2 Players)</span>
                  </button>
                </div>
              </div>

              {/* Question Order */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Question Order
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ questionOrder: 'sequential' })}
                    className={`py-2 px-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 ${
                      settings.questionOrder === 'sequential'
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <ListOrdered className="w-4 h-4" />
                    <span>Sequential</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ questionOrder: 'random' })}
                    className={`py-2 px-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 ${
                      settings.questionOrder === 'random'
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Random</span>
                  </button>
                </div>
              </div>

              {/* Floating Speed & Sound */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <SpeedSlider
                  value={settings.floatingSpeed}
                  onChange={(val) => onUpdateSettings({ floatingSpeed: val })}
                  compact
                />

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`px-3.5 py-2 rounded-2xl border-2 font-bold text-sm flex items-center gap-1.5 ${
                    settings.soundEnabled
                      ? 'bg-amber-400 border-amber-500 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {settings.soundEnabled ? (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>Sound: ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span>Sound: OFF</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Group 2: PVP Settings */}
            <div
              className={`rounded-3xl border-2 p-4 sm:p-5 space-y-4 transition-opacity ${
                settings.gameMode === 'pvp'
                  ? 'bg-rose-50/90 border-rose-200 opacity-100'
                  : 'bg-slate-50/70 border-slate-200 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-title-custom text-xl text-rose-700 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <span>2. PVP Competition Settings</span>
                </h3>
                {settings.gameMode !== 'pvp' && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600">
                    Select PVP Mode to active
                  </span>
                )}
              </div>

              {/* Competition Mode */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Competition Rule
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ pvpMode: 'first-to-finish' })}
                    className={`p-3 rounded-2xl border-2 text-left transition-all ${
                      settings.pvpMode === 'first-to-finish'
                        ? 'bg-rose-500 border-rose-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="font-bold text-sm">Mode A: First to Finish</div>
                    <div className="text-xs opacity-85 mt-0.5">
                      First player with exact sentence wins the round.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ pvpMode: 'score-challenge' })}
                    className={`p-3 rounded-2xl border-2 text-left transition-all ${
                      settings.pvpMode === 'score-challenge'
                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="font-bold text-sm">Mode B: Score Challenge</div>
                    <div className="text-xs opacity-85 mt-0.5">
                      1 check per sentence; tracks Correct, Incorrect & Accuracy.
                    </div>
                  </button>
                </div>
              </div>

              {/* Tie-breaker rule for Score Challenge */}
              {settings.pvpMode === 'score-challenge' && (
                <div className="flex items-center justify-between bg-white/80 rounded-2xl px-3 py-2 border border-indigo-200 text-xs font-bold">
                  <span className="text-slate-700">Tie-Breaker Rule:</span>
                  <select
                    value={settings.tieBreakerRule}
                    onChange={(e) => onUpdateSettings({ tieBreakerRule: e.target.value })}
                    className="rounded-lg border border-indigo-300 px-2 py-1 text-indigo-800 bg-indigo-50"
                  >
                    <option value="accuracy">Higher Accuracy & Fewer Mistakes</option>
                    <option value="draw">Declare a Tie / Draw</option>
                  </select>
                </div>
              )}

              {/* Countdown Timer */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-rose-500" />
                    <span>Match Countdown Timer</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ countdownEnabled: !settings.countdownEnabled })
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      settings.countdownEnabled
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {settings.countdownEnabled ? 'Timer: ON' : 'Timer: OFF'}
                  </button>
                </div>

                {settings.countdownEnabled && (
                  <div className="space-y-2 bg-white/90 rounded-2xl p-3 border border-rose-200">
                    <div className="grid grid-cols-4 gap-1.5">
                      {presetTimes.map((t) => (
                        <button
                          key={t.sec}
                          type="button"
                          onClick={() => {
                            setCustomMinutes(t.sec / 60);
                            onUpdateSettings({ countdownSeconds: t.sec });
                          }}
                          className={`py-1.5 rounded-xl font-bold text-xs border ${
                            settings.countdownSeconds === t.sec
                              ? 'bg-rose-500 text-white border-rose-600'
                              : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-xs font-bold text-slate-600">Custom (minutes):</span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={customMinutes}
                        onChange={(e) => {
                          const mins = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                          setCustomMinutes(mins);
                          onUpdateSettings({ countdownSeconds: mins * 60 });
                        }}
                        className="w-20 rounded-xl border-2 border-rose-200 px-2.5 py-1 text-sm font-bold text-center"
                      />
                      <span className="text-xs text-slate-500">
                        ({formatSeconds(settings.countdownSeconds)})
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Start Button */}
          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              disabled={!selectedSet || selectedSet.sentences.length === 0}
              onClick={handleStartGame}
              className="px-10 py-4 rounded-3xl bg-gradient-to-r from-[#4ADE80] to-[#22C55E] border-b-4 border-[#15803D] text-slate-900 font-title-custom text-2xl sm:text-3xl tracking-wide shadow-toy hover:brightness-105 active:translate-y-0.5 flex items-center gap-3 disabled:opacity-50"
            >
              <Play className="w-7 h-7 fill-current" />
              <span>START GAME</span>
            </button>
            {(!selectedSet || selectedSet.sentences.length === 0) && (
              <p className="text-rose-600 font-bold text-sm mt-2">
                Please add at least 1 sentence in the Sentence Library tab first!
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== RENDER SUMMARY SCREEN ====================
  if (phase === 'summary') {
    return (
      <div className="px-4 py-4">
        <ScoreBoard
          mode={settings.gameMode}
          pvpMode={settings.pvpMode}
          singleStats={{
            score: singleScore,
            completed: singleCompleted,
            total: questions.length,
          }}
          p1Stats={pvpStats.p1}
          p2Stats={pvpStats.p2}
          totalQuestions={questions.length}
          tieBreakerRule={settings.tieBreakerRule}
          endedByTimeout={endedByTimeout}
          onPlayAgain={handleStartGame}
          onBackToMenu={() => setPhase('setup')}
        />
      </div>
    );
  }

  // ==================== RENDER SINGLE PLAYER GAMEPLAY ====================
  if (settings.gameMode === 'single') {
    const currentSentence = questions[currentIndex] || '';

    return (
      <div
        onPointerMove={spDrag.handlePointerMove}
        onPointerUp={spDrag.handlePointerUp}
        onPointerCancel={spDrag.handlePointerUp}
        className="max-w-4xl mx-auto w-full px-3 sm:px-5 py-3 sm:py-4 flex flex-col gap-3"
      >
        {/* Top Game Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white px-4 py-2.5 shadow-toy-sm">
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1 rounded-2xl bg-sky-500 text-white font-bold text-sm sm:text-base">
              Question {currentIndex + 1} / {questions.length}
            </span>
            <span className="px-3.5 py-1 rounded-2xl bg-amber-300 text-slate-900 font-bold text-sm sm:text-base">
              Score: {singleScore}
            </span>
            <span className="hidden md:inline-block px-3 py-1 rounded-2xl bg-emerald-100 text-emerald-800 font-bold text-sm">
              Completed: {singleCompleted}/{questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <SpeedSlider
              value={settings.floatingSpeed}
              onChange={(val) => onUpdateSettings({ floatingSpeed: val })}
              compact
            />
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className="p-2 rounded-xl bg-amber-100 text-amber-800 hover:bg-amber-200"
              title="Toggle sound effects"
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Status Banner */}
        {singleFeedback === 'correct' && (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-white font-bold py-2 px-4 text-base sm:text-lg shadow-toy-sm">
            <CheckCircle2 className="w-6 h-6" />
            <span>Correct! Fantastic sentence!</span>
          </div>
        )}
        {singleFeedback === 'wrong' && (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-rose-500 text-white font-bold py-2 px-4 text-base sm:text-lg shadow-toy-sm">
            <XCircle className="w-6 h-6" />
            <span>Try Again! Check word order and punctuation.</span>
          </div>
        )}

        {/* Main Playfield */}
        <div className="bg-white/85 backdrop-blur-md rounded-3xl border-4 border-white shadow-toy p-3.5 sm:p-5 flex flex-col gap-3.5">
          <FloatingArea
            words={singleFloating}
            speedLevel={settings.floatingSpeed}
            draggingWordId={spDrag.dragState?.word?.id || null}
            onPointerDown={spDrag.handlePointerDown}
            disabled={singleFeedback === 'correct'}
            areaRef={singleFloatingRef}
            registerSetPosition={singleSetPosRef}
          />

          <SentenceArea
            boardId="single-player"
            arrangedWords={singleArranged}
            onPointerDown={spDrag.handlePointerDown}
            onReturnWord={(w) => spMoveToFloating(w, null, false)}
            sentenceAreaRef={singleSentenceRef}
            disabled={singleFeedback === 'correct'}
            feedbackStatus={singleFeedback}
          />

          <GameControls
            onCheck={handleSingleCheck}
            onReset={handleSingleReset}
            onNext={handleAdvanceQuestion}
            onBackToMenu={() => setPhase('setup')}
            canCheck={singleArranged.length > 0 && singleFeedback !== 'correct'}
            canNext={singleFeedback === 'correct'}
            checkDisabled={singleFeedback === 'correct'}
            resetDisabled={singleFeedback === 'correct' || singleArranged.length === 0}
            nextLabel={currentIndex + 1 >= questions.length ? 'Finish Game' : 'Next Sentence'}
          />
        </div>

        {/* Drag Ghost */}
        {spDrag.dragState && (
          <div
            style={{
              position: 'fixed',
              left: spDrag.dragState.currentX - spDrag.dragState.offsetX,
              top: spDrag.dragState.currentY - spDrag.dragState.offsetY,
              backgroundColor: spDrag.dragState.word.color.bg,
              borderColor: spDrag.dragState.word.color.border,
              color: spDrag.dragState.word.color.text,
              zIndex: 9999,
              pointerEvents: 'none',
            }}
            className="px-4 py-2 rounded-2xl border-b-4 font-body-custom font-bold text-xl shadow-2xl scale-110 rotate-2"
          >
            {spDrag.dragState.word.text}
          </div>
        )}
      </div>
    );
  }

  // ==================== RENDER PVP SPLIT-SCREEN GAMEPLAY ====================
  const currentSentence = questions[currentIndex] || '';
  const isFirstToFinish = settings.pvpMode === 'first-to-finish';
  const bothChallengeDone = !isFirstToFinish && p1ChallengeDone && p2ChallengeDone;
  const isTimerLow = settings.countdownEnabled && timeLeft <= 15;

  return (
    <div className="w-full max-w-[1500px] mx-auto px-2.5 sm:px-4 py-2.5 flex flex-col gap-2.5">
      {/* Top PVP Control & Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 backdrop-blur-md rounded-3xl border-4 border-white px-3.5 py-2 shadow-toy-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-2xl bg-indigo-600 text-white font-bold text-xs sm:text-sm">
            Round {currentIndex + 1} / {questions.length}
          </span>
          <span className="px-3 py-1 rounded-2xl bg-sky-100 text-sky-800 font-bold text-xs sm:text-sm">
            P1: {isFirstToFinish ? `${pvpStats.p1.roundsWon} Wins` : `${pvpStats.p1.score} Pts`}
          </span>
          <span className="px-3 py-1 rounded-2xl bg-rose-100 text-rose-800 font-bold text-xs sm:text-sm">
            P2: {isFirstToFinish ? `${pvpStats.p2.roundsWon} Wins` : `${pvpStats.p2.score} Pts`}
          </span>

          {settings.countdownEnabled && (
            <span
              className={`px-3.5 py-1 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-1.5 ${
                isTimerLow
                  ? 'bg-rose-600 text-white animate-timer-warn'
                  : 'bg-amber-200 text-amber-950'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatSeconds(timeLeft)}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SpeedSlider
            value={settings.floatingSpeed}
            onChange={(val) => onUpdateSettings({ floatingSpeed: val })}
            compact
          />

          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className="p-2 rounded-xl bg-amber-100 text-amber-800 hover:bg-amber-200"
            title="Toggle sound"
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setPhase('summary')}
            className="px-3 py-1.5 rounded-xl bg-amber-500 text-white font-bold text-xs sm:text-sm flex items-center gap-1 hover:bg-amber-600"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>End Match</span>
          </button>

          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-200"
          >
            Menu
          </button>
        </div>
      </div>

      {/* Round Winner / Advance Banner */}
      {isFirstToFinish && pvpRoundWinner && (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-2 border-amber-500 py-2 px-4 shadow-toy-sm">
          <span className="font-title-custom text-xl sm:text-2xl text-slate-900">
            🏆 {pvpRoundWinner === 'p1' ? 'Player 1 Wins!' : 'Player 2 Wins!'}
          </span>
          <button
            type="button"
            onClick={handleAdvanceQuestion}
            className="px-5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm sm:text-base shadow"
          >
            {currentIndex + 1 >= questions.length ? 'View Final Results' : 'Next Round →'}
          </button>
        </div>
      )}

      {!isFirstToFinish && bothChallengeDone && (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-indigo-600 text-white py-2 px-4 shadow-toy-sm">
          <span className="font-bold text-sm sm:text-base">
            Both players checked their answers!
          </span>
          <button
            type="button"
            onClick={handleAdvanceQuestion}
            className="px-5 py-1.5 rounded-xl bg-emerald-400 text-slate-900 font-bold text-sm sm:text-base shadow hover:brightness-105"
          >
            {currentIndex + 1 >= questions.length ? 'View Match Summary' : 'Next Sentence →'}
          </button>
        </div>
      )}

      {/* Dual Player Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <PlayerBoard
          playerId="p1"
          playerName="Player 1"
          accentColor="sky"
          initialWords={p1InitialWords}
          targetSentence={currentSentence}
          speedLevel={settings.floatingSpeed}
          soundEnabled={settings.soundEnabled}
          pvpMode={settings.pvpMode}
          roundLocked={Boolean(pvpRoundWinner)}
          stats={pvpStats.p1}
          onFirstToFinishWin={handleFirstToFinishWin}
          onScoreChallengeSubmit={handleScoreChallengeSubmit}
          onReadyNextChallenge={handleAdvanceQuestion}
          hasNextSentence={currentIndex + 1 < questions.length}
        />

        <PlayerBoard
          playerId="p2"
          playerName="Player 2"
          accentColor="rose"
          initialWords={p2InitialWords}
          targetSentence={currentSentence}
          speedLevel={settings.floatingSpeed}
          soundEnabled={settings.soundEnabled}
          pvpMode={settings.pvpMode}
          roundLocked={Boolean(pvpRoundWinner)}
          stats={pvpStats.p2}
          onFirstToFinishWin={handleFirstToFinishWin}
          onScoreChallengeSubmit={handleScoreChallengeSubmit}
          onReadyNextChallenge={handleAdvanceQuestion}
          hasNextSentence={currentIndex + 1 < questions.length}
        />
      </div>
    </div>
  );
}
