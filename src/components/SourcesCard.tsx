import { useState } from 'react';
import { FiExternalLink, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { getFaviconUrl, getDomainName } from '../lib/parser';
import type { Source } from '../types';

interface SourcesCardProps {
  sources: Source[];
}

export default function SourcesCard({ sources }: SourcesCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!sources.length) return null;

  const visibleSources = isExpanded ? sources : sources.slice(0, 4);
  const hasMore = sources.length > 4;

  return (
    <div className="animate-fade-in-up">
      {/* Section header */}
      <div className="flex items-center gap-2.5 mb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-dark-border bg-dark-surface">
          <FiExternalLink size={13} className="text-accent-neutral" />
        </div>
        <span className="text-sm font-semibold text-dark-text">Sources</span>
        <div className="h-px flex-1 bg-dark-border-subtle" />
        <span className="rounded-full bg-dark-surface px-2.5 py-1 text-[11px] font-medium tabular-nums text-dark-text-tertiary">
          {sources.length} {sources.length === 1 ? 'source' : 'sources'}
        </span>
      </div>

      {/* Sources grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {visibleSources.map((source, idx) => (
          <a
            key={idx}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="source-card group flex min-h-[132px] flex-col gap-3 rounded-xl border border-dark-border-subtle bg-white p-3.5 no-underline animate-fade-in-up hover:border-dark-border-hover hover:bg-source-hover"
            style={{ animationDelay: `${idx * 0.04}s`, opacity: 0 }}
          >
            {/* Domain row */}
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dark-border-subtle bg-white">
                <img
                  src={getFaviconUrl(source.url)}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
              <span className="truncate text-[11px] font-medium text-dark-text-tertiary">
                {getDomainName(source.url)}
              </span>
            </div>

            {/* Title */}
            <p className="line-clamp-2 flex-1 text-xs font-medium leading-5 text-dark-text-secondary transition-colors group-hover:text-dark-text">
              {source.title}
            </p>

            {/* External link icon */}
            <div className="flex items-center justify-between mt-auto">
              <span className="text-[10px] text-dark-text-muted">
                #{idx + 1}
              </span>
              <FiExternalLink
                size={11}
                className="text-dark-text-muted transition-all duration-200
                  group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
          </a>
        ))}
      </div>

      {/* Show more/less toggle */}
      {hasMore && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="app-button mx-auto mt-2.5 flex items-center gap-1.5 rounded-lg px-3 py-1.5
            text-[11px] text-dark-text-tertiary hover:text-dark-text-secondary
            hover:bg-dark-surface transition-all duration-200 cursor-pointer
            font-medium mx-auto"
        >
          {isExpanded ? (
            <>
              Show less <FiChevronUp size={12} />
            </>
          ) : (
            <>
              Show {sources.length - 4} more <FiChevronDown size={12} />
            </>
          )}
        </button>
      )}
    </div>
  );
}