export const SummaryCardsSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="h-8 w-8 rounded-lg bg-slate-200" />
        </div>
        <div className="mt-4 h-7 w-32 rounded bg-slate-200" />
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="flex items-center justify-between gap-4 py-2">
        <div className="h-4 w-24 rounded bg-slate-200" />
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="hidden h-4 w-40 rounded bg-slate-200 sm:block" />
        <div className="h-4 w-20 rounded bg-slate-200" />
      </div>
    ))}
  </div>
);

export const ChartSkeleton = () => (
  <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
    <div className="h-5 w-44 rounded bg-slate-200" />
    <div className="mt-2 h-3 w-64 rounded bg-slate-100" />
    <div className="mt-6 h-64 w-full rounded-xl bg-slate-100" />
  </div>
);
