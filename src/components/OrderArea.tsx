import type { Question } from '../game/types';
import { FractionVisual, FractionLabel } from './FractionVisual';

interface Props {
  question: Question;
  orderClicks: number[];
  answerState: 'idle' | 'correct' | 'wrong';
  onClick: (index: number, rect: DOMRect) => void;
}

export function OrderArea({ question, orderClicks, answerState, onClick }: Props) {
  const handle = (
    i: number,
    e: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>
  ) => {
    const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
    onClick(i, rect);
  };

  const total = question.options.length;
  const direction = question.orderDirection ?? 'asc';

  return (
    <div className="flex flex-col items-center gap-4 px-3 pb-4 flex-1">
      {/* Prompt */}
      <div className="text-center">
        <p className="text-white font-bold text-lg md:text-xl leading-tight" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          {question.prompt}
        </p>
      </div>

      {/* Direction arrow indicator */}
      <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5">
        <span className="text-xs text-purple-200 font-bold uppercase">
          {direction === 'asc' ? 'Kecil' : 'Besar'}
        </span>
        <span className="text-yellow-300 text-lg">→</span>
        <span className="text-xs text-purple-200 font-bold uppercase">
          {direction === 'asc' ? 'Besar' : 'Kecil'}
        </span>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2">
        {Array.from({ length: total }, (_, i) => {
          const filled = i < orderClicks.length;
          return (
            <div
              key={i}
              className={`flex items-center justify-center rounded-full font-black text-sm transition-all ${
                filled
                  ? 'w-9 h-9 bg-green-400 text-slate-900 scale-110'
                  : 'w-8 h-8 bg-white/10 text-white/50 border border-white/25'
              }`}
              style={filled ? { boxShadow: '0 0 12px rgba(74,222,128,0.6)' } : {}}
            >
              {i + 1}
            </div>
          );
        })}
      </div>

      {/* Options grid */}
      <div className={`w-full max-w-md grid gap-3 ${total === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {question.options.map((opt, i) => {
          const clickPos = orderClicks.indexOf(i);
          const isClicked = clickPos >= 0;

          let borderCls = 'border-cyan-400/60';
          let bgCls = 'from-cyan-600/80 to-teal-700/80';
          let extraStyle: React.CSSProperties = {
            boxShadow: '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
          };

          if (isClicked) {
            borderCls = 'border-green-400';
            bgCls = 'from-green-600/70 to-emerald-700/70';
            extraStyle = { boxShadow: '0 0 20px rgba(74,222,128,0.6)' };
          }

          if (answerState === 'wrong') {
            // Highlight the correct next one
            const nextExpected = question.correctOrder?.[orderClicks.length];
            if (nextExpected === i) {
              borderCls = 'border-yellow-300';
              extraStyle = { boxShadow: '0 0 20px rgba(250,204,21,0.6)' };
            }
          }

          return (
            <button
              key={i}
              onClick={(e) => handle(i, e)}
              onTouchEnd={(e) => {
                e.preventDefault();
                handle(i, e);
              }}
              disabled={isClicked || answerState !== 'idle'}
              className={`relative flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border-2 font-black text-white transition-all duration-150 active:scale-95 select-none bg-gradient-to-br ${bgCls} ${borderCls} ${
                !isClicked && answerState === 'idle' ? 'hover:scale-105 cursor-pointer' : ''
              }`}
              style={{
                backdropFilter: 'blur(8px)',
                minHeight: 130,
                ...extraStyle,
              }}
            >
              {isClicked && (
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-yellow-300 text-slate-900 flex items-center justify-center text-sm font-black shadow-lg">
                  {clickPos + 1}
                </div>
              )}
              <FractionVisual
                fraction={opt}
                size={56}
                shape="circle"
                highlighted={isClicked}
              />
              <FractionLabel numerator={opt.numerator} denominator={opt.denominator} size="md" />
            </button>
          );
        })}
      </div>

      <p className="text-purple-300/70 text-xs text-center px-4">
        💡 Ingat: penyebut kecil = nilai BESAR ·  penyebut besar = nilai KECIL
      </p>
    </div>
  );
}
