import type { Particle, FloatingText } from '../game/types';

interface Props {
  particles: Particle[];
  floatingTexts: FloatingText[];
}


export function ParticleCanvas({ particles, floatingTexts }: Props) {
  // We'll render this as an overlay div with absolutely positioned elements
  // for simplicity and to avoid canvas teardown issues
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => {
        const opacity = Math.max(0, p.life);
        const s = p.size * (0.5 + p.life * 0.5);
        if (p.shape === 'star') {
          return (
            <div
              key={p.id}
              className="absolute"
              style={{
                left: p.x - s,
                top: p.y - s,
                width: s * 2,
                height: s * 2,
                opacity,
                transform: `rotate(${(1 - p.life) * 360}deg)`,
              }}
            >
              <svg width={s * 2} height={s * 2}>
                <polygon
                  points={Array.from({ length: 10 }, (_, i) => {
                    const angle = (i * Math.PI) / 5 - Math.PI / 2;
                    const r = i % 2 === 0 ? s : s * 0.4;
                    return `${s + Math.cos(angle) * r},${s + Math.sin(angle) * r}`;
                  }).join(' ')}
                  fill={p.color}
                />
              </svg>
            </div>
          );
        }
        if (p.shape === 'square') {
          return (
            <div
              key={p.id}
              className="absolute rounded"
              style={{
                left: p.x - s / 2,
                top: p.y - s / 2,
                width: s,
                height: s,
                backgroundColor: p.color,
                opacity,
                transform: `rotate(${(1 - p.life) * 180}deg)`,
              }}
            />
          );
        }
        return (
          <div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.x - s / 2,
              top: p.y - s / 2,
              width: s,
              height: s,
              backgroundColor: p.color,
              opacity,
            }}
          />
        );
      })}

      {floatingTexts.map((f) => (
        <div
          key={f.id}
          className="absolute font-black text-center pointer-events-none select-none"
          style={{
            left: f.x,
            top: f.y,
            transform: 'translateX(-50%)',
            color: f.color,
            fontSize: f.fontSize,
            opacity: f.life,
            textShadow: '0 2px 8px rgba(0,0,0,0.8), 0 0 20px currentColor',
            whiteSpace: 'nowrap',
          }}
        >
          {f.text}
        </div>
      ))}
    </div>
  );
}
