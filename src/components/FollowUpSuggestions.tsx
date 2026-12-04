import { FiArrowRight } from 'react-icons/fi';

interface FollowUpSuggestionsProps {
  questions: string[];
  onSelect: (question: string) => void;
}

export default function FollowUpSuggestions({ questions, onSelect }: FollowUpSuggestionsProps) {
  if (!questions.length) return null;

  return (
    <div className="animate-fade-in-up">
      {/* Section header */}
      <div className="flex items-center gap-2.5 mb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-dark-border bg-dark-surface">
          <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2" className="text-accent-neutral"/>
            <path d="M6 4V8M4 6H8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className="text-accent-neutral"/>
          </svg>
        </div>
        <span className="text-sm font-semibold text-dark-text">Continue exploring</span>
        <div className="h-px flex-1 bg-dark-border-subtle" />
      </div>

      {/* Follow-up buttons */}
      <div className="grid gap-2 sm:grid-cols-2">
        {questions.map((q, idx) => (
          <button
            type="button"
            key={idx}
            onClick={() => onSelect(q)}
            className="app-button group flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-dark-border-subtle bg-white px-3.5 py-3 text-left hover:border-dark-border-hover hover:bg-source-hover animate-fade-in-up"
            style={{ animationDelay: `${idx * 0.06}s`, opacity: 0 }}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-dark-surface transition-colors group-hover:bg-dark-surface-hover">
                <span className="text-[10px] font-bold text-accent-neutral">
                  {idx + 1}
                </span>
              </div>
              <span className="line-clamp-2 text-xs leading-5 text-dark-text-secondary transition-colors group-hover:text-dark-text">
                {q}
              </span>
            </div>
            <FiArrowRight
              size={14}
              className="ml-1 shrink-0 text-dark-text-muted transition-all group-hover:translate-x-0.5 group-hover:text-dark-text"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
