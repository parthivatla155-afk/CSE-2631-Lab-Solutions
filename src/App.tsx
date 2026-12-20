import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileImage,
  Menu,
  X,
} from 'lucide-react';
import { PAPERS, QUESTIONS } from './data/papers';
import type { TraceStep } from './types';
import { VisualStage } from './components/VisualStage';
import { CodeWorkbench } from './components/CodeWorkbench';
import { RubricView } from './components/RubricView';
import { PapersModal } from './components/PapersModal';

const STORAGE_KEY = 'cse2631-practiced-v1';

export default function App() {
  const [view, setView] = useState<'question' | 'rubric'>('question');
  const [activeId, setActiveId] = useState<string>(QUESTIONS[0].id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [papersModalOpen, setPapersModalOpen] = useState(false);
  const [modalPaperId, setModalPaperId] = useState(1);

  const [practiced, setPracticed] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [traceSteps, setTraceSteps] = useState<TraceStep[]>([]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(practiced));
    } catch {
      // Ignore storage errors
    }
  }, [practiced]);

  const activeIndex = useMemo(
    () => Math.max(0, QUESTIONS.findIndex((q) => q.id === activeId)),
    [activeId]
  );
  const activeQuestion = QUESTIONS[activeIndex];
  const activePaper = PAPERS.find((p) => p.id === activeQuestion.paperId) ?? PAPERS[0];

  const isPracticed = practiced.includes(activeQuestion.id);

  const togglePracticed = (id: string) => {
    setPracticed((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectPaper = (paperId: number) => {
    const first = QUESTIONS.find((q) => q.paperId === paperId);
    if (first) {
      setActiveId(first.id);
      setView('question');
      setMobileNavOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const selectQuestion = (id: string) => {
    setActiveId(id);
    setView('question');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPaperPhoto = (paperId: number) => {
    setModalPaperId(paperId);
    setPapersModalOpen(true);
  };

  const handleStepsChange = useCallback((steps: TraceStep[], idx: number) => {
    setTraceSteps(steps);
    setActiveStepIndex(idx);
  }, []);

  const prevQuestion = activeIndex > 0 ? QUESTIONS[activeIndex - 1] : null;
  const nextQuestion = activeIndex < QUESTIONS.length - 1 ? QUESTIONS[activeIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900 flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => selectQuestion(QUESTIONS[0].id)}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            CSE 2631 Lab
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {PAPERS.map((paper) => {
              const isActive = view === 'question' && activeQuestion.paperId === paper.id;
              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => selectPaper(paper.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-blue-700 text-slate-900'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {paper.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setView('rubric');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'rubric'
                  ? 'border-blue-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Rubric
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openPaperPhoto(view === 'question' ? activePaper.id : 1)}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Original Papers
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Toggle question menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile collapsible navigation */}
      {mobileNavOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PAPERS.map((paper) => (
              <button
                key={paper.id}
                type="button"
                onClick={() => selectPaper(paper.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  view === 'question' && activeQuestion.paperId === paper.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {paper.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setView('rubric');
                setMobileNavOpen(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                view === 'rubric' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Rubric
            </button>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto clean-scroll">
            {PAPERS.map((paper) => (
              <div key={paper.id} className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">{paper.label}</p>
                {QUESTIONS.filter((q) => q.paperId === paper.id).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectQuestion(q.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 cursor-pointer ${
                      view === 'question' && q.id === activeId
                        ? 'bg-blue-50 text-blue-800 font-medium'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">
                      Q{q.number}. {q.shortTitle}
                    </span>
                    {practiced.includes(q.id) && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Two-Zone Study Workbench */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex-1 flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Left Sidebar: All 4 Papers & 12 Questions */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-24 space-y-5">
            <div className="flex items-baseline justify-between px-1">
              <span className="text-xs font-semibold text-slate-500">All Lab Questions</span>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {practiced.length} / {QUESTIONS.length} done
              </span>
            </div>

            <div className="space-y-4">
              {PAPERS.map((paper) => {
                const pQuestions = QUESTIONS.filter((q) => q.paperId === paper.id);
                return (
                  <div key={paper.id} className="space-y-1">
                    <div className="px-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">{paper.label}</span>
                      <span className="text-[11px] text-slate-400">{paper.maxMarks} marks</span>
                    </div>
                    <ul className="space-y-0.5">
                      {pQuestions.map((q) => {
                        const selected = view === 'question' && q.id === activeId;
                        const done = practiced.includes(q.id);
                        return (
                          <li key={q.id}>
                            <button
                              type="button"
                              onClick={() => selectQuestion(q.id)}
                              className={`w-full text-left px-2.5 py-2 rounded-lg text-sm flex items-center gap-2.5 transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-white border border-slate-200 text-blue-700 font-medium shadow-xs'
                                  : 'border border-transparent text-slate-700 hover:bg-white/70 hover:text-slate-900'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <Circle
                                  className={`w-4 h-4 shrink-0 ${
                                    selected ? 'text-blue-400' : 'text-slate-300'
                                  }`}
                                />
                              )}
                              <span className="truncate">
                                Q{q.number}. {q.shortTitle}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Primary Stage */}
        <main className="flex-1 min-w-0 space-y-6">
          {view === 'rubric' ? (
            <RubricView onSelectQuestion={selectQuestion} />
          ) : (
            <>
              {/* Question Header */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{activePaper.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>Question {activeQuestion.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.marks} marks</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.co}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.ll}</span>
                    {activeQuestion.alsoAppearsIn && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeQuestion.alsoAppearsIn}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPaperPhoto(activePaper.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileImage className="w-3.5 h-3.5" />
                      Paper Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePracticed(activeQuestion.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isPracticed
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {isPracticed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      {isPracticed ? 'Practiced' : 'Mark Done'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
                    {activeQuestion.title}
                  </h1>
                  <p className="text-[15px] text-slate-700 leading-relaxed max-w-3xl">
                    {activeQuestion.prompt}
                  </p>
                </div>

                {/* Sample cases from the printed paper */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {activeQuestion.sampleCases.map((sc) => (
                    <div
                      key={sc.label}
                      className="bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3 space-y-1"
                    >
                      <p className="text-xs font-medium text-slate-500">{sc.label}</p>
                      <p className="text-xs font-mono text-slate-800 break-words">
                        <span className="text-slate-500">Input: </span>
                        {sc.input}
                      </p>
                      <p className="text-xs font-mono text-slate-900 font-medium break-words">
                        <span className="text-slate-500 font-normal">Output: </span>
                        {sc.expected}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Approach & Complexity row */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                    <span className="font-medium text-slate-900">Approach: </span>
                    {activeQuestion.approachSummary}
                  </p>
                  <div className="flex sm:flex-col gap-4 sm:gap-1 shrink-0 text-xs">
                    <div>
                      <span className="text-slate-500">Time: </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {activeQuestion.timeComplexity}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Space: </span>
                      <span className="font-mono font-semibold text-slate-900">
                        {activeQuestion.spaceComplexity}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Optional printed-paper discrepancy note */}
                {activeQuestion.printedNote && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-xs text-amber-950 leading-relaxed">
                    {activeQuestion.printedNote}
                  </div>
                )}
              </div>

              {/* Interactive Live Runner & Visualizer */}
              <VisualStage question={activeQuestion} onStepsChange={handleStepsChange} />

              {/* Code, Dry Run Table, and Viva Q&A */}
              <CodeWorkbench
                question={activeQuestion}
                steps={traceSteps}
                activeStepIndex={activeStepIndex}
              />

              {/* Prev / Next Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-4">
                {prevQuestion ? (
                  <button
                    type="button"
                    onClick={() => selectQuestion(prevQuestion.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-sm text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-slate-400" />
                    <span className="truncate max-w-[200px]">
                      P{prevQuestion.paperId} Q{prevQuestion.number}: {prevQuestion.shortTitle}
                    </span>
                  </button>
                ) : (
                  <span />
                )}
                {nextQuestion && (
                  <button
                    type="button"
                    onClick={() => selectQuestion(nextQuestion.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-sm text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="truncate max-w-[200px]">
                      P{nextQuestion.paperId} Q{nextQuestion.number}: {nextQuestion.shortTitle}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>ITER, Siksha &apos;O&apos; Anusandhan University · Algorithm Analysis &amp; Design-1 (CSE 2631)</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setView('rubric');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Marking Rubric
            </button>
            <button
              type="button"
              onClick={() => openPaperPhoto(1)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              View Original Papers
            </button>
          </div>
        </div>
      </footer>

      <PapersModal
        open={papersModalOpen}
        initialPaperId={modalPaperId}
        onClose={() => setPapersModalOpen(false)}
      />
    </div>
  );
}
