import type { GameMode, HighScoreEntry } from '../game/types';

interface Props {
  onSelect: (mode: GameMode) => void;
  onBack: () => void;
  highScores: HighScoreEntry[];
}

const MODES: Array<{
  id: GameMode;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
  glow: string;
  bulletPoints: string[];
  badge: string;
}> = [
  {
    id: 'quiz',
    title: 'MODE QUIZ',
    subtitle: 'Pilih Ganda + Urutan',
    emoji: '🧠',
    gradient: 'from-purple-600 via-indigo-600 to-blue-600',
    glow: 'rgba(139,92,246,0.5)',
    badge: '15 SOAL',
    bulletPoints: [
      '5 jenis: identifikasi · gambar · banding · hitung · urutkan',
      'Tekan 1-4 atau sentuh untuk jawab',
      'Selesaikan 15 soal untuk menang! 🏆',
    ],
  },
  {
    id: 'dragdrop',
    title: 'MODE DRAG & DROP',
    subtitle: 'Cocokkan Gambar & Label',
    emoji: '👉',
    gradient: 'from-orange-500 via-red-500 to-pink-600',
    glow: 'rgba(249,115,22,0.5)',
    badge: '5 RONDE',
    bulletPoints: [
      'Seret gambar pecahan ke label yang cocok',
      '3-5 pasangan per ronde',
      'Selesaikan 5 ronde untuk menang! 🏆',
    ],
  },
];

export function ModeSelectScreen({ onSelect, onBack, highScores }: Props) {
  const bestByMode = (mode: GameMode) => {
    const filtered = highScores.filter((h) => h.mode === mode);
    return filtered.length > 0 ? filtered[0].score : 0;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 text-white">
      <button
        onClick={onBack}
        className="self-start mb-4 text-sm text-purple-300 hover:text-white transition-colors flex items-center gap-1"
      >
        ← Kembali
      </button>

      <h2 className="text-3xl md:text-4xl font-black text-center mb-2" style={{ textShadow: '0 0 20px rgba(139,92,246,0.6)' }}>
        Pilih Mode Bermain
      </h2>
      <p className="text-purple-200 text-center mb-8 text-sm">Kedua mode punya papan skor terpisah! 🏆</p>

      <div className="w-full max-w-md flex flex-col gap-4">
        {MODES.map((m) => {
          const best = bestByMode(m.id);
          return (
            <button
              key={m.id}
              onClick={() => onSelect(m.id)}
              className={`group relative overflow-hidden text-left rounded-3xl p-5 border-2 border-white/20 transition-all duration-200 active:scale-95 hover:scale-[1.02] hover:border-white/40`}
              style={{
                background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                boxShadow: `0 0 30px ${m.glow}, 0 12px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)`,
              }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${m.gradient} opacity-95`} />
              <div className="relative flex items-start gap-4">
                <div className="text-6xl drop-shadow-lg">{m.emoji}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black leading-tight" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                      {m.title}
                    </h3>
                    <span className="text-white/70 text-xl group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-sm text-white/80 font-semibold">{m.subtitle}</p>
                    <span className="text-[10px] bg-black/40 text-yellow-200 px-2 py-0.5 rounded-full font-black tracking-wider">{m.badge}</span>
                  </div>
                  <ul className="space-y-0.5">
                    {m.bulletPoints.map((bp, i) => (
                      <li key={i} className="text-xs text-white/80 flex items-start gap-1.5">
                        <span className="text-yellow-300 mt-0.5">▸</span>
                        <span>{bp}</span>
                      </li>
                    ))}
                  </ul>
                  {best > 0 && (
                    <div className="mt-2 inline-flex items-center gap-1 bg-black/30 rounded-full px-3 py-1">
                      <span className="text-xs">🏆</span>
                      <span className="text-xs font-black text-yellow-300">Rekor: {best.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
