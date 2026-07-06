export type GameState = 'start' | 'mode-select' | 'playing' | 'paused' | 'gameover' | 'victory';
export type GameMode = 'quiz' | 'dragdrop';

export interface Fraction {
  numerator: number;
  denominator: number;
}

export interface Question {
  type: 'identify' | 'compare' | 'count-parts' | 'shade-match' | 'order';
  fraction: Fraction;
  options: Fraction[];
  correctIndex: number;
  visualParts: number; // how many parts the shape is divided into
  shadedParts: number; // how many parts are shaded
  prompt: string;
  // For 'order' type: correct order of options (array of indices representing smallest → largest)
  correctOrder?: number[];
  orderDirection?: 'asc' | 'desc'; // ascending = smallest to largest
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'star' | 'square';
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  fontSize: number;
}

export interface HighScoreEntry {
  name: string;
  score: number;
  date: string;
  level: number;
  mode: GameMode;
}

export interface DragPair {
  id: string;
  fraction: Fraction;
}

export interface DragRound {
  visuals: DragPair[]; // shown as visuals (draggable or targets)
  labels: DragPair[]; // shown as labels (draggable or targets)
  // For each label id, which visual id is correct
  correctMap: Record<string, string>;
}
