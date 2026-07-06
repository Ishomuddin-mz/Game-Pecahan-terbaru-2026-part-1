import type { Question } from '../game/types';
import { FractionVisual, FractionLabel } from './FractionVisual';

interface Props {
  question: Question;
  answerState: 'idle' | 'correct' | 'wrong';
}

const CORRECT_MSGS = [
  'Luar biasa! 🌟',
  'Hebat sekali! 🎉',
  'Kamu pintar! ⭐',
  'Mantap! 🚀',
  'Sempurna! 💫',
  'Tepat sekali! ✨',
];

function getHint(question: Question): string {
  const { fraction, type } = question;
  const den = fraction.denominator;
  const names: Record<number, string> = {
    2: 'setengah',
    3: 'sepertiga',
    4: 'seperempat',
    5: 'seperlima',
    6: 'seperenam',
    8: 'seperdelapan',
  };
  const name = names[den] || `seper${den}`;

  if (type === 'identify' || type === 'shade-match') {
    return `1/${den} disebut "${name}" — artinya 1 dari ${den} bagian yang sama!`;
  }
  if (type === 'compare') {
    return `Ingat: semakin kecil penyebut (bawah), semakin BESAR nilai pecahannya!`;
  }
  return `Bentuk dibagi menjadi ${den} bagian yang sama besar.`;
}

let msgIdx = 0;
export function AnswerFeedbackBar({ question, answerState }: Props) {
  if (answerState === 'idle') return null;

  const isCorrect = answerState === 'correct';
  const msg = isCorrect ? CORRECT_MSGS[(msgIdx++) % CORRECT_MSGS.length] : '😅 Belum tepat...';
  const hint = !isCorrect ? getHint(question) : '';
  const correctFrac = question.options[question.correctIndex];

  return (
    <div
      className={`mx-3 rounded-2xl p-3 flex items-center gap-3 transition-all ${
        isCorrect
          ? 'bg-green-500/20 border border-green-400/40'
          : 'bg-red-500/20 border border-red-400/40'
      }`}
    >
      <div className="text-2xl">{isCorrect ? '✅' : '❌'}</div>
      <div className="flex-1">
        <p className={`font-black text-sm ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>{msg}</p>
        {!isCorrect && (
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs text-white/60">Jawaban benar:</p>
            <FractionLabel
              numerator={correctFrac.numerator}
              denominator={correctFrac.denominator}
              size="sm"
              color="#FCD34D"
            />
          </div>
        )}
        {hint && <p className="text-xs text-orange-200/80 mt-1">{hint}</p>}
      </div>
      {isCorrect && (
        <FractionVisual fraction={question.fraction} size={44} shape="circle" highlighted />
      )}
    </div>
  );
}
