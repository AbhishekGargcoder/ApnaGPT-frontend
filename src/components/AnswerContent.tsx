import ReactMarkdown from 'react-markdown';
import { FiCopy, FiCheck } from 'react-icons/fi';
import { useState } from 'react';

interface AnswerContentProps {
  content: string;
  isStreaming?: boolean;
}

export default function AnswerContent({ content, isStreaming = false }: AnswerContentProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silently
    }
  };

  return (
    <div className="animate-fade-in-up">
      {/* Section header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-dark-border bg-dark-surface">
            <span className="h-2 w-2 rounded-full bg-accent-neutral" />
          </div>
          <span className="text-sm font-semibold text-dark-text">Answer</span>

          {/* Streaming indicator */}
          {isStreaming && (
            <div className="flex items-center gap-1.5 ml-1">
              <div className="w-1.5 h-1.5 rounded-full bg-accent-teal pulse-dot"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-accent-teal pulse-dot"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-accent-teal pulse-dot"></div>
            </div>
          )}
        </div>

        {/* Copy button (only when not streaming) */}
        {!isStreaming && content && (
          <button
            type="button"
            onClick={handleCopy}
            className="app-button flex items-center gap-1.5 rounded-lg border border-dark-border-subtle px-2.5 py-1.5 text-[11px] font-medium text-dark-text-tertiary hover:border-dark-border-hover hover:bg-dark-surface hover:text-dark-text"
            aria-label="Copy answer"
          >
            {copied ? (
              <>
                <FiCheck size={12} className="text-accent-teal" />
                <span className="text-accent-teal">Copied</span>
              </>
            ) : (
              <>
                <FiCopy size={12} />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Markdown content */}
      <div className={`markdown-content rounded-xl ${isStreaming ? 'typing-cursor' : ''}`}>
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
