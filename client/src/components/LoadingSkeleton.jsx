export const SummaryCardsSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 divide-y divide-[#E4E4DF] overflow-hidden rounded-lg border border-[#E4E4DF] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className={`animate-pulse p-5 ${idx > 0 ? 'lg:border-l lg:border-[#E4E4DF]' : ''}`}
      >
        <div className="h-3.5 w-24 rounded bg-[#EAEAE5]" />
        <div className="mt-3 h-7 w-28 rounded bg-[#EAEAE5]" />
        <div className="mt-2 h-3 w-16 rounded bg-[#F0F0EC]" />
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="animate-pulse overflow-hidden rounded-lg border border-[#E4E4DF] bg-white divide-y divide-[#F0F0EC]">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="flex items-center justify-between gap-4 px-5 py-3.5">
        <div className="h-3.5 w-20 rounded bg-[#EAEAE5]" />
        <div className="h-3.5 w-28 rounded bg-[#EAEAE5]" />
        <div className="hidden h-3.5 w-44 rounded bg-[#F0F0EC] sm:block" />
        <div className="h-3.5 w-16 rounded bg-[#EAEAE5]" />
      </div>
    ))}
  </div>
);

export const ChartSkeleton = () => (
  <div className="animate-pulse rounded-lg border border-[#E4E4DF] bg-white p-6">
    <div className="h-4 w-40 rounded bg-[#EAEAE5]" />
    <div className="mt-2 h-3 w-56 rounded bg-[#F0F0EC]" />
    <div className="mt-6 h-64 w-full rounded-md bg-[#F6F6F4]" />
  </div>
);
