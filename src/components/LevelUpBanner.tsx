interface Props {
  level: number;
  show: boolean;
}

export function LevelUpBanner({ level, show }: Props) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center z-30 pointer-events-none">
      <div
        className="text-center animate-level-up"
        style={{ animation: 'levelUp 1.8s ease-out forwards' }}
      >
        <div className="text-6xl mb-2">🎉</div>
        <div className="text-5xl font-black text-yellow-300" style={{ textShadow: '0 0 40px rgba(252,211,77,1), 0 2px 8px rgba(0,0,0,0.8)' }}>
          LEVEL UP!
        </div>
        <div className="text-3xl font-black text-white mt-2" style={{ textShadow: '0 0 20px rgba(255,255,255,0.8)' }}>
          Level {level}
        </div>
      </div>
    </div>
  );
}
