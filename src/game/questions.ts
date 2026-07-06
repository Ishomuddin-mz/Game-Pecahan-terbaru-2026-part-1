import type { Question, Fraction } from './types';

// Unit fractions with numerator 1: 1/2, 1/3, 1/4, 1/5, 1/6, 1/8
const UNIT_FRACTIONS: Fraction[] = [
  { numerator: 1, denominator: 2 },
  { numerator: 1, denominator: 3 },
  { numerator: 1, denominator: 4 },
  { numerator: 1, denominator: 5 },
  { numerator: 1, denominator: 6 },
  { numerator: 1, denominator: 8 },
];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fractionEqual(a: Fraction, b: Fraction) {
  return a.numerator === b.numerator && a.denominator === b.denominator;
}

function getDistractors(correct: Fraction, count: number): Fraction[] {
  const pool = UNIT_FRACTIONS.filter((f) => !fractionEqual(f, correct));
  const shuffled = shuffle(pool);
  return shuffled.slice(0, count);
}

export function generateQuestion(level: number): Question {
  // Level gates which fraction types appear
  const available =
    level <= 2
      ? UNIT_FRACTIONS.slice(0, 3) // 1/2, 1/3, 1/4
      : level <= 4
      ? UNIT_FRACTIONS.slice(0, 5) // + 1/5, 1/6
      : UNIT_FRACTIONS; // all

  const types: Question['type'][] =
    level <= 1
      ? ['identify', 'shade-match']
      : level <= 2
      ? ['identify', 'shade-match', 'compare']
      : level <= 3
      ? ['identify', 'shade-match', 'compare', 'count-parts']
      : ['identify', 'shade-match', 'compare', 'count-parts', 'order', 'order']; // order more likely at high level

  const type = getRandom(types);
  const fraction = getRandom(available);

  if (type === 'identify') {
    // Show a fraction visual → pick the correct fraction label
    const distractors = getDistractors(fraction, 3);
    const options = shuffle([fraction, ...distractors]);
    const correctIndex = options.findIndex((f) => fractionEqual(f, fraction));
    return {
      type,
      fraction,
      options,
      correctIndex,
      visualParts: fraction.denominator,
      shadedParts: fraction.numerator,
      prompt: `Pecahan apakah yang ditunjukkan gambar di bawah?`,
    };
  }

  if (type === 'shade-match') {
    // Show a fraction label → pick the correct visual (represented as options with different shaded parts)
    // We'll encode it: options are fractions but represent visual choices
    const distractors = getDistractors(fraction, 3);
    const options = shuffle([fraction, ...distractors]);
    const correctIndex = options.findIndex((f) => fractionEqual(f, fraction));
    return {
      type,
      fraction,
      options,
      correctIndex,
      visualParts: fraction.denominator,
      shadedParts: fraction.numerator,
      prompt: `Pilih gambar yang menunjukkan pecahan  1/${fraction.denominator}`,
    };
  }

  if (type === 'compare') {
    // Which fraction is bigger? 1/a vs 1/b — bigger denominator = smaller fraction
    const other = getRandom(available.filter((f) => f.denominator !== fraction.denominator));
    // Correct answer is the one with smaller denominator (bigger value)
    const bigger = fraction.denominator < other.denominator ? fraction : other;
    // For compare, only 2 options
    const options = shuffle([fraction, other]);
    const correctIndex = options.findIndex((f) => fractionEqual(f, bigger));
    return {
      type,
      fraction,
      options, // Only 2 options for compare
      correctIndex,
      visualParts: fraction.denominator,
      shadedParts: 1,
      prompt: `Pecahan manakah yang LEBIH BESAR? (ingat: penyebut kecil = nilainya besar!)`,
    };
  }

  if (type === 'order') {
    // Ordering: pick 3 unit fractions, ask user to click in order (asc or desc)
    const chosen = shuffle(available).slice(0, 3);
    // Ensure they have different denominators
    const uniqueByDen = Array.from(new Map(chosen.map((f) => [f.denominator, f])).values());
    while (uniqueByDen.length < 3) {
      const extra = available.find(
        (f) => !uniqueByDen.some((u) => u.denominator === f.denominator)
      );
      if (extra) uniqueByDen.push(extra);
      else break;
    }
    const options = shuffle(uniqueByDen.slice(0, 3));
    const direction: 'asc' | 'desc' = Math.random() < 0.5 ? 'asc' : 'desc';
    // For unit fractions: smaller denominator = larger value
    // asc (smallest → largest) = sort by denominator DESC
    // desc (largest → smallest) = sort by denominator ASC
    const sortedByValue = [...options]
      .map((f, i) => ({ f, i }))
      .sort((a, b) =>
        direction === 'asc'
          ? b.f.denominator - a.f.denominator // ascending value = descending denominator
          : a.f.denominator - b.f.denominator // descending value = ascending denominator
      );
    const correctOrder = sortedByValue.map((x) => x.i);

    return {
      type: 'order',
      fraction: options[0],
      options,
      correctIndex: 0, // unused
      visualParts: options[0].denominator,
      shadedParts: 1,
      prompt:
        direction === 'asc'
          ? `Klik pecahan dari yang TERKECIL ke yang TERBESAR!`
          : `Klik pecahan dari yang TERBESAR ke yang TERKECIL!`,
      correctOrder,
      orderDirection: direction,
    };
  }

  // count-parts: how many equal parts does the shape have?
  const distractorDenoms = [2, 3, 4, 5, 6, 8].filter(
    (d) => d !== fraction.denominator
  );
  const shuffledDenoms = shuffle(distractorDenoms).slice(0, 3);
  const allDenoms = shuffle([fraction.denominator, ...shuffledDenoms]);
  const correctIndex = allDenoms.indexOf(fraction.denominator);
  const options = allDenoms.map((d) => ({ numerator: 1, denominator: d }));
  return {
    type: 'count-parts',
    fraction,
    options,
    correctIndex,
    visualParts: fraction.denominator,
    shadedParts: 1,
    prompt: `Gambar di bawah dibagi menjadi berapa bagian sama besar?`,
  };
}
