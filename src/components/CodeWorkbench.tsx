import { useState } from 'react';
import { Check, ChevronDown, Copy } from 'lucide-react';
import type { QuestionItem, TraceStep } from '../types';

interface CodeWorkbenchProps {
  question: QuestionItem;
  steps: TraceStep[];
  activeStepIndex: number;
}

type TabKey = 'java' | 'python' | 'pseudocode' | 'dryrun' | 'viva';

const JAVA_KEYWORDS = new Set([
  'import', 'public', 'private', 'static', 'class', 'void', 'int', 'long', 'boolean', 'char', 'final',
  'if', 'else', 'while', 'for', 'return', 'new', 'break', 'continue', 'true', 'false', 'null',
]);

const PY_KEYWORDS = new Set([
  'def', 'class', 'if', 'elif', 'else', 'while', 'for', 'in', 'return', 'and', 'or', 'not',
  'from', 'import', 'None', 'True', 'False', 'range', 'len', 'map', 'list', 'int', 'print', 'input', 'all', 'sum', 'set',
]);

function highlightLine(line: string, lang: 'java' | 'python' | 'pseudocode') {
  if (lang === 'pseudocode') {
    return <span className="text-slate-200">{line}</span>;
  }

  const trimmed = line.trim();
  const commentPrefix = lang === 'java' ? '//' : '#';
  if (trimmed.startsWith(commentPrefix)) {
    return <span className="text-slate-400 italic">{line}</span>;
  }

  const keywords = lang === 'java' ? JAVA_KEYWORDS : PY_KEYWORDS;
  // Simple safe tokenizer (strings, numbers, comments, identifiers, punctuation)
  const tokenRegex =
    lang === 'java'
      ? /(\/\/.*$|"[^"]*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g
      : /(#.*$|"[^"]*"|'[^']*'|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={`t-${lastIndex}`}>{line.slice(lastIndex, match.index)}</span>);
    }
    const tok = match[0];
    if (tok.startsWith('//') || tok.startsWith('#')) {
      parts.push(
        <span key={`c-${match.index}`} className="text-slate-400 italic">
          {tok}
        </span>
      );
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      parts.push(
        <span key={`s-${match.index}`} className="text-emerald-300">
          {tok}
        </span>
      );
    } else if (/^\d+$/.test(tok)) {
      parts.push(
        <span key={`n-${match.index}`} className="text-amber-300">
          {tok}
        </span>
      );
    } else if (keywords.has(tok)) {
      parts.push(
        <span key={`k-${match.index}`} className="text-sky-300 font-medium">
          {tok}
        </span>
      );
    } else {
      parts.push(<span key={`w-${match.index}`}>{tok}</span>);
    }
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < line.length) {
    parts.push(<span key={`end-${lastIndex}`}>{line.slice(lastIndex)}</span>);
  }

  return parts;
}

export function CodeWorkbench({ question, steps, activeStepIndex }: CodeWorkbenchProps) {
  const [tab, setTab] = useState<TabKey>('java');
  const [copied, setCopied] = useState(false);
  const [openViva, setOpenViva] = useState<number | null>(0);

  const codeText =
    tab === 'java' ? question.javaCode : tab === 'python' ? question.pythonCode : question.pseudocode;

  const isCodeTab = tab === 'java' || tab === 'python' || tab === 'pseudocode';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked in iframe
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'java', label: 'Java Code' },
    { key: 'python', label: 'Python' },
    { key: 'pseudocode', label: 'Algorithm' },
    { key: 'dryrun', label: `Dry Run (${steps.length})` },
    { key: 'viva', label: `Viva Q&A (${question.viva.length})` },
  ];

  return (
    <section aria-label="Solution Code and Viva" className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-4 sm:px-5 pt-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto clean-scroll -mb-px">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-700 text-blue-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {isCodeTab && (
          <button
            type="button"
            onClick={handleCopy}
            className="mb-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>

      {isCodeTab && (
        <div className="bg-[#0F172A] text-slate-100 overflow-x-auto dark-scroll">
          <pre className="p-4 sm:p-5 text-[13px] leading-[1.65] font-mono">
            <code>
              {codeText.split('\n').map((line, i) => (
                <div key={i} className="table-row">
                  <span className="table-cell select-none pr-4 text-right text-slate-500 text-xs tabular-nums">
                    {i + 1}
                  </span>
                  <span className="table-cell whitespace-pre">{highlightLine(line, tab)}</span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      )}

      {tab === 'dryrun' && (
        <div className="overflow-x-auto clean-scroll max-h-[420px]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-4 w-16">Step</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4 hidden sm:table-cell">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {steps.map((s, idx) => (
                <tr key={idx} className={idx === activeStepIndex ? 'bg-blue-50/70' : 'hover:bg-slate-50/70'}>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500 tabular-nums align-top">{idx + 1}</td>
                  <td className="py-2.5 px-4 text-slate-800 align-top">
                    <p>{s.description}</p>
                    {s.output && (
                      <p className="font-mono text-xs font-semibold text-emerald-700 mt-1">Output: {s.output}</p>
                    )}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-600 hidden sm:table-cell align-top">
                    {s.meta?.map((m) => `${m.label}: ${m.value}`).join(' · ') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'viva' && (
        <div className="divide-y divide-slate-200">
          <div className="px-5 py-3 bg-slate-50 text-xs text-slate-600">
            Examiner questions commonly asked during lab evaluation to award 5 / 5 marks instead of 4 / 5.
          </div>
          {question.viva.map((item, idx) => {
            const expanded = openViva === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenViva(expanded ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-medium text-slate-900">{item.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="px-5 pb-4 text-sm text-slate-700 leading-relaxed max-w-3xl">{item.answer}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
