/**
 * Lightweight route-level loading state shown while a dashboard/partner/admin
 * page streams in. Matches the Collage paper-card look so switching sections
 * feels immediate rather than frozen.
 */
export function PageSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="motion-safe:animate-pulse"
    >
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 w-full">
          <div className="h-3 w-24 rounded-full bg-primary/15" />
          <div className="mt-3 h-8 w-64 max-w-[70%] rounded-lg bg-stone-200/80" />
          <div className="mt-3 h-4 w-full max-w-xl rounded bg-stone-200/60" />
          <div className="mt-1.5 h-4 w-1/2 max-w-sm rounded bg-stone-200/60" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]"
          >
            <div className="h-3 w-20 rounded-full bg-stone-200/70" />
            <div className="mt-3 h-7 w-16 rounded-lg bg-stone-200/80" />
            <div className="mt-3 h-3 w-32 max-w-full rounded bg-stone-200/60" />
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-4 rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="h-4 w-40 rounded bg-stone-200/80" />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="size-8 shrink-0 rounded-full bg-stone-200/70" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-1/3 max-w-xs rounded bg-stone-200/70" />
              <div className="h-3 w-2/3 max-w-md rounded bg-stone-200/50" />
            </div>
          </div>
        ))}
      </div>

      <span className="sr-only">Loading…</span>
    </div>
  );
}
