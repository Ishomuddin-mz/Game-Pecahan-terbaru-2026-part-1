import { useEffect, useRef } from 'react';
import type { Question } from '../game/types';
import { FractionVisual, FractionLabel } from './FractionVisual';

interface Props {
  question: Question;
  selectedIndex: number | null;
  answerState: 'idle' | 'correct' | 'wrong';
  onAnswer: (index: number, rect: DOMRect) => void;
}

const SHAPE_CYCLE: Array<'circle' | 'rect' | 'bar'> = ['circle', 'rect', 'bar'];

function getShape(fraction: { denominator: number }, qIndex: number): 'circle' | 'rect' | 'bar' {
  // vary shape based on denominator for visual variety
  if (fraction.denominator === 2) return SHAPE_CYCLE[qIndex % 2 === 0 ? 0 : 2];
  if (fraction.denominator <= 4) return SHAPE_CYCLE[qIndex % 3];
  return fraction.denominator <= 6 ? 'rect' : 'bar';
}

let _qi = 0;
export function QuestionArea({ question, selectedIndex, answerState, onAnswer }: Props) {
  const questionShape = useRef<'circle' | 'rect' | 'bar'>('circle');
  const shapeIndexRef = useRef(0);

  useEffect(() => {
    shapeIndexRef.current = (_qi++) % 3;
    questionShape.current = getShape(question.fraction, shapeIndexRef.current);
  }, [question]);

  const handleButtonClick = (index: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onAnswer(index, rect);
  };

  const handleButtonTouch = (index: number, e: React.TouchEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onAnswer(index, rect);
  };

  const isIdentify = question.type === 'identify';
  const isShadeMatch = question.type === 'shade-match';
  const isCompare = question.type === 'compare';
  const isCount = question.type === 'count-parts';

  const optionColors = [
    { bg: 'from-blue-600/80 to-blue-700/80', border: 'border-blue-400/60', hover: 'hover:border-blue-300' },
    { bg: 'from-purple-600/80 to-purple-700/80', border: 'border-purple-400/60', hover: 'hover:border-purple-300' },
    { bg: 'from-pink-600/80 to-pink-700/80', border: 'border-pink-400/60', hover: 'hover:border-pink-300' },
    { bg: 'from-teal-600/80 to-teal-700/80', border: 'border-teal-400/60', hover: 'hover:border-teal-300' },
  ];

  return (
    <div className="flex flex-col items-center gap-4 px-3 pb-4 flex-1">
      {/* Prompt */}
      <div className="text-center">
        <p className="text-white font-bold text-lg md:text-xl leading-tight" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          {question.prompt}
        </p>
      </div>

      {/* Main Visual / Question Display */}
      <div className="flex flex-col items-center justify-center gap-3">
        {(isIdentify || isCount) && (
          <div
            className="rounded-2xl p-5 flex flex-col items-center gap-3 transition-all"
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '2px solid rgba(255,255,255,0.2)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
          >
            <FractionVisual
              fraction={question.fraction}
              size={110}
              shape={questionShape.current}
            />
            {isIdentify && (
              <p className="text-purple-200 text-sm">Pecahan apa ini?</p>
            )}
            {isCount && (
              <p className="text-purple-200 text-sm">Berapa bagian?</p>
            )}
          </div>
        )}

        {isShadeMatch && (
          <div className="text-center">
            <div
              className="inline-flex flex-col items-center rounded-2xl px-8 py-4 gap-1"
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '2px solid rgba(255,255,255,0.25)',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              }}
            >
              <p className="text-purple-200 text-sm mb-2">Pecahan Satuan:</p>
              <FractionLabel
                numerator={question.fraction.numerator}
                denominator={question.fraction.denominator}
                size="xl"
                color="white"
              />
            </div>
            <p className="text-purple-200 text-sm mt-2">Pilih gambar yang tepat ↓</p>
          </div>
        )}

        {isCompare && (
          <div className="text-center">
            <div className="inline-flex items-center gap-4 bg-white/10 border border-white/20 rounded-2xl px-6 py-3" style={{ backdropFilter: 'blur(8px)' }}>
              <div className="flex flex-col items-center gap-1">
                <FractionVisual fraction={question.options[0]} size={70} shape="circle" />
                <FractionLabel numerator={question.options[0].numerator} denominator={question.options[0].denominator} size="sm" />
              </div>
              <span className="text-2xl font-black text-white/40">vs</span>
              <div className="flex flex-col items-center gap-1">
                <FractionVisual fraction={question.options[1] ?? question.options[0]} size={70} shape="circle" />
                <FractionLabel numerator={(question.options[1] ?? question.options[0]).numerator} denominator={(question.options[1] ?? question.options[0]).denominator} size="sm" />
              </div>
            </div>
            <p className="text-purple-200 text-sm mt-2">Pilih yang lebih besar ↓</p>
          </div>
        )}
      </div>

      {/* Answer options */}
      <div className={`w-full max-w-md grid gap-3 ${isCompare ? 'grid-cols-2 max-w-xs' : 'grid-cols-2'}`}>
        {question.options.map((option, i) => {
          const isSelected = selectedIndex === i;
          const isCorrect = i === question.correctIndex;
          let stateStyle = '';
          let glowStyle = {};

          if (answerState !== 'idle' && isSelected) {
            if (answerState === 'correct') {
              stateStyle = 'border-green-400 bg-green-500/60 scale-105';
              glowStyle = { boxShadow: '0 0 20px rgba(74,222,128,0.7), 0 4px 12px rgba(0,0,0,0.3)' };
            } else {
              stateStyle = 'border-red-400 bg-red-500/50 scale-95';
              glowStyle = { boxShadow: '0 0 20px rgba(248,113,113,0.7), 0 4px 12px rgba(0,0,0,0.3)' };
            }
          } else if (answerState !== 'idle' && isCorrect && !isSelected) {
            stateStyle = 'border-green-400/70 bg-green-500/30';
            glowStyle = { boxShadow: '0 0 15px rgba(74,222,128,0.4)' };
          }

          const col = optionColors[i % optionColors.length];

          return (
            <button
              key={i}
              onClick={(e) => handleButtonClick(i, e)}
              onTouchEnd={(e) => {
                e.preventDefault();
                handleButtonTouch(i, e);
              }}
              disabled={answerState !== 'idle'}
              className={`relative flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border-2 font-black text-white transition-all duration-150 active:scale-95 select-none
                ${answerState === 'idle' ? `bg-gradient-to-br ${col.bg} ${col.border} ${col.hover} cursor-pointer` : `bg-gradient-to-br ${col.bg} ${col.border}`}
                ${stateStyle}
              `}
              style={{
                backdropFilter: 'blur(8px)',
                boxShadow: answerState === 'idle'
                  ? '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)'
                  : undefined,
                ...glowStyle,
                minHeight: isShadeMatch ? '120px' : undefined,
              }}
            >
              {/* Keyboard hint */}
              <div className="absolute top-1.5 left-2 text-white/40 text-xs font-bold">{i + 1}</div>

              {/* Option Content */}
              {isShadeMatch ? (
                <div className="flex flex-col items-center gap-1 pt-2">
                  <FractionVisual fraction={option} size={70} shape="circle" highlighted={isSelected && answerState === 'correct'} />
                  <FractionLabel numerator={option.numerator} denominator={option.denominator} size="sm" color="rgba(255,255,255,0.9)" />
                </div>
              ) : isCompare ? (
                <div className="flex flex-col items-center gap-2">
                  <FractionLabel numerator={option.numerator} denominator={option.denominator} size="xl" />
                  <span className="text-xs text-white/60">pilihan {i + 1}</span>
                </div>
              ) : isCount ? (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-3xl font-black">{option.denominator}</span>
                  <span className="text-xs text-white/70">bagian</span>
                </div>
              ) : (
                <FractionLabel numerator={option.numerator} denominator={option.denominator} size="lg" />
              )}

              {/* Answer feedback overlay */}
              {isSelected && answerState === 'correct' && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl">
                  <span className="text-4xl">✅</span>
                </div>
              )}
              {isSelected && answerState === 'wrong' && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl">
                  <span className="text-4xl">❌</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Keyboard hint */}
      <p className="text-purple-300/60 text-xs">Tekan 1, 2, 3, 4 untuk menjawab</p>
    </div>
  );
}
