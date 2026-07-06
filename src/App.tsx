import { useEffect, useRef, useCallback } from 'react';
import { useGameEngine } from './game/useGameEngine';
import { StartScreen } from './components/StartScreen';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { GameHUD } from './components/GameHUD';
import { QuestionArea } from './components/QuestionArea';
import { DragDropArea } from './components/DragDropArea';
import { ParticleCanvas } from './components/ParticleLayer';
import { PauseScreen } from './components/PauseScreen';
import { LevelUpBanner } from './components/LevelUpBanner';
import { AnswerFeedbackBar } from './components/AnswerFeedback';
import { OrderArea } from './components/OrderArea';
import { VictoryScreen } from './components/VictoryScreen';

// Floating background fraction decorations
const BG_FRACS = [
  { num: 1, den: 2, x: 8, y: 10, rot: -12, opacity: 0.06, size: 60 },
  { num: 1, den: 3, x: 85, y: 15, rot: 20, opacity: 0.05, size: 50 },
  { num: 1, den: 4, x: 5, y: 75, rot: 8, opacity: 0.07, size: 70 },
  { num: 1, den: 6, x: 90, y: 70, rot: -15, opacity: 0.05, size: 55 },
  { num: 1, den: 8, x: 50, y: 5, rot: 25, opacity: 0.04, size: 45 },
  { num: 1, den: 5, x: 70, y: 85, rot: -8, opacity: 0.06, size: 65 },
];

