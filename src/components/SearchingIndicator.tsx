export default function SearchingIndicator() {
  return (
    <div className="animate-fade-in-up space-y-8">
      {/* ── Sources Loading ── */}
      <div>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-dark-border bg-dark-surface">
            <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
              <path d="M6 1L11 4V8L6 11L1 8V4L6 1Z" stroke="currentColor" strokeWidth="1.2" className="text-accent-neutral"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-dark-text">Searching the web</span>
          <div className="flex items-center gap-1.5 ml-1">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-neutral pulse-dot"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-accent-neutral pulse-dot"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-accent-neutral pulse-dot"></div>
          </div>
        </div>

        {/* Skeleton source cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-source-bg border border-dark-border-subtle animate-fade-in-up"
              style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}
            >
              {/* Favicon + domain skeleton */}
              <div className="flex items-center gap-2 mb-2.5">
                <div className="shimmer w-4 h-4 rounded-sm shrink-0"></div>
                <div className="shimmer h-2.5 w-16 rounded-full"></div>
              </div>
              {/* Title skeleton */}
              <div className="space-y-1.5">
                <div className="shimmer h-2.5 w-full rounded-full"></div>
                <div className="shimmer h-2.5 w-3/4 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Answer Loading ── */}
      <div>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent-teal/10 bg-accent-teal/5">
            <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
              <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent-teal"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-dark-text">Generating answer</span>
          <div className="flex items-center gap-1.5 ml-1">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-teal pulse-dot"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-accent-teal pulse-dot"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-accent-teal pulse-dot"></div>
          </div>
        </div>

        {/* Answer content skeleton */}
        <div className="space-y-3 pl-0.5">
          <div className="shimmer h-3.5 w-full rounded-full"></div>
          <div className="shimmer h-3.5 w-11/12 rounded-full"></div>
          <div className="shimmer h-3.5 w-4/5 rounded-full"></div>
          <div className="shimmer h-3.5 w-9/12 rounded-full"></div>
          <div className="shimmer h-3.5 w-full rounded-full"></div>
          <div className="shimmer h-3.5 w-2/3 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
