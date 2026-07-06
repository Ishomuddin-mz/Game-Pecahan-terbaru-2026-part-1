import { useState, useCallback, useRef, useEffect } from 'react';
import type {
  GameState,
  GameMode,
  Question,
  Particle,
  FloatingText,
  HighScoreEntry,
  DragRound,
  Fraction,
} from './types';
import { generateQuestion } from './questions';

const INITIAL_TIME = 15; // seconds per question (quiz mode)
const DRAG_ROUND_TIME = 25; // seconds per drag round
const ORDER_TIME = 20; // more time for ordering
const TIME_BONUS = 3;
const SCORE_CORRECT_BASE = 100;
const SCORE_STREAK_BONUS = 50;
const SCORE_ORDER_BASE = 200; // ordering worth more
const SCORE_DRAG_MATCH = 150;
const SCORE_DRAG_ROUND_BONUS = 300;
const SCORE_VICTORY_BONUS = 1000; // bonus for completing all 15
const MAX_LIVES = 3;
const MAX_QUESTIONS = 15; // quiz mode
const MAX_ROUNDS = 5; // drag mode (each round has 3-5 pairs)
const LS_KEY = 'pecahan_highscores_v2';

const UNIT_FRACTIONS: Fraction[] = [
  { numerator: 1, denominator: 2 },
  { numerator: 1, denominator: 3 },
  { numerator: 1, denominator: 4 },
  { numerator: 1, denominator: 5 },
  { numerator: 1, denominator: 6 },
  { numerator: 1, denominator: 8 },
];

