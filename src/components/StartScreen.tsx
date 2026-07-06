import { useEffect, useState } from 'react';
import type { HighScoreEntry } from '../game/types';
import { FractionLabel, FractionVisual } from './FractionVisual';

interface Props {
  onStart: () => void; // navigates to mode select
  highScores: HighScoreEntry[];
}

const DEMO_FRACS = [
  { numerator: 1, denominator: 2, emoji: '🍕', label: 'Setengah' },
  { numerator: 1, denominator: 3, emoji: '🍰', label: 'Sepertiga' },
  { numerator: 1, denominator: 4, emoji: '🍊', label: 'Seperempat' },
  { numerator: 1, denominator: 6, emoji: '🍫', label: 'Seperenam' },
];

const TIPS = [
  '💡 Pecahan satuan punya pembilang 1!',
  '💡 1/2 lebih besar dari 1/4 !',
  '💡 Semakin kecil penyebut, semakin BESAR nilainya!',
  '💡 1/3 artinya 1 dari 3 bagian yang sama!',
  '💡 Urutan kecil→besar: 1/8, 1/6, 1/4, 1/3, 1/2',
  '💡 Bandingkan pecahan dengan melihat bagiannya!',
];

export function StartScreen({ onStart, highScores }: Props) {
  const [tip, setTip] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setTip((t) => (t + 1) % TIPS.length);
        setVisible(true);
      }, 400);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 text-white">
      {/* Header */}
      <div className="text-center mb-6 float-anim">
        <div className="text-6xl mb-2">🍕</div>
        <h1 className="text-5xl md:text-6xl font-black leading-none mb-1 shimmer-text">
          PETUALANGAN
        </h1>
        <h1 className="text-5xl md:text-6xl font-black leading-none mb-3"
          style={{ color: '#FBBF24', textShadow: '0 0 40px rgba(251,191,36,0.7), 0 2px 0 rgba(0,0,0,0.5)' }}>
          PECAHAN!
        </h1>
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5">
          <span className="text-sm text-purple-200 font-semibold">📚 Matematika Kelas 4 · Pecahan Satuan</span>
        </div>
      </div>

      {/* Fraction showcase */}
      <div className="flex items-end justify-center gap-4 mb-6">
        {DEMO_FRACS.map((f, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-2 bg-white/8 border border-white/15 rounded-2xl p-3 transition-transform hover:scale-105"
            style={{ animation: `float ${4 + i * 0.8}s ease-in-out infinite`, animationDelay: `${i * 0.3}s` }}
          >
            <FractionVisual fraction={{ numerator: f.numerator, denominator: f.denominator }} size={56} shape="circle" />
            <FractionLabel numerator={f.numerator} denominator={f.denominator} size="sm" color="#C4B5FD" />
            <span className="text-xs text-purple-300/70">{f.label}</span>
          </div>
        ))}
      </div>

      {/* Tip ticker */}
      <div
        className="mb-5 bg-indigo-900/40 border border-indigo-400/30 rounded-xl px-5 py-3 max-w-sm w-full text-center transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <p className="text-sm text-indigo-200 font-semibold">{TIPS[tip]}</p>
      </div>

      {/* How to play */}
      <div className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-2xl p-5 mb-6 max-w-sm w-full">
        <h3 className="font-black text-lg mb-3 text-yellow-300 text-center flex items-center justify-center gap-2">
          <span>📖</span> Cara Bermain
        </h3>
        <div className="space-y-2 text-sm text-purple-100">
          {[
            ['🎯', 'Jawab 15 soal pecahan atau selesaikan 5 ronde!'],
            ['🔢', 'Termasuk: bandingkan & urutkan pecahan!'],
            ['⏱️', 'Jawab cepat → poin lebih banyak!'],
            ['🔥', 'Combo Bonus untuk jawaban beruntun!'],
            ['❤️', '3 nyawa — hati-hati jangan salah!'],
            ['⌨️', 'Tekan 1–4 atau sentuh · Drag untuk mode 2'],
          ].map(([icon, text], i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="flex-shrink-0">{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Button */}
      <button
        onClick={onStart}
        className="relative group px-12 py-5 text-2xl font-black rounded-2xl text-white mb-3 transition-all duration-150 active:scale-95 hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 50%, #4F46E5 100%)',
          boxShadow: '0 0 40px rgba(139,92,246,0.5), 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.25)',
        }}
      >
        <span className="relative z-10">🚀 PILIH MODE!</span>
        {/* Pulse ring */}
        <div className="absolute inset-0 rounded-2xl border-2 border-purple-400/50"
          style={{ animation: 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
      </button>

      <p className="text-purple-300 text-sm mb-2 font-semibold">2 Mode: 🧠 Quiz  ·  👉 Drag & Drop</p>
      <p className="text-purple-400/60 text-xs mb-6">Tekan Enter atau Spasi</p>

      {/* High scores */}
      {highScores.length > 0 && (
        <div className="w-full max-w-sm">
          <h3 className="font-black text-center text-yellow-300 mb-3 flex items-center justify-center gap-2">
            <span>🏆</span> Papan Skor Terbaik
          </h3>
          <div className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-2xl overflow-hidden">
            {highScores.slice(0, 5).map((entry, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-4 py-3 border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl w-8 text-center">{['🥇','🥈','🥉','4️⃣','5️⃣'][i]}</span>
                  <div>
                    <div className="font-bold text-sm leading-tight flex items-center gap-1.5">
                      {entry.name}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${entry.mode === 'quiz' ? 'bg-purple-500/40 text-purple-100' : 'bg-orange-500/40 text-orange-100'}`}>
                        {entry.mode === 'quiz' ? '🧠 QUIZ' : '👉 DRAG'}
                      </span>
                    </div>
                    <div className="text-xs text-purple-400">Lvl {entry.level} · {entry.date}</div>
                  </div>
                </div>
                <span className="font-black text-yellow-300 text-lg">{entry.score.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
