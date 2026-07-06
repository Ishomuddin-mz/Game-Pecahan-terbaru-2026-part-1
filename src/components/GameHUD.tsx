interface Props {
  score: number;
  level: number;
  lives: number;
  maxLives: number;
  streak: number;
  combo: number;
  timeLeft: number;
  maxTime: number;
  progress: number; // 0..total
  total: number;
  progressLabel: string; // "Soal" or "Ronde"
  onPause: () => void;
}

export function GameHUD({
  score, level, lives, maxLives, streak, combo,
  timeLeft, maxTime, progress, total, progressLabel, onPause,
}: Props) {
  const pct = maxTime > 0 ? timeLeft / maxTime : 0;
  const timerColor = pct > 0.5 ? '#4ADE80' : pct > 0.25 ? '#FACC15' : '#F87171';
  const progressPct = total > 0 ? (progress / total) * 100 : 0;

  return (
    <div className="flex flex-col gap-2 px-3 pt-3 pb-1">
      {/* Top row */}
      <div className="flex items-center justify-between gap-2">
        {/* Score */}
        <div className="flex flex-col">
          <span className="text-xs text-purple-300 font-semibold uppercase tracking-widest">Skor</span>
          <span className="text-2xl font-black text-yellow-300 leading-none">{score.toLocaleString()}</span>
        </div>

        {/* Lives */}
        <div className="flex items-center gap-1">
          {Array.from({ length: maxLives }, (_, i) => (
            <span
              key={i}
              className="text-2xl transition-all duration-300"
              style={{
                filter: i < lives ? 'none' : 'grayscale(1) opacity(0.3)',
                transform: i < lives ? 'scale(1)' : 'scale(0.8)',
              }}
            >
              ❤️
            </span>
          ))}
        </div>

        {/* Level + Pause */}
        <div className="flex items-center gap-2">
          <div className="text-center">
            <span className="text-xs text-purple-300 font-semibold uppercase tracking-widest block">Level</span>
            <span className="text-2xl font-black text-blue-300 leading-none">{level}</span>
          </div>
          <button
            onClick={onPause}
            className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-xl transition-all active:scale-90 hover:bg-white/20"
          >
            ⏸
          </button>
        </div>
      </div>

      {/* Progress bar (X/15) */}
      <div className="relative">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-purple-300 font-bold uppercase tracking-widest">
            {progressLabel} {progress} / {total}
          </span>
          <span className="text-[10px] text-purple-300 font-bold">{Math.round(progressPct)}%</span>
        </div>
        <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, #A78BFA, #60A5FA, #34D399)',
              boxShadow: '0 0 8px rgba(167,139,250,0.6)',
            }}
          />
        </div>
      </div>

      {/* Timer bar */}
      <div className="relative h-3 bg-white/15 rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{
            width: `${pct * 100}%`,
            backgroundColor: timerColor,
            boxShadow: `0 0 10px ${timerColor}`,
            transition: 'width 0.95s linear, background-color 0.3s',
          }}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-black text-white/80">
          ⏱ {timeLeft}s
        </div>
      </div>

      {/* Streak/Combo indicator */}
      {(streak >= 2 || combo >= 2) && (
        <div className="flex items-center gap-2">
          {streak >= 2 && (
            <div className="flex items-center gap-1 bg-orange-500/20 border border-orange-400/30 rounded-full px-3 py-1">
              <span className="text-sm">⚡</span>
              <span className="text-xs font-black text-orange-300">Streak x{streak}</span>
            </div>
          )}
          {combo >= 3 && (
            <div className="flex items-center gap-1 bg-yellow-500/20 border border-yellow-400/30 rounded-full px-3 py-1 animate-pulse">
              <span className="text-sm">🔥</span>
              <span className="text-xs font-black text-yellow-300">COMBO x{combo}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
