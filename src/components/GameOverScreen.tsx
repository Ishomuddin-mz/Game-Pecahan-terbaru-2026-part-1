import { useState } from 'react';
import type { HighScoreEntry } from '../game/types';

interface Props {
  score: number;
  level: number;
  questionsAnswered: number;
  highScores: HighScoreEntry[];
  playerName: string;
  scoreSubmitted: boolean;
  onNameChange: (name: string) => void;
  onSubmit: (name: string) => void;
  onRestart: () => void;
}

export function GameOverScreen({
  score,
  level,
  questionsAnswered,
  highScores,
  playerName,
  scoreSubmitted,
  onNameChange,
  onSubmit,
  onRestart,
}: Props) {
  const [localName, setLocalName] = useState(playerName);

  const handleSubmit = () => {
    onNameChange(localName);
    onSubmit(localName);
  };

  const rank = highScores.findIndex((e) => e.score <= score);
  const isTopScore = rank === 0 || (highScores.length > 0 && score >= highScores[0].score);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 text-white">
      {/* Game Over Header */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-3 animate-bounce">{isTopScore ? '🏆' : questionsAnswered >= 10 ? '⭐' : '😅'}</div>
        <h1 className="text-4xl font-black mb-1" style={{ color: '#FF6B6B', textShadow: '0 0 20px rgba(255,107,107,0.6)' }}>
          GAME OVER!
        </h1>
        {isTopScore && (
          <p className="text-yellow-300 font-black text-lg animate-pulse">🎉 SKOR TERTINGGI BARU! 🎉</p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6 w-full max-w-sm">
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-yellow-300">{score.toLocaleString()}</div>
          <div className="text-xs text-purple-200 mt-1">Skor</div>
        </div>
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-green-400">{questionsAnswered}</div>
          <div className="text-xs text-purple-200 mt-1">Selesai</div>
        </div>
        <div className="bg-white/10 border border-white/20 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-blue-400">{level}</div>
          <div className="text-xs text-purple-200 mt-1">Level</div>
        </div>
      </div>

      {/* Score Submit */}
      {!scoreSubmitted ? (
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 mb-5 w-full max-w-sm">
          <h3 className="font-black text-center mb-3 text-yellow-300">Masukkan Namamu!</h3>
          <input
            type="text"
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            placeholder="Nama kamu..."
            maxLength={20}
            className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/50 font-bold text-center text-lg focus:outline-none focus:ring-2 focus:ring-purple-400 mb-3"
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
          <button
            onClick={handleSubmit}
            className="w-full py-3 rounded-xl font-black text-white text-lg transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)', boxShadow: '0 4px 20px rgba(16,185,129,0.4)' }}
          >
            💾 Simpan Skor
          </button>
        </div>
      ) : (
        <div className="text-center mb-5">
          <p className="text-green-400 font-black text-lg">✅ Skor tersimpan!</p>
        </div>
      )}

      {/* High Score Table */}
      {highScores.length > 0 && (
        <div className="w-full max-w-sm mb-6">
          <h3 className="font-black text-center text-yellow-300 mb-3">🏆 Papan Skor</h3>
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl overflow-hidden">
            {highScores.slice(0, 5).map((entry, i) => (
              <div
                key={i}
                className={`flex items-center justify-between px-4 py-2.5 border-b border-white/10 last:border-0 ${
                  entry.score === score && entry.name === (localName || 'Anonim') && scoreSubmitted
                    ? 'bg-yellow-400/20'
                    : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
                  <div>
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      {entry.name}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${entry.mode === 'quiz' ? 'bg-purple-500/40 text-purple-100' : 'bg-orange-500/40 text-orange-100'}`}>
                        {entry.mode === 'quiz' ? '🧠' : '👉'}
                      </span>
                    </div>
                    <div className="text-xs text-purple-300">Level {entry.level} · {entry.date}</div>
                  </div>
                </div>
                <span className="font-black text-yellow-300 text-lg">{entry.score.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Restart */}
      <button
        onClick={onRestart}
        className="px-10 py-4 text-xl font-black rounded-2xl text-white transition-all active:scale-95"
        style={{
          background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
          boxShadow: '0 0 30px rgba(124,58,237,0.5), 0 8px 20px rgba(0,0,0,0.4)',
        }}
      >
        🔄 Main Lagi!
      </button>
    </div>
  );
}
