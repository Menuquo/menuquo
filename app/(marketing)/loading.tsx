/**
 * Loading state for dynamic marketing routes (Pricing reads live plans).
 * Keeps the floating header/footer in place while the page streams in.
 */
export default function MarketingLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="mx-auto w-full max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32 motion-safe:animate-pulse"
    >
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto h-3 w-20 rounded-full bg-primary/20" />
        <div className="mx-auto mt-4 h-10 w-96 max-w-full rounded-lg bg-stone-200/80" />
        <div className="mx-auto mt-4 h-4 w-2/3 rounded bg-stone-200/60" />
      </div>
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-warm-border bg-white p-8 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]"
          >
            <div className="h-5 w-24 rounded bg-stone-200/80" />
            <div className="mt-3 h-4 w-full rounded bg-stone-200/50" />
            <div className="mt-6 h-10 w-32 rounded-lg bg-stone-200/80" />
            <div className="mt-7 space-y-3">
              {Array.from({ length: 5 }).map((__, j) => (
                <div key={j} className="h-3.5 w-5/6 rounded bg-stone-200/50" />
              ))}
            </div>
            <div className="mt-8 h-12 w-full rounded-full bg-stone-200/70" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
