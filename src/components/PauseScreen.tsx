interface Props {
  score: number;
  level: number;
  onResume: () => void;
  onQuit: () => void;
}

export function PauseScreen({ score, level, onResume, onQuit }: Props) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center" style={{ background: 'rgba(10,5,30,0.85)', backdropFilter: 'blur(12px)' }}>
      <div className="flex flex-col items-center gap-6 text-white">
        <div className="text-6xl">⏸️</div>
        <h2 className="text-4xl font-black" style={{ textShadow: '0 0 20px rgba(139,92,246,0.8)' }}>JEDA</h2>

        <div className="flex gap-6 text-center">
          <div>
            <div className="text-3xl font-black text-yellow-300">{score.toLocaleString()}</div>
            <div className="text-sm text-purple-300">Skor</div>
          </div>
          <div>
            <div className="text-3xl font-black text-blue-300">{level}</div>
            <div className="text-sm text-purple-300">Level</div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-64">
          <button
            onClick={onResume}
            className="py-4 rounded-2xl font-black text-xl text-white transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #4F46E5)', boxShadow: '0 0 20px rgba(124,58,237,0.5)' }}
          >
            ▶️ Lanjutkan
          </button>
          <button
            onClick={onQuit}
            className="py-3 rounded-2xl font-bold text-lg text-white/70 bg-white/10 border border-white/20 hover:bg-white/15 transition-all active:scale-95"
          >
            🚪 Keluar
          </button>
        </div>

        <p className="text-purple-300/60 text-sm">Tekan P atau ESC untuk lanjut</p>
      </div>
    </div>
  );
}