function loadHighScores(): HighScoreEntry[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveHighScore(entry: HighScoreEntry) {
  const scores = loadHighScores();
  scores.push(entry);
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 20);
  localStorage.setItem(LS_KEY, JSON.stringify(top));
  return top;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateDragRound(level: number): DragRound {
  const count = Math.min(3 + Math.floor(level / 2), 5); // 3 → 5 pairs
  const pool = level <= 2 ? UNIT_FRACTIONS.slice(0, 4) : UNIT_FRACTIONS;
  const chosen = shuffle(pool).slice(0, count);

  const visuals = chosen.map((f, i) => ({ id: `v${i}`, fraction: f }));
  // shuffle order of labels so they don't line up with visuals
  const shuffledLabels = shuffle(chosen).map((f, i) => ({ id: `l${i}`, fraction: f }));

  const correctMap: Record<string, string> = {};
  shuffledLabels.forEach((label) => {
    const match = visuals.find(
      (v) => v.fraction.denominator === label.fraction.denominator
    );
    if (match) correctMap[label.id] = match.id;
  });

  return { visuals, labels: shuffledLabels, correctMap };
}

let particleId = 0;
let floatId = 0;

export function useGameEngine() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [gameMode, setGameMode] = useState<GameMode>('quiz');

  // Shared state
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [highScores, setHighScores] = useState<HighScoreEntry[]>(loadHighScores);
  const [playerName, setPlayerName] = useState('');
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // Quiz mode
  const [question, setQuestion] = useState<Question | null>(null);
  const [streak, setStreak] = useState(0);
  const [combo, setCombo] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [questionsSeen, setQuestionsSeen] = useState(0); // total questions shown (correct + wrong)
  // For ordering questions: current click sequence
  const [orderClicks, setOrderClicks] = useState<number[]>([]);

  // Drag mode
  const [dragRound, setDragRound] = useState<DragRound | null>(null);
  const [matched, setMatched] = useState<Record<string, string>>({}); // labelId -> visualId (correct match)
  const [wrongFlash, setWrongFlash] = useState<string | null>(null); // labelId with recent wrong
  const [roundsCompleted, setRoundsCompleted] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const answerLockRef = useRef(false);
  const gameStateRef = useRef<GameState>('start');
  gameStateRef.current = gameState;
  const gameModeRef = useRef<GameMode>('quiz');
  gameModeRef.current = gameMode;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const spawnParticles = useCallback(
    (x: number, y: number, correct: boolean, count = 24) => {
      const colors = correct
        ? ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD']
        : ['#FF4444', '#FF8800', '#CC0000', '#FF6644'];
      const shapes: Particle['shape'][] = ['circle', 'star', 'square'];
      const newParticles: Particle[] = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = correct ? 2 + Math.random() * 6 : 1 + Math.random() * 3;
        return {
          id: particleId++,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (correct ? 2 : 0),
          color: colors[Math.floor(Math.random() * colors.length)],
          size: correct ? 4 + Math.random() * 8 : 3 + Math.random() * 5,
          life: 1,
          maxLife: correct ? 0.6 + Math.random() * 0.8 : 0.4 + Math.random() * 0.4,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        };
      });
      setParticles((prev) => [...prev, ...newParticles]);
    },
    []
  );

  const spawnFloat = useCallback(
    (x: number, y: number, text: string, color: string, fontSize = 28) => {
      const ft: FloatingText = {
        id: floatId++,
        x,
        y,
        text,
        color,
        life: 1,
        maxLife: 1.5,
        fontSize,
      };
      setFloatingTexts((prev) => [...prev, ft]);
    },
    []
  );

  const triggerShake = useCallback(() => {
    setShakeScreen(true);
    setTimeout(() => setShakeScreen(false), 500);
  }, []);

  // ==================== QUIZ MODE ====================

  const loadNewQuestion = useCallback((lvl: number) => {
    answerLockRef.current = false;
    setSelectedIndex(null);
    setAnswerState('idle');
    setOrderClicks([]);
    const q = generateQuestion(lvl);
    setTimeLeft(q.type === 'order' ? ORDER_TIME : INITIAL_TIME);
    setQuestion(q);
  }, []);

  // ==================== DRAG MODE ====================

  const loadNewDragRound = useCallback((lvl: number) => {
    answerLockRef.current = false;
    setMatched({});
    setWrongFlash(null);
    setTimeLeft(DRAG_ROUND_TIME);
    setDragRound(generateDragRound(lvl));
  }, []);

  // ==================== TIMER ====================

  const startTimer = useCallback(
    (lvl: number) => {
      stopTimer();
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            stopTimer();
            if (gameStateRef.current !== 'playing') return 0;

            // Time up — different behavior per mode
            if (gameModeRef.current === 'quiz') {
              setAnswerState('wrong');
              setStreak(0);
              setCombo(0);
              answerLockRef.current = true;
              setLives((l) => {
                const newLives = l - 1;
                if (newLives <= 0) {
                  setTimeout(() => setGameState('gameover'), 800);
                } else {
                  // Advance question counter even on timeout
                  setQuestionsSeen((s) => {
                    const nextSeen = s + 1;
                    if (nextSeen >= MAX_QUESTIONS) {
                      setTimeout(() => setGameState('victory'), 1200);
                    } else {
                      setTimeout(() => loadNewQuestion(lvl), 1200);
                    }
                    return nextSeen;
                  });
                }
                return newLives;
              });
            } else {
              // dragdrop: lose a life, load new round
              answerLockRef.current = true;
              setLives((l) => {
                const newLives = l - 1;
                if (newLives <= 0) {
                  setTimeout(() => setGameState('gameover'), 800);
                } else {
                  setTimeout(() => loadNewDragRound(lvl), 800);
                }
                return newLives;
              });
            }
            triggerShake();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    },
    [stopTimer, loadNewQuestion, loadNewDragRound, triggerShake]
  );

  // Start timer when a new question or new drag round is loaded
  useEffect(() => {
    if (gameState === 'playing' && gameMode === 'quiz' && question) {
      startTimer(level);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  useEffect(() => {
    if (gameState === 'playing' && gameMode === 'dragdrop' && dragRound) {
      startTimer(level);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragRound]);

  // ==================== GAME CONTROL ====================

  const startGame = useCallback(
    (mode: GameMode) => {
      stopTimer();
      setGameMode(mode);
      setScore(0);
      setLevel(1);
      setLives(MAX_LIVES);
      setStreak(0);
      setCombo(0);
      setQuestionsAnswered(0);
      setQuestionsSeen(0);
      setOrderClicks([]);
      setRoundsCompleted(0);
      setParticles([]);
      setFloatingTexts([]);
      setScoreSubmitted(false);
      setPlayerName('');
      setShowLevelUp(false);
      answerLockRef.current = false;
      setSelectedIndex(null);
      setAnswerState('idle');
      setMatched({});
      setWrongFlash(null);

      if (mode === 'quiz') {
        setQuestion(generateQuestion(1));
        setTimeLeft(INITIAL_TIME);
        setDragRound(null);
      } else {
        setDragRound(generateDragRound(1));
        setTimeLeft(DRAG_ROUND_TIME);
        setQuestion(null);
      }
      setGameState('playing');
    },
    [stopTimer]
  );

  // ==================== QUIZ ANSWER ====================

  const advanceAfterAnswer = useCallback(
    (nextAnswered: number, lvl: number, delay: number) => {
      const nextSeen = questionsSeen + 1;
      setQuestionsSeen(nextSeen);

      if (nextSeen >= MAX_QUESTIONS) {
        // All 15 questions done → victory!
        setTimeout(() => {
          setScore((s) => s + SCORE_VICTORY_BONUS);
          setGameState('victory');
        }, delay);
        return;
      }

      const nextLevel = Math.min(Math.floor(nextAnswered / 3) + 1, 6);
      if (nextLevel > lvl) {
        setShowLevelUp(true);
        setTimeout(() => setShowLevelUp(false), 1800);
        setLevel(nextLevel);
        setTimeout(() => loadNewQuestion(nextLevel), delay + 400);
      } else {
        setTimeout(() => loadNewQuestion(lvl), delay);
      }
    },
    [questionsSeen, loadNewQuestion]
  );

  const applyCorrectAnswer = useCallback(
    (cx: number, cy: number, baseScore: number) => {
      setAnswerState('correct');
      const newStreak = streak + 1;
      setStreak(newStreak);
      const newCombo = combo + 1;
      setCombo(newCombo);

      const timeBonus = Math.floor(timeLeft * TIME_BONUS);
      const streakBonus = newStreak > 1 ? Math.floor(newStreak * SCORE_STREAK_BONUS) : 0;
      const earned = baseScore + timeBonus + streakBonus;
      setScore((s) => s + earned);
      spawnParticles(cx, cy, true, newCombo >= 3 ? 40 : 24);

      let floatText = `✨ Benar! +${earned}`;
      if (newCombo >= 5) floatText = `🔥🔥 SUPER COMBO x${newCombo}! +${earned}`;
      else if (newCombo >= 3) floatText = `🔥 COMBO x${newCombo}! +${earned}`;
      else if (newStreak >= 3) floatText = `⚡ Streak x${newStreak}! +${earned}`;
      spawnFloat(cx, cy - 60, floatText, newCombo >= 3 ? '#FFD700' : '#4ECDC4', newCombo >= 3 ? 32 : 26);

      return earned;
    },
    [streak, combo, timeLeft, spawnParticles, spawnFloat]
  );

  const handleAnswer = useCallback(
    (index: number, buttonRect: DOMRect) => {
      if (answerLockRef.current || gameState !== 'playing' || !question) return;
      // Ordering questions use handleOrderClick, not handleAnswer
      if (question.type === 'order') return;

      answerLockRef.current = true;
      stopTimer();
      setSelectedIndex(index);

      const cx = buttonRect.left + buttonRect.width / 2;
      const cy = buttonRect.top + buttonRect.height / 2;

      const correct = index === question.correctIndex;
      if (correct) {
        applyCorrectAnswer(cx, cy, SCORE_CORRECT_BASE);
        const nextAnswered = questionsAnswered + 1;
        setQuestionsAnswered(nextAnswered);
        advanceAfterAnswer(nextAnswered, level, 1000);
      } else {
        setAnswerState('wrong');
        setStreak(0);
        setCombo(0);
        spawnParticles(cx, cy, false, 12);
        const correctFrac = question.options[question.correctIndex];
        spawnFloat(cx, cy - 50, `❌ Jawaban: 1/${correctFrac.denominator}`, '#FF8855', 20);
        triggerShake();

        const newLives = lives - 1;
        setLives(newLives);
        if (newLives <= 0) {
          setTimeout(() => setGameState('gameover'), 900);
        } else {
          advanceAfterAnswer(questionsAnswered, level, 1200);
        }
      }
    },
    [
      gameState, question, lives, level, questionsAnswered,
      applyCorrectAnswer, advanceAfterAnswer,
      spawnParticles, spawnFloat, triggerShake, stopTimer,
    ]
  );

  // ==================== ORDER CLICK ====================

  const handleOrderClick = useCallback(
    (index: number, buttonRect: DOMRect) => {
      if (answerLockRef.current || gameState !== 'playing' || !question) return;
      if (question.type !== 'order' || !question.correctOrder) return;
      if (orderClicks.includes(index)) return; // already clicked

      const cx = buttonRect.left + buttonRect.width / 2;
      const cy = buttonRect.top + buttonRect.height / 2;

      const clickPos = orderClicks.length;
      const expected = question.correctOrder[clickPos];
      const correct = index === expected;

      if (!correct) {
        // Wrong click — full question wrong
        answerLockRef.current = true;
        stopTimer();
        setAnswerState('wrong');
        setStreak(0);
        setCombo(0);
        spawnParticles(cx, cy, false, 14);
        // Show correct sequence hint
        const denoms = question.correctOrder.map(
          (i) => `1/${question.options[i].denominator}`
        );
        spawnFloat(cx, cy - 50, `❌ Urutan: ${denoms.join(' → ')}`, '#FF8855', 18);
        triggerShake();

        const newLives = lives - 1;
        setLives(newLives);
        if (newLives <= 0) {
          setTimeout(() => setGameState('gameover'), 900);
        } else {
          advanceAfterAnswer(questionsAnswered, level, 1600);
        }
        return;
      }

      // Correct click
      const newClicks = [...orderClicks, index];
      setOrderClicks(newClicks);
      spawnParticles(cx, cy, true, 12);
      spawnFloat(cx, cy - 30, `${clickPos + 1}️⃣`, '#4ECDC4', 26);

      if (newClicks.length === question.correctOrder.length) {
        // Full sequence correct!
        answerLockRef.current = true;
        stopTimer();
        applyCorrectAnswer(cx, cy, SCORE_ORDER_BASE);
        const nextAnswered = questionsAnswered + 1;
        setQuestionsAnswered(nextAnswered);
        advanceAfterAnswer(nextAnswered, level, 1200);
      }
    },
    [
      gameState, question, orderClicks, lives, level, questionsAnswered,
      applyCorrectAnswer, advanceAfterAnswer,
      spawnParticles, spawnFloat, triggerShake, stopTimer,
    ]
  );

  // ==================== DRAG DROP MATCH ====================

  const handleDrop = useCallback(
    (labelId: string, visualId: string, dropRect: DOMRect) => {
      if (!dragRound || answerLockRef.current) return;
      if (matched[labelId]) return; // already matched

      const cx = dropRect.left + dropRect.width / 2;
      const cy = dropRect.top + dropRect.height / 2;

      const correct = dragRound.correctMap[labelId] === visualId;
      if (correct) {
        const timeBonus = Math.floor(timeLeft * 2);
        const earned = SCORE_DRAG_MATCH + timeBonus;
        setScore((s) => s + earned);
        spawnParticles(cx, cy, true, 20);
        spawnFloat(cx, cy - 30, `+${earned} ✨`, '#4ECDC4', 24);

        const newMatched = { ...matched, [labelId]: visualId };
        setMatched(newMatched);

        // Check if round complete
        const totalLabels = dragRound.labels.length;
        if (Object.keys(newMatched).length === totalLabels) {
          // Round complete!
          answerLockRef.current = true;
          stopTimer();
          const roundBonus = SCORE_DRAG_ROUND_BONUS + Math.floor(timeLeft * 20);
          setScore((s) => s + roundBonus);
          spawnFloat(window.innerWidth / 2, window.innerHeight / 2 - 40, `🎉 ROUND CLEAR! +${roundBonus}`, '#FFD700', 36);
          // Burst confetti
          for (let i = 0; i < 3; i++) {
            setTimeout(() => spawnParticles(window.innerWidth / 2, window.innerHeight / 2, true, 30), i * 100);
          }

          const nextRounds = roundsCompleted + 1;
          setRoundsCompleted(nextRounds);

          if (nextRounds >= MAX_ROUNDS) {
            // Victory!
            setTimeout(() => {
              setScore((s) => s + SCORE_VICTORY_BONUS);
              setGameState('victory');
            }, 1600);
          } else {
            const nextLevel = Math.min(Math.floor(nextRounds / 2) + 1, 6);
            if (nextLevel > level) {
              setShowLevelUp(true);
              setTimeout(() => setShowLevelUp(false), 2000);
              setLevel(nextLevel);
              setTimeout(() => loadNewDragRound(nextLevel), 1600);
            } else {
              setTimeout(() => loadNewDragRound(level), 1400);
            }
          }
        }
      } else {
        // Wrong drop
        spawnParticles(cx, cy, false, 10);
        spawnFloat(cx, cy - 30, '❌', '#FF4444', 26);
        setWrongFlash(labelId);
        setTimeout(() => setWrongFlash(null), 500);
        triggerShake();

        // Small time penalty (no life loss on wrong drop, more forgiving)
        setTimeLeft((t) => Math.max(1, t - 2));
      }
    },
    [
      dragRound, matched, timeLeft, level, roundsCompleted,
      spawnParticles, spawnFloat, triggerShake, stopTimer, loadNewDragRound,
    ]
  );

  const pauseGame = useCallback(() => {
    if (gameState === 'playing') {
      stopTimer();
      setGameState('paused');
    } else if (gameState === 'paused') {
      startTimer(level);
      setGameState('playing');
    }
  }, [gameState, stopTimer, startTimer, level]);

  const submitScore = useCallback(
    (name: string) => {
      const entry: HighScoreEntry = {
        name: name || 'Anonim',
        score,
        date: new Date().toLocaleDateString('id-ID'),
        level,
        mode: gameMode,
      };
      const updated = saveHighScore(entry);
      setHighScores(updated);
      setScoreSubmitted(true);
    },
    [score, level, gameMode]
  );

  // Particle animation loop
  useEffect(() => {
    let raf: number;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      setParticles((prev) => {
        if (prev.length === 0) return prev;
        return prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.15,
            vx: p.vx * 0.98,
            life: p.life - dt / p.maxLife,
          }))
          .filter((p) => p.life > 0);
      });

      setFloatingTexts((prev) => {
        if (prev.length === 0) return prev;
        return prev
          .map((f) => ({
            ...f,
            y: f.y - 1.2,
            life: f.life - dt / f.maxLife,
          }))
          .filter((f) => f.life > 0);
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return {
    gameState,
    gameMode,
    question,
    dragRound,
    matched,
    wrongFlash,
    score,
    level,
    lives,
    streak,
    combo,
    timeLeft,
    maxTime:
      gameMode === 'quiz'
        ? question?.type === 'order'
          ? ORDER_TIME
          : INITIAL_TIME
        : DRAG_ROUND_TIME,
    selectedIndex,
    answerState,
    particles,
    floatingTexts,
    shakeScreen,
    questionsAnswered,
    questionsSeen,
    roundsCompleted,
    orderClicks,
    highScores,
    playerName,
    setPlayerName,
    scoreSubmitted,
    showLevelUp,
    maxLives: MAX_LIVES,
    maxQuestions: MAX_QUESTIONS,
    maxRounds: MAX_ROUNDS,
    startGame,
    handleAnswer,
    handleOrderClick,
    handleDrop,
    pauseGame,
    submitScore,
    setGameState,
  };
}
