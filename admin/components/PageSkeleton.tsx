type PageSkeletonProps = { rows?: number };

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`} />;
}

export default function PageSkeleton({ rows = 4 }: PageSkeletonProps) {
  return (
    <main role="status" aria-label="Loading page" className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="space-y-3">
          <SkeletonBlock className="h-9 w-56 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => <SkeletonBlock key={index} className="h-28" />)}
        </div>
        <div className="space-y-3">
          {Array.from({ length: rows }, (_, index) => <SkeletonBlock key={index} className="h-20" />)}
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </main>
  );
}
