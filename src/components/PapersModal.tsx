import { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { PAPERS } from '../data/papers';

interface PapersModalProps {
  open: boolean;
  initialPaperId: number;
  onClose: () => void;
}

export function PapersModal({ open, initialPaperId, onClose }: PapersModalProps) {
  const [selectedId, setSelectedId] = useState(initialPaperId);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setSelectedId(initialPaperId);
    setZoomed(false);
  }, [initialPaperId, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const active = PAPERS.find((p) => p.id === selectedId) ?? PAPERS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Original Lab Test Papers"
      className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto clean-scroll">
            {PAPERS.map((paper) => (
              <button
                key={paper.id}
                type="button"
                onClick={() => {
                  setSelectedId(paper.id);
                  setZoomed(false);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedId === paper.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {paper.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              {zoomed ? 'Fit' : 'Zoom'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 p-4 sm:p-6 clean-scroll">
          <div className={zoomed ? 'w-[160%] max-w-none mx-auto' : 'max-w-3xl mx-auto'}>
            <img
              src={active.imageUrl}
              alt={active.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-lg border border-slate-200 bg-white"
            />
          </div>
        </div>

        <div className="px-4 sm:px-6 py-2.5 border-t border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            {active.label} · {active.title}
          </span>
          <span>
            {active.timeLimit} · {active.maxMarks} marks · {active.session}
          </span>
        </div>
      </div>
    </div>
  );
}
