import { COURSE_OUTCOMES, EVALUATION_RUBRIC, PAPERS, QUESTIONS } from '../data/papers';

interface RubricViewProps {
  onSelectQuestion: (id: string) => void;
}

export function RubricView({ onSelectQuestion }: RubricViewProps) {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <p className="text-xs text-slate-500">ITER, Siksha &apos;O&apos; Anusandhan · CSE 2631 · B.Tech 3rd Semester</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-1 text-balance">
          Evaluation Rubric &amp; Course Outcomes
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
          All four lab test papers carry 15 maximum marks (3 questions × 5 marks each) within a 60-minute session. Every question maps to CO2 and Learning Level L3 (Application).
        </p>
      </div>

      {/* Rubric Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Marks Evaluation Scheme (per 5-mark question)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                <th className="py-3 px-5 w-28">Marks</th>
                <th className="py-3 px-5">Evaluation Criteria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {EVALUATION_RUBRIC.map((row) => (
                <tr key={row.marks}>
                  <td className="py-3 px-5 font-mono font-semibold text-slate-900 tabular-nums">{row.marks}</td>
                  <td className="py-3 px-5 text-slate-700">{row.criteria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Course Outcomes */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Course Outcomes (CO1–CO6)</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {COURSE_OUTCOMES.map((co) => (
            <div key={co.code} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
              <span className="font-mono text-xs font-semibold text-slate-900 w-12 shrink-0">{co.code}</span>
              <p className="text-sm text-slate-700 leading-relaxed">{co.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Paper Index */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Question Index Across All 4 Papers</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {PAPERS.map((paper) => {
            const pQuestions = QUESTIONS.filter((q) => q.paperId === paper.id);
            return (
              <div key={paper.id} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {paper.label}: {paper.title}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {paper.timeLimit} · {paper.maxMarks} marks · {paper.session}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {pQuestions.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onSelectQuestion(q.id)}
                      className="text-left px-3 py-2.5 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-mono text-slate-500">
                        Q{q.number} · {q.timeComplexity}
                      </span>
                      <p className="text-sm font-medium text-slate-900 mt-0.5 truncate">{q.shortTitle}</p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