export default function App() {
  const engine = useGameEngine();
  const gameRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keyboard controls
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (engine.gameState === 'start' && (e.key === 'Enter' || e.key === ' ')) {
        engine.setGameState('mode-select');
        return;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (engine.gameState === 'playing' || engine.gameState === 'paused') {
          engine.pauseGame();
          return;
        }
        if (engine.gameState === 'mode-select') {
          engine.setGameState('start');
          return;
        }
      }
      // Number keys only work in quiz mode
      if (engine.gameState === 'playing' && engine.gameMode === 'quiz' && engine.question) {
        const keyMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3 };
        if (e.key in keyMap) {
          const idx = keyMap[e.key];
          if (idx < engine.question.options.length) {
            const btn = buttonRefs.current[idx];
            if (btn) {
              const rect = btn.getBoundingClientRect();
              engine.handleAnswer(idx, rect);
            }
          }
        }
      }
      if ((engine.gameState === 'gameover' || engine.gameState === 'victory') && (e.key === 'Enter' || e.key === 'r' || e.key === 'R')) {
        engine.startGame(engine.gameMode);
      }
    },
    [engine]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  const shakeStyle = engine.shakeScreen
    ? { animation: 'screenShake 0.4s ease-out' }
    : {};

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');

        * { font-family: 'Nunito', sans-serif; }

        body {
          margin: 0;
          background: #0a0516;
          overflow: hidden;
          overscroll-behavior: none;
        }

        @keyframes screenShake {
          0% { transform: translate(0,0) rotate(0deg); }
          15% { transform: translate(-8px, 4px) rotate(-1deg); }
          30% { transform: translate(7px, -5px) rotate(1deg); }
          45% { transform: translate(-5px, 3px) rotate(-0.5deg); }
          60% { transform: translate(4px, -2px) rotate(0.5deg); }
          75% { transform: translate(-2px, 1px) rotate(0deg); }
          100% { transform: translate(0,0) rotate(0deg); }
        }

        @keyframes levelUp {
          0% { transform: scale(0.5) translateY(30px); opacity: 0; }
          20% { transform: scale(1.2) translateY(-10px); opacity: 1; }
          40% { transform: scale(1) translateY(0); opacity: 1; }
          70% { transform: scale(1) translateY(0); opacity: 1; }
          100% { transform: scale(1.1) translateY(-20px); opacity: 0; }
        }

        @keyframes floatUp {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-60px); opacity: 0; }
        }

        @keyframes pulseSlow {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }

        .animate-bounce-slow {
          animation: pulseSlow 3s ease-in-out infinite;
        }

        .star {
          position: absolute;
          border-radius: 50%;
          background: white;
          animation: twinkle var(--dur, 3s) ease-in-out infinite;
          animation-delay: var(--delay, 0s);
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.4); border-radius: 2px; }
      `}</style>

      <div
        ref={gameRef}
        className="fixed inset-0 flex flex-col overflow-hidden"
        style={{
          ...shakeStyle,
          background: 'radial-gradient(ellipse at 30% 20%, #1e0a3c 0%, #0d0620 40%, #050210 100%)',
        }}
      >
        {/* Stars background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 60 }, (_, i) => (
            <div
              key={i}
              className="star"
              style={{
                left: `${(i * 17.3 + 3) % 100}%`,
                top: `${(i * 13.7 + 7) % 100}%`,
                width: `${1 + (i % 3)}px`,
                height: `${1 + (i % 3)}px`,
                '--dur': `${2 + (i % 4)}s`,
                '--delay': `${(i * 0.3) % 4}s`,
                opacity: 0.4,
              } as React.CSSProperties}
            />
          ))}

          {BG_FRACS.map((f, i) => (
            <div
              key={i}
              className="absolute flex flex-col items-center pointer-events-none"
              style={{
                left: `${f.x}%`,
                top: `${f.y}%`,
                transform: `rotate(${f.rot}deg)`,
                opacity: f.opacity,
                color: 'white',
                fontSize: f.size * 0.28,
                fontWeight: 900,
                lineHeight: 1,
              }}
            >
              <span>{f.num}</span>
              <div style={{ width: f.size * 0.4, height: 2, background: 'white', margin: '2px 0' }} />
              <span>{f.den}</span>
            </div>
          ))}

          <div className="absolute" style={{ top: '10%', left: '60%', width: 300, height: 200, background: 'radial-gradient(ellipse, rgba(88,28,135,0.15) 0%, transparent 70%)', borderRadius: '50%' }} />
          <div className="absolute" style={{ top: '60%', left: '10%', width: 250, height: 180, background: 'radial-gradient(ellipse, rgba(29,78,216,0.12) 0%, transparent 70%)', borderRadius: '50%' }} />
          <div className="absolute" style={{ top: '40%', left: '80%', width: 200, height: 150, background: 'radial-gradient(ellipse, rgba(124,58,237,0.1) 0%, transparent 70%)', borderRadius: '50%' }} />
        </div>

        {/* START SCREEN */}
        {engine.gameState === 'start' && (
          <div className="relative z-10 overflow-y-auto h-full">
            <StartScreen onStart={() => engine.setGameState('mode-select')} highScores={engine.highScores} />
          </div>
        )}

        {/* MODE SELECT */}
        {engine.gameState === 'mode-select' && (
          <div className="relative z-10 overflow-y-auto h-full">
            <ModeSelectScreen
              onSelect={(m) => engine.startGame(m)}
              onBack={() => engine.setGameState('start')}
              highScores={engine.highScores}
            />
          </div>
        )}

        {/* GAME SCREEN */}
        {(engine.gameState === 'playing' || engine.gameState === 'paused') && (
          <div className="relative z-10 flex flex-col h-full max-w-lg mx-auto w-full">
            {/* Answer feedback bg glow */}
            {engine.answerState === 'correct' && (
              <div className="absolute inset-0 pointer-events-none z-0" style={{ background: 'radial-gradient(ellipse at center, rgba(74,222,128,0.12) 0%, transparent 70%)' }} />
            )}
            {engine.answerState === 'wrong' && (
              <div className="absolute inset-0 pointer-events-none z-0" style={{ background: 'radial-gradient(ellipse at center, rgba(248,113,113,0.15) 0%, transparent 70%)' }} />
            )}

            {/* HUD */}
            <GameHUD
              score={engine.score}
              level={engine.level}
              lives={engine.lives}
              maxLives={engine.maxLives}
              streak={engine.streak}
              combo={engine.combo}
              timeLeft={engine.timeLeft}
              maxTime={engine.maxTime}
              progress={engine.gameMode === 'quiz' ? engine.questionsSeen : engine.roundsCompleted}
              total={engine.gameMode === 'quiz' ? engine.maxQuestions : engine.maxRounds}
              progressLabel={engine.gameMode === 'quiz' ? 'Soal' : 'Ronde'}
              onPause={engine.pauseGame}
            />

            {/* Mode badge */}
            <div className="px-3 flex items-center justify-center gap-2 mb-1">
              <span className={`text-[10px] px-2 py-0.5 rounded font-black tracking-wider ${engine.gameMode === 'quiz' ? 'bg-purple-500/40 text-purple-100 border border-purple-400/40' : 'bg-orange-500/40 text-orange-100 border border-orange-400/40'}`}>
                {engine.gameMode === 'quiz' ? '🧠 MODE QUIZ' : '👉 MODE DRAG & DROP'}
              </span>
            </div>

            {/* Divider */}
            <div className="h-px mx-3 mb-2" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.4), transparent)' }} />

            {/* Feedback bar (quiz only) */}
            {engine.gameMode === 'quiz' && engine.answerState !== 'idle' && engine.question && (
              <AnswerFeedbackBar
                question={engine.question}
                answerState={engine.answerState}
              />
            )}

            {/* MAIN AREA */}
            <div className="flex-1 overflow-y-auto">
              {engine.gameMode === 'quiz' && engine.question && engine.question.type === 'order' && (
                <OrderArea
                  question={engine.question}
                  orderClicks={engine.orderClicks}
                  answerState={engine.answerState}
                  onClick={(index, rect) => engine.handleOrderClick(index, rect)}
                />
              )}
              {engine.gameMode === 'quiz' && engine.question && engine.question.type !== 'order' && (
                <QuestionArea
                  question={engine.question}
                  selectedIndex={engine.selectedIndex}
                  answerState={engine.answerState}
                  onAnswer={(index, rect) => engine.handleAnswer(index, rect)}
                />
              )}
              {engine.gameMode === 'dragdrop' && engine.dragRound && (
                <DragDropArea
                  round={engine.dragRound}
                  matched={engine.matched}
                  wrongFlash={engine.wrongFlash}
                  onDrop={(labelId, visualId, rect) => engine.handleDrop(labelId, visualId, rect)}
                />
              )}
            </div>
          </div>
        )}

        {/* GAME OVER */}
        {engine.gameState === 'gameover' && (
          <div className="relative z-10 overflow-y-auto h-full">
            <GameOverScreen
              score={engine.score}
              level={engine.level}
              questionsAnswered={engine.gameMode === 'quiz' ? engine.questionsAnswered : engine.roundsCompleted}
              highScores={engine.highScores.filter((h) => h.mode === engine.gameMode)}
              playerName={engine.playerName}
              scoreSubmitted={engine.scoreSubmitted}
              onNameChange={engine.setPlayerName}
              onSubmit={engine.submitScore}
              onRestart={() => engine.startGame(engine.gameMode)}
            />
          </div>
        )}

        {/* VICTORY */}
        {engine.gameState === 'victory' && (
          <div className="relative z-10 overflow-y-auto h-full">
            <VictoryScreen
              score={engine.score}
              level={engine.level}
              completed={engine.gameMode === 'quiz' ? engine.questionsAnswered : engine.roundsCompleted}
              total={engine.gameMode === 'quiz' ? engine.maxQuestions : engine.maxRounds}
              mode={engine.gameMode}
              highScores={engine.highScores.filter((h) => h.mode === engine.gameMode)}
              playerName={engine.playerName}
              scoreSubmitted={engine.scoreSubmitted}
              onNameChange={engine.setPlayerName}
              onSubmit={engine.submitScore}
              onRestart={() => engine.startGame(engine.gameMode)}
              onMenu={() => engine.setGameState('start')}
            />
          </div>
        )}

        {/* PAUSE */}
        {engine.gameState === 'paused' && (
          <PauseScreen
            score={engine.score}
            level={engine.level}
            onResume={engine.pauseGame}
            onQuit={() => engine.setGameState('start')}
          />
        )}

        <LevelUpBanner level={engine.level} show={engine.showLevelUp} />
      </div>

      <ParticleCanvas particles={engine.particles} floatingTexts={engine.floatingTexts} />
    </>
  );
}
