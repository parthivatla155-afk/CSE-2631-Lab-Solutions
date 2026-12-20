export type AlgorithmKey =
  | 'check-reverse'
  | 'decimal-to-hex'
  | 'binary-search'
  | 'inorder-traversal'
  | 'max-heap-delete'
  | 'insertion-sort'
  | 'triplet-sum'
  | 'kth-largest-heap'
  | 'diff-pairs'
  | 'kth-smallest-heap'
  | 'pair-sum-remaining';

export interface SampleCase {
  label: string;
  input: string;
  expected: string;
}

export interface VivaQuestion {
  question: string;
  answer: string;
}

export interface QuestionItem {
  id: string;
  paperId: number;
  number: number;
  algorithmKey: AlgorithmKey;
  title: string;
  shortTitle: string;
  co: string;
  ll: string;
  marks: number;
  prompt: string;
  sampleCases: SampleCase[];
  alsoAppearsIn?: string;
  printedNote?: string;
  timeComplexity: string;
  spaceComplexity: string;
  approachSummary: string;
  inputHint: string;
  inputPresets: { label: string; values: Record<string, string> }[];
  javaCode: string;
  pythonCode: string;
  pseudocode: string;
  viva: VivaQuestion[];
}

export interface PaperMeta {
  id: number;
  label: string;
  title: string;
  timeLimit: string;
  maxMarks: number;
  session: string;
  imageUrl: string;
  imageAlt: string;
}

export interface TraceField {
  label: string;
  value: string;
}

export type ArrayVisualStep = {
  kind: 'array';
  array: number[];
  indices?: Record<number, 'active' | 'match' | 'warn' | 'muted' | 'range'>;
  pointers?: { index: number; label: string; color?: 'blue' | 'emerald' | 'amber' | 'rose' }[];
  bracketRange?: { start: number; end: number; label: string };
  description: string;
  output?: string;
  meta?: TraceField[];
};

export type StackFrame = {
  fn: string;
  detail: string;
  returned?: string;
  active?: boolean;
};

export type StackVisualStep = {
  kind: 'stack';
  frames: StackFrame[];
  resultSoFar: string;
  description: string;
  output?: string;
  meta?: TraceField[];
};

export type TreeVisualStep = {
  kind: 'tree';
  nodes: (number | null)[];
  heapSize?: number;
  nodeStates?: Record<number, 'active' | 'visited' | 'match' | 'warn' | 'deleted'>;
  highlightEdges?: [number, number][];
  visitedOrder?: number[];
  showArray?: boolean;
  description: string;
  output?: string;
  meta?: TraceField[];
};

export type BarsVisualStep = {
  kind: 'bars';
  array: number[];
  sortedEnd: number;
  keyIndex?: number;
  compareIndex?: number;
  shiftedIndex?: number;
  description: string;
  output?: string;
  meta?: TraceField[];
};

export type DualListVisualStep = {
  kind: 'dual-list';
  x: number[];
  y: number[];
  value: number;
  activeX?: number;
  activeY?: number;
  matchedPairs: [number, number, number, number][]; // [i, j, xVal, yVal]
  description: string;
  output?: string;
  meta?: TraceField[];
};

export type BalanceVisualStep = {
  kind: 'balance';
  array: number[];
  totalSum: number;
  targetSum: number;
  pairIndices?: [number, number];
  pairSum?: number;
  matched?: boolean;
  description: string;
  output?: string;
  meta?: TraceField[];
};

export type TraceStep =
  | ArrayVisualStep
  | StackVisualStep
  | TreeVisualStep
  | BarsVisualStep
  | DualListVisualStep
  | BalanceVisualStep;
