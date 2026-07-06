import { useMemo } from 'react';
import type { Fraction } from '../game/types';

interface Props {
  fraction: Fraction;
  size?: number;
  shape?: 'circle' | 'rect' | 'bar';
  highlighted?: boolean;
  className?: string;
}

export function FractionVisual({ fraction, size = 100, shape = 'circle', highlighted = false, className = '' }: Props) {
  const { numerator, denominator } = fraction;

  const segments = useMemo(() => {
    if (shape === 'circle') {
      return Array.from({ length: denominator }, (_, i) => {
        const startAngle = (i / denominator) * Math.PI * 2 - Math.PI / 2;
        const endAngle = ((i + 1) / denominator) * Math.PI * 2 - Math.PI / 2;
        const r = size / 2 - 4;
        const cx = size / 2;
        const cy = size / 2;

        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const largeArc = denominator === 1 ? 1 : 0;

        const d =
          denominator === 1
            ? `M ${cx} ${cy} m -${r} 0 a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 -${r * 2} 0`
            : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

        return { d, shaded: i < numerator };
      });
    }
    return [];
  }, [fraction, size, shape]);

  const gapPx = 3;

  if (shape === 'bar') {
    const totalW = size * 2;
    const h = size * 0.55;
    const partW = (totalW - gapPx * (denominator - 1)) / denominator;
    return (
      <svg width={totalW} height={h} className={className} style={{ filter: highlighted ? 'drop-shadow(0 0 8px rgba(255,215,0,0.9))' : undefined }}>
        {Array.from({ length: denominator }, (_, i) => (
          <rect
            key={i}
            x={i * (partW + gapPx)}
            y={0}
            width={partW}
            height={h}
            rx={4}
            fill={i < numerator ? '#FFD700' : 'rgba(255,255,255,0.15)'}
            stroke={i < numerator ? '#F59E0B' : 'rgba(255,255,255,0.3)'}
            strokeWidth={1.5}
          />
        ))}
      </svg>
    );
  }

  if (shape === 'rect') {
    const cols = denominator <= 4 ? denominator : Math.ceil(denominator / 2);
    const rows = Math.ceil(denominator / cols);
    const cellW = (size * 1.6) / cols;
    const cellH = (size * 0.8) / rows;
    const totalW = cellW * cols + gapPx * (cols - 1);
    const totalH = cellH * rows + gapPx * (rows - 1);
    return (
      <svg width={totalW} height={totalH} className={className} style={{ filter: highlighted ? 'drop-shadow(0 0 8px rgba(255,215,0,0.9))' : undefined }}>
        {Array.from({ length: denominator }, (_, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          return (
            <rect
              key={i}
              x={col * (cellW + gapPx)}
              y={row * (cellH + gapPx)}
              width={cellW}
              height={cellH}
              rx={6}
              fill={i < numerator ? '#A78BFA' : 'rgba(255,255,255,0.12)'}
              stroke={i < numerator ? '#7C3AED' : 'rgba(255,255,255,0.25)'}
              strokeWidth={1.5}
            />
          );
        })}
      </svg>
    );
  }

  // circle
  const r = size / 2 - 4;
  return (
    <svg
      width={size}
      height={size}
      className={className}
      style={{ filter: highlighted ? 'drop-shadow(0 0 10px rgba(255,215,0,0.9))' : undefined }}
    >
      {/* Outer ring */}
      <circle cx={size / 2} cy={size / 2} r={r + 2} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
      {segments.map((seg, i) => (
        <path
          key={i}
          d={seg.d}
          fill={seg.shaded ? '#60A5FA' : 'rgba(255,255,255,0.1)'}
          stroke="rgba(255,255,255,0.4)"
          strokeWidth={denominator > 1 ? 1.5 : 0}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

interface FractionLabelProps {
  numerator: number;
  denominator: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
}

export function FractionLabel({ numerator, denominator, size = 'md', color = 'white' }: FractionLabelProps) {
  const sizes = {
    sm: { num: 'text-lg', den: 'text-lg', line: 'w-6 h-0.5' },
    md: { num: 'text-2xl', den: 'text-2xl', line: 'w-8 h-0.5' },
    lg: { num: 'text-4xl', den: 'text-4xl', line: 'w-12 h-1' },
    xl: { num: 'text-5xl', den: 'text-5xl', line: 'w-16 h-1' },
  };
  const s = sizes[size];
  return (
    <div className="flex flex-col items-center leading-none gap-0.5" style={{ color }}>
      <span className={`${s.num} font-black`}>{numerator}</span>
      <div className={`${s.line} rounded-full`} style={{ backgroundColor: color }} />
      <span className={`${s.den} font-black`}>{denominator}</span>
    </div>
  );
}
