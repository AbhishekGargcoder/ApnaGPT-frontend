import { useState, useRef, useEffect } from 'react';
import { FiArrowUp, FiGlobe, FiLoader } from 'react-icons/fi';

interface SearchInputProps {
  onSubmit: (query: string) => void;
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
  variant?: 'hero' | 'inline';
}

export default function SearchInput({
  onSubmit,
  disabled = false,
  loading = false,
  placeholder = 'Ask anything...',
  variant = 'hero',
}: SearchInputProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [query]);

  const handleSubmit = () => {
    const trimmed = query.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setQuery('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isHero = variant === 'hero';
  const isDisabled = disabled || loading;
  const hasContent = query.trim().length > 0;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      aria-busy={loading}
      className={`relative w-full min-w-0
        ${isHero ? 'max-w-[720px]' : 'max-w-full'}
      `}
    >
      <div
        className={`
          relative flex items-end
          rounded-[22px]
          transition-all duration-300
          ${isHero
            ? `p-2.5 sm:p-3.5 ${isFocused
                ? 'bg-dark-bg-elevated border-accent-neutral/35 shadow-[0_0_0_3px_rgba(55,59,66,0.07),0_18px_48px_rgba(35,38,43,0.08)]'
                : 'bg-dark-bg-elevated border-dark-border shadow-[0_12px_36px_rgba(30,48,88,0.08)]'
              } border`
            : `p-2.5 bg-dark-bg-elevated border ${isFocused
                ? 'border-accent-neutral/30 shadow-[0_0_0_3px_rgba(55,59,66,0.06)]'
                : 'border-dark-border'
              }`
          }
        `}
      >
        {/* Glow effect behind input on focus (hero only) */}
        {isHero && isFocused && (
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(49,95,232,0.035) 0%, transparent 70%)',
            }}
          />
        )}

        <textarea
          ref={textareaRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={loading ? 'Searching the web…' : placeholder}
          disabled={isDisabled}
          rows={isHero ? 2 : 1}
          aria-label="Ask ApnaGPT"
          className={`
            min-w-0 flex-1 bg-transparent border-none outline-none resize-none
            text-dark-text placeholder:text-dark-text-muted
            ${isHero ? 'text-base px-2 sm:text-[15px]' : 'text-base px-2'}
            leading-6 min-h-[24px] relative z-10
          `}
          style={{ maxHeight: '200px' }}
        />

        <div className="flex items-center gap-1.5 relative z-10">
          {/* Submit button */}
          <button
            type="submit"
            disabled={!hasContent || isDisabled}
            className={`
              shrink-0 rounded-xl flex items-center justify-center
              app-button transition-all duration-200 cursor-pointer
              w-11 h-11
              ${
                hasContent && !disabled
                  ? 'bg-[#373B42] text-white shadow-md shadow-black/10 hover:bg-[#292D33] hover:scale-105'
                  : 'bg-dark-border text-dark-text-muted'
              }
              disabled:cursor-not-allowed disabled:hover:scale-100
            `}
            aria-label={loading ? 'Searching' : 'Send'}
          >
            {loading
              ? <FiLoader className="animate-spin" size={isHero ? 18 : 16} />
              : <FiArrowUp size={isHero ? 18 : 16} strokeWidth={2.5} />}
          </button>
        </div>
      </div>

      <div className={`flex items-center justify-between px-1 ${isHero ? 'mt-3.5' : 'mt-2'}`}>
        <div className="inline-flex items-center gap-1.5 text-[11px] text-dark-text-muted">
          <FiGlobe size={13} className="text-accent-teal" />
          <span>{loading ? 'Searching the web…' : 'Search the web'}</span>
        </div>
        <span className="hidden text-[10px] text-dark-text-muted sm:inline">
          Press <kbd className="rounded border border-dark-border px-1 py-0.5 font-sans">Enter</kbd> to search · Shift + Enter for a new line
        </span>
      </div>

      {isHero && (
        <p className="text-center text-[11px] text-dark-text-muted mt-3.5 px-4">
          AI-generated answers can be imperfect. Review sources when accuracy matters.
        </p>
      )}
    </form>
  );
}
