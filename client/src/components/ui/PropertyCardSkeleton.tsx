import { cn } from "@/lib/format";

export function PropertyCardSkeleton({ variant = "grid" }: { variant?: "grid" | "list" }) {
  const isList = variant === "list";

  return (
    <div
      className={cn(
        "animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white",
        isList ? "flex flex-col sm:flex-row" : "flex flex-col"
      )}
    >
      <div
        className={cn(
          "bg-slate-200",
          isList ? "h-56 w-full shrink-0 sm:h-auto sm:w-72 md:w-80" : "aspect-[16/10] w-full"
        )}
      />
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="h-6 w-36 rounded-md bg-slate-200" />
          <div className="mt-2.5 h-5 w-4/5 rounded-md bg-slate-200" />
          <div className="mt-2 h-4 w-2/3 rounded-md bg-slate-100" />
        </div>
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex gap-4">
            <div className="h-4 w-16 rounded bg-slate-100" />
            <div className="h-4 w-16 rounded bg-slate-100" />
            <div className="h-4 w-20 rounded bg-slate-100" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="h-3.5 w-24 rounded bg-slate-100" />
            <div className="h-8 w-28 rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
