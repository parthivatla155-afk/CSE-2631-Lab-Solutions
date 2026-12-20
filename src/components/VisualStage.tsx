import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type {
  ArrayVisualStep,
  BalanceVisualStep,
  BarsVisualStep,
  DualListVisualStep,
  QuestionItem,
  StackVisualStep,
  TraceStep,
  TreeVisualStep,
} from '../types';
import { generateTrace } from '../algorithms/tracers';

interface VisualStageProps {
  question: QuestionItem;
  onStepsChange?: (steps: TraceStep[], activeIndex: number) => void;
}

const INPUT_LABELS: Record<string, string> = {
  array: 'Input Array',
  number: 'Decimal Integer',
  key: 'Search Key',
  target: 'Target Value',
  k: 'k (1-based)',
  value: 'VALUE',
  x: 'List X',
  y: 'List Y',
};

export function VisualStage({ question, onStepsChange }: VisualStageProps) {
  const initialValues = question.inputPresets[0]?.values ?? {};
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Reset state whenever the active question changes
  useEffect(() => {
    const next = question.inputPresets[0]?.values ?? {};
    setValues(next);
    setStepIdx(0);
    setPlaying(false);
  }, [question.id]);

  const steps = useMemo(() => generateTrace(question.algorithmKey, values), [question.algorithmKey, values]);
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];

  useEffect(() => {
    onStepsChange?.(steps, safeIdx);
  }, [steps, safeIdx, onStepsChange]);

  useEffect(() => {
    if (!playing) return;
    if (safeIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [playing, safeIdx, steps.length]);

  const fieldKeys = Object.keys(question.inputPresets[0]?.values ?? {});

  const handlePreset = (presetValues: Record<string, string>) => {
    setValues({ ...presetValues });
    setStepIdx(0);
    setPlaying(false);
  };

  const handleFieldChange = (field: string, val: string) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    setStepIdx(0);
    setPlaying(false);
  };

  const togglePlay = () => {
    if (safeIdx >= steps.length - 1) {
      setStepIdx(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  return (
    <section aria-label="Interactive Step Visualizer" className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Top toolbar: Presets & Editable Input */}
      <div className="p-4 sm:p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Interactive Trace</h2>
            <p className="text-xs text-slate-500 mt-0.5">{question.inputHint}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {question.inputPresets.map((preset) => {
              const isMatch = fieldKeys.every((k) => (values[k] ?? '') === (preset.values[k] ?? ''));
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handlePreset(preset.values)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isMatch
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {fieldKeys.map((field) => (
            <label key={field} className={`block ${field === 'array' && fieldKeys.length === 1 ? 'sm:col-span-2 lg:col-span-3' : field === 'array' ? 'sm:col-span-2' : ''}`}>
              <span className="block text-xs font-medium text-slate-600 mb-1">
                {INPUT_LABELS[field] ?? field}
              </span>
              <input
                type={field === 'number' || field === 'key' || field === 'k' || field === 'target' || field === 'value' ? 'number' : 'text'}
                value={values[field] ?? ''}
                onChange={(e) => handleFieldChange(field, e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Main visual canvas */}
      <div className="p-4 sm:p-6 bg-[#FAFBFC] min-h-[240px] flex flex-col justify-center">
        {currentStep && <StepCanvas step={currentStep} />}
      </div>

      {/* Annotation + Playback deck */}
      <div className="p-4 sm:p-5 border-t border-slate-200 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-sm text-slate-800 leading-relaxed">{currentStep?.description}</p>
            {currentStep?.output && (
              <p className="text-sm font-mono font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 inline-block">
                Output: {currentStep.output}
              </p>
            )}
          </div>
          {currentStep?.meta && currentStep.meta.length > 0 && (
            <div className="flex flex-wrap sm:flex-col sm:items-end gap-x-4 gap-y-1 shrink-0 text-xs text-slate-500">
              {currentStep.meta.map((m) => (
                <div key={m.label} className="whitespace-nowrap">
                  <span>{m.label}: </span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">{m.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              aria-label="Reset trace"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={safeIdx === 0}
              aria-label="Previous step"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : safeIdx >= steps.length - 1 ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx((p) => Math.min(steps.length - 1, p + 1));
              }}
              disabled={safeIdx >= steps.length - 1}
              aria-label="Next step"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={safeIdx}
              onChange={(e) => {
                setPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              aria-label="Trace step scrubber"
              className="w-28 sm:w-44 accent-blue-700 cursor-pointer"
            />
            <span className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
              Step {safeIdx + 1} / {steps.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCanvas({ step }: { step: TraceStep }) {
  switch (step.kind) {
    case 'array':
      return <ArrayCanvas step={step} />;
    case 'stack':
      return <StackCanvas step={step} />;
    case 'tree':
      return <TreeCanvas step={step} />;
    case 'bars':
      return <BarsCanvas step={step} />;
    case 'dual-list':
      return <DualListCanvas step={step} />;
    case 'balance':
      return <BalanceCanvas step={step} />;
  }
}

function ArrayCanvas({ step }: { step: ArrayVisualStep }) {
  if (step.array.length === 0) {
    return <p className="text-sm text-slate-500 text-center">No integers to display.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 py-2">
        {step.array.map((val, idx) => {
          const state = step.indices?.[idx];
          const ptrs = step.pointers?.filter((p) => p.index === idx) ?? [];
          const inBracket =
            step.bracketRange && idx >= step.bracketRange.start && idx <= step.bracketRange.end;

          let boxClass = 'bg-white border-slate-200 text-slate-900';
          if (state === 'match') boxClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
          else if (state === 'active') boxClass = 'bg-blue-50 border-blue-600 text-blue-900';
          else if (state === 'warn') boxClass = 'bg-amber-50 border-amber-500 text-amber-900';
          else if (state === 'range') boxClass = 'bg-sky-50 border-sky-400 text-sky-900';
          else if (state === 'muted') boxClass = 'bg-slate-100 border-slate-200 text-slate-400';

          return (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <div className="h-5 flex items-center gap-1">
                {ptrs.map((p, pi) => (
                  <span
                    key={pi}
                    className={`text-[11px] font-mono font-semibold leading-none ${
                      p.color === 'emerald'
                        ? 'text-emerald-700'
                        : p.color === 'amber'
                        ? 'text-amber-700'
                        : p.color === 'rose'
                        ? 'text-rose-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {p.label}
                  </span>
                ))}
              </div>
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg border flex items-center justify-center font-mono text-base sm:text-lg font-semibold tabular-nums transition-colors duration-150 ${boxClass} ${
                  inBracket ? 'ring-2 ring-blue-200' : ''
                }`}
              >
                {val}
              </div>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">[{idx}]</span>
            </div>
          );
        })}
      </div>

      {step.bracketRange && (
        <p className="text-center text-xs font-mono text-blue-700 font-medium">
          Range [{step.bracketRange.start}..{step.bracketRange.end}] — {step.bracketRange.label}
        </p>
      )}
    </div>
  );
}

function StackCanvas({ step }: { step: StackVisualStep }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
      <div className="md:col-span-3 space-y-2">
        <p className="text-xs font-medium text-slate-500">Recursion Call Stack (top = active call)</p>
        <div className="flex flex-col-reverse gap-2">
          {step.frames.map((frame, i) => (
            <div
              key={`${frame.fn}-${i}`}
              className={`px-3.5 py-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 transition-colors ${
                frame.active
                  ? 'bg-blue-50 border-blue-500 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <div className="min-w-0">
                <span className="font-mono text-sm font-semibold">{frame.fn}</span>
                <p className="text-xs text-slate-600 mt-0.5">{frame.detail}</p>
              </div>
              {frame.returned && (
                <span className="font-mono text-xs font-semibold text-emerald-700 shrink-0">
                  returns {frame.returned}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="md:col-span-2 bg-white border border-slate-200 rounded-lg p-5 text-center space-y-1.5">
        <p className="text-xs text-slate-500">Assembled Hex Output</p>
        <p className="font-mono text-3xl font-semibold tracking-wider text-slate-900 tabular-nums min-h-[40px]">
          {step.resultSoFar || '—'}
        </p>
        <p className="text-xs text-slate-500">Digits append while unwinding</p>
      </div>
    </div>
  );
}

function TreeCanvas({ step }: { step: TreeVisualStep }) {
  const effectiveSize = step.heapSize ?? step.nodes.length;
  const visibleNodes = step.nodes.slice(0, effectiveSize);

  if (visibleNodes.length === 0) {
    return <p className="text-sm text-slate-500 text-center">Tree is empty.</p>;
  }

  const levels = Math.floor(Math.log2(visibleNodes.length)) + 1;
  const width = 680;
  const levelHeight = 72;
  const height = Math.max(150, levels * levelHeight + 24);

  const coords = visibleNodes.map((_, idx) => {
    const level = Math.floor(Math.log2(idx + 1));
    const levelStart = 2 ** level - 1;
    const posInLevel = idx - levelStart;
    const nodesInLevel = 2 ** level;
    const x = ((posInLevel + 0.5) / nodesInLevel) * width;
    const y = 38 + level * levelHeight;
    return { x, y };
  });

  const isEdgeHighlighted = (p: number, c: number) =>
    step.highlightEdges?.some(([a, b]) => (a === p && b === c) || (a === c && b === p)) ?? false;

  return (
    <div className="space-y-4">
      <div className="w-full overflow-x-auto clean-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[680px] mx-auto block" role="img" aria-label="Binary tree diagram">
          {/* Edges */}
          {visibleNodes.map((_, idx) => {
            if (idx === 0) return null;
            const parent = Math.floor((idx - 1) / 2);
            const hl = isEdgeHighlighted(parent, idx);
            return (
              <line
                key={`e-${parent}-${idx}`}
                x1={coords[parent].x}
                y1={coords[parent].y}
                x2={coords[idx].x}
                y2={coords[idx].y}
                stroke={hl ? '#2563EB' : '#CBD5E1'}
                strokeWidth={hl ? 2.5 : 1.5}
              />
            );
          })}

          {/* Nodes */}
          {visibleNodes.map((val, idx) => {
            const state = step.nodeStates?.[idx];
            let fill = '#FFFFFF';
            let stroke = '#94A3B8';
            let textColor = '#0F172A';

            if (state === 'active') {
              fill = '#EFF6FF';
              stroke = '#1D4ED8';
              textColor = '#1E3A8A';
            } else if (state === 'match' || state === 'visited') {
              fill = '#ECFDF5';
              stroke = '#059669';
              textColor = '#065F46';
            } else if (state === 'warn') {
              fill = '#FFFBEB';
              stroke = '#D97706';
              textColor = '#92400E';
            } else if (state === 'deleted') {
              fill = '#FFF1F2';
              stroke = '#E11D48';
              textColor = '#881337';
            }

            return (
              <g key={`n-${idx}`}>
                <circle cx={coords[idx].x} cy={coords[idx].y} r={20} fill={fill} stroke={stroke} strokeWidth={2} />
                <text
                  x={coords[idx].x}
                  y={coords[idx].y + 5}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize="14"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {val}
                </text>
                <text
                  x={coords[idx].x}
                  y={coords[idx].y + 32}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  [{idx}]
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {step.visitedOrder && (
        <div className="text-center text-xs text-slate-600">
          <span>Traversal Order: </span>
          <span className="font-mono font-semibold text-slate-900">
            {step.visitedOrder.length ? step.visitedOrder.join(', ') : '—'}
          </span>
        </div>
      )}

      {step.showArray && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-slate-200/70">
          <span className="text-xs text-slate-500 mr-2">Array:</span>
          {step.nodes.map((val, idx) => {
            const outOfHeap = step.heapSize !== undefined && idx >= step.heapSize;
            const state = step.nodeStates?.[idx];
            return (
              <div
                key={`a-${idx}`}
                className={`px-2.5 py-1 rounded border font-mono text-xs tabular-nums ${
                  outOfHeap
                    ? 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                    : state === 'active'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 font-semibold'
                    : state === 'deleted'
                    ? 'bg-rose-50 border-rose-400 text-rose-800 font-semibold'
                    : state === 'match'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {val}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BarsCanvas({ step }: { step: BarsVisualStep }) {
  if (step.array.length === 0) {
    return <p className="text-sm text-slate-500 text-center">No integers to sort.</p>;
  }
  const maxVal = Math.max(...step.array.map((v) => Math.abs(v)), 1);

  return (
    <div className="flex items-end justify-center gap-2 sm:gap-3 h-44 px-2">
      {step.array.map((val, idx) => {
        const pct = Math.max(18, Math.round((Math.abs(val) / maxVal) * 100));
        let barColor = 'bg-slate-300';
        let labelColor = 'text-slate-700';
        let roleLabel = '';

        if (idx === step.keyIndex) {
          barColor = 'bg-blue-600';
          labelColor = 'text-blue-700 font-semibold';
          roleLabel = 'key';
        } else if (idx === step.compareIndex) {
          barColor = 'bg-amber-500';
          labelColor = 'text-amber-700 font-semibold';
          roleLabel = 'j';
        } else if (idx === step.shiftedIndex) {
          barColor = 'bg-sky-500';
          labelColor = 'text-sky-700';
          roleLabel = 'shift';
        } else if (idx <= step.sortedEnd) {
          barColor = 'bg-emerald-600';
          labelColor = 'text-emerald-800';
        }

        return (
          <div key={idx} className="flex flex-col items-center justify-end h-full w-10 sm:w-12 gap-1.5">
            <span className={`text-[11px] font-mono leading-none ${labelColor}`}>{roleLabel}</span>
            <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums">{val}</span>
            <div className={`w-full rounded-t-md transition-all duration-150 ${barColor}`} style={{ height: `${pct * 0.72}%` }} />
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">[{idx}]</span>
          </div>
        );
      })}
    </div>
  );
}

function DualListCanvas({ step }: { step: DualListVisualStep }) {
  const matchedX = new Set(step.matchedPairs.map((m) => m[0]));
  const matchedY = new Set(step.matchedPairs.map((m) => m[1]));

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-14 text-xs font-mono font-semibold text-slate-500">List X</span>
          {step.x.map((val, i) => {
            const isActive = step.activeX === i;
            const isMatched = matchedX.has(i);
            return (
              <div
                key={`x-${i}`}
                className={`w-12 h-11 rounded-lg border flex items-center justify-center font-mono text-sm font-semibold tabular-nums transition-colors ${
                  isActive
                    ? 'bg-blue-50 border-blue-600 text-blue-900'
                    : isMatched
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {val}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="w-14 text-xs font-mono font-semibold text-slate-500">List Y</span>
          {step.y.map((val, j) => {
            const isActive = step.activeY === j;
            const isMatched = matchedY.has(j);
            return (
              <div
                key={`y-${j}`}
                className={`w-12 h-11 rounded-lg border flex items-center justify-center font-mono text-sm font-semibold tabular-nums transition-colors ${
                  isActive
                    ? 'bg-blue-50 border-blue-600 text-blue-900'
                    : isMatched
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {val}
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
        <span className="text-xs font-medium text-slate-500">Matched pairs (|x − y| = {step.value}):</span>
        {step.matchedPairs.length === 0 ? (
          <span className="font-mono text-xs text-slate-400">None yet</span>
        ) : (
          <span className="font-mono font-semibold text-emerald-800">
            {step.matchedPairs.map((m) => `(${m[2]}, ${m[3]})`).join(', ')}
          </span>
        )}
      </div>
    </div>
  );
}

function BalanceCanvas({ step }: { step: BalanceVisualStep }) {
  const [p1, p2] = step.pairIndices ?? [-1, -1];
  const isFinalPair = step.matched && p1 !== p2 && p1 >= 0 && p2 >= 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {step.array.map((val, idx) => {
          const inPair = idx === p1 || idx === p2;
          return (
            <div
              key={idx}
              className={`min-w-12 px-3 h-12 rounded-lg border flex items-center justify-center font-mono text-base font-semibold tabular-nums transition-colors ${
                isFinalPair && inPair
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : inPair
                  ? 'bg-blue-50 border-blue-600 text-blue-900'
                  : isFinalPair
                  ? 'bg-slate-100 border-slate-300 text-slate-700'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              {val}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 text-center">
          <p className="text-xs text-slate-500">Total Sum</p>
          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">{step.totalSum}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 text-center">
          <p className="text-xs text-slate-500">Required Pair Sum</p>
          <p className="font-mono text-lg font-semibold text-blue-700 tabular-nums mt-0.5">
            {Number.isInteger(step.targetSum) ? step.targetSum : 'Odd (none)'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 text-center">
          <p className="text-xs text-slate-500">Balance Status</p>
          <p
            className={`font-mono text-sm font-semibold mt-1 ${
              step.matched === true
                ? 'text-emerald-700'
                : step.matched === false
                ? 'text-rose-700'
                : 'text-slate-600'
            }`}
          >
            {step.matched === true ? 'Balanced' : step.matched === false ? 'Impossible' : 'Scanning'}
          </p>
        </div>
      </div>
    </div>
  );
}
