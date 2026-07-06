import { useState, useEffect } from 'react';
import type { GameMode, HighScoreEntry } from '../game/types';

interface Props {
  score: number;
  level: number;
  completed: number;
  total: number;
  mode: GameMode;
  highScores: HighScoreEntry[];
  playerName: string;
  scoreSubmitted: boolean;
  onNameChange: (name: string) => void;
  onSubmit: (name: string) => void;
  onRestart: () => void;
  onMenu: () => void;
}

export function VictoryScreen({
  score, level, completed, total, mode, highScores,
  playerName, scoreSubmitted, onNameChange, onSubmit, onRestart, onMenu,
}: Props) {
  const [localName, setLocalName] = useState(playerName);
  const [confetti, setConfetti] = useState<Array<{ x: number; delay: number; color: string; rot: number }>>([]);

  useEffect(() => {
    setConfetti(
      Array.from({ length: 40 }, (_, i) => ({
        x: (i * 7.3 + 5) % 100,
        delay: (i * 0.15) % 3,
        color: ['#FFD700', '#FF6B6B', '#4ECDC4', '#A78BFA', '#60A5FA'][i % 5],
        rot: (i * 47) % 360,
      }))
    );
  }, []);

  const handleSubmit = () => {
    onNameChange(localName);
    onSubmit(localName);
  };

  const bestScore = highScores[0]?.score ?? 0;
  const isTop = highScores.length === 0 || score >= bestScore;

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen px-4 py-8 text-white overflow-hidden">
      {/* Confetti rain */}
      <div className="absolute inset-0 pointer-events-none">
        {confetti.map((c, i) => (
          <div
            key={i}
            className="absolute w-2 h-3 rounded-sm"
            style={{
              left: `${c.x}%`,
              top: '-20px',
              backgroundColor: c.color,
              transform: `rotate(${c.rot}deg)`,
              animation: `confettiFall ${3 + (i % 3)}s linear ${c.delay}s infinite`,
            }}
          />
        ))}
      </div>
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0.6; }
        }
        @keyframes trophyBounce {
          0%, 100% { transform: scale(1) rotate(-3deg); }
          50% { transform: scale(1.1) rotate(3deg); }
        }
      `}</style>

      {/* Header */}
      <div className="relative text-center mb-4">
        <div className="text-7xl mb-2" style={{ animation: 'trophyBounce 1.5s ease-in-out infinite' }}>🏆</div>
        <h1
          className="text-5xl md:text-6xl font-black mb-1"
          style={{
            background: 'linear-gradient(135deg, #FCD34D 0%, #F59E0B 50%, #FCD34D 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 20px rgba(252,211,77,0.7))',
          }}
        >
          MENANG!
        </h1>
        <p className="text-lg font-black text-yellow-200">Kamu Menyelesaikan Semua {mode === 'quiz' ? 'Soal' : 'Ronde'}!</p>
        {isTop && score > 0 && (
          <p className="text-yellow-300 font-black text-sm animate-pulse mt-2">🌟 REKOR TERTINGGI BARU! 🌟</p>
        )}
      </div>

      {/* Stats */}
      <div className="relative grid grid-cols-3 gap-3 mb-6 w-full max-w-sm">
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-yellow-300">{score.toLocaleString()}</div>
          <div className="text-xs text-purple-200 mt-1">Skor Total</div>
        </div>
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-green-400">{completed}/{total}</div>
          <div className="text-xs text-purple-200 mt-1">{mode === 'quiz' ? 'Benar' : 'Ronde'}</div>
        </div>
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-blue-400">{level}</div>
          <div className="text-xs text-purple-200 mt-1">Level Max</div>
        </div>
      </div>

      {/* Bonus reveal */}
      <div className="relative bg-yellow-500/20 border border-yellow-400/40 rounded-xl px-5 py-2 mb-5 flex items-center gap-2">
        <span className="text-xl">🎁</span>
        <span className="font-black text-yellow-200 text-sm">Bonus Kemenangan: +1000 poin!</span>
      </div>

      {/* Score submit */}
      {!scoreSubmitted ? (
        <div className="relative bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 mb-5 w-full max-w-sm">
          <h3 className="font-black text-center mb-3 text-yellow-300">Simpan Skormu!</h3>
          <input
            type="text"
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            placeholder="Nama kamu..."
            maxLength={20}
            className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/50 font-bold text-center text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 mb-3"
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
          <button
            onClick={handleSubmit}
            className="w-full py-3 rounded-xl font-black text-white text-lg transition-all active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #F59E0B, #D97706)',
              boxShadow: '0 4px 20px rgba(245,158,11,0.5)',
            }}
          >
            💾 Simpan Rekor
          </button>
        </div>
      ) : (
        <div className="relative text-center mb-5">
          <p className="text-green-400 font-black text-lg">✅ Rekor tersimpan!</p>
        </div>
      )}

      {/* Actions */}
      <div className="relative flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={onRestart}
          className="py-4 rounded-2xl font-black text-xl text-white transition-all active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
            boxShadow: '0 0 30px rgba(124,58,237,0.5)',
          }}
        >
          🔄 Main Lagi
        </button>
        <button
          onClick={onMenu}
          className="py-3 rounded-2xl font-bold text-lg text-white/80 bg-white/10 border border-white/20 hover:bg-white/15 transition-all active:scale-95"
        >
          🏠 Kembali ke Menu
        </button>
      </div>
    </div>
  );
}
