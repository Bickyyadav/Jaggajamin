export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-52 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="h-4 w-72 animate-pulse rounded-md bg-slate-200/60" />
        </div>
        <div className="h-9 w-32 animate-pulse rounded-xl bg-slate-200/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-26 animate-pulse rounded-2xl border border-slate-200/70 bg-white"
          />
        ))}
      </div>

      <div className="h-80 animate-pulse rounded-2xl border border-slate-200/70 bg-white" />
    </div>
  );
}
