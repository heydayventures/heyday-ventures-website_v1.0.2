/**
 * Shown the instant a link is clicked when the next route isn't prefetched
 * yet (dev compiles, slow networks), so navigation never looks frozen.
 */
export default function MarketingLoading() {
  return (
    <div role="status" aria-live="polite" className="route-loading">
      <span className="sr-only">Loading page</span>
      <div className="route-loading__bar" aria-hidden />
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-32 sm:px-6">
        <div className="route-loading__block h-3 w-28" />
        <div className="route-loading__block mt-5 h-10 w-[min(36rem,80%)]" />
        <div className="route-loading__block mt-4 h-4 w-[min(28rem,65%)]" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="route-loading__block h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
