type PageSkeletonProps = {
  className?: string;
  rows?: number;
};

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-slate-300 dark:bg-slate-700 ${className}`} />;
}

export function BookingPageSkeleton() {
  return (
    <main
      className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-8"
      role="status"
      aria-label="Loading booking page"
    >
      <div className="mx-auto max-w-5xl">
        <p className="mb-4 inline-flex items-center gap-3 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" />
          Loading booking page
        </p>
        <div className="mb-8 space-y-3">
          <SkeletonBlock className="h-9 w-44" />
          <SkeletonBlock className="h-4 w-40" />
          <SkeletonBlock className="h-9 w-80 max-w-full" />
          <SkeletonBlock className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto]">
          <SkeletonBlock className="h-[68px]" />
          <SkeletonBlock className="h-[68px]" />
          <SkeletonBlock className="h-[68px]" />
          <SkeletonBlock className="h-12 self-end" />
        </div>
        <div className="mt-8 space-y-4">
          <SkeletonBlock className="h-7 w-48" />
          {Array.from({ length: 3 }, (_, index) => (
            <SkeletonBlock key={index} className="h-32" />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function PageSkeleton({ className = "", rows = 4 }: PageSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className={`min-h-screen bg-slate-50 px-4 py-10 sm:px-6 ${className}`}
    >
      <div className="mx-auto max-w-6xl animate-pulse space-y-8">
        <div className="space-y-3">
          <SkeletonBlock className="h-9 w-56 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <SkeletonBlock key={index} className="h-28" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: rows }, (_, index) => (
            <SkeletonBlock key={index} className="h-20" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
