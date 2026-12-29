import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/format";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  actionLabel?: string | null;
  actionHref?: string | null;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionHref,
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <h2 className="font-display mt-3 text-2xl leading-[1.15] font-bold tracking-[-0.03em] text-[#18181B] sm:text-3xl lg:text-[38px] lg:leading-[1.12]">
          {title}
        </h2>
      </div>

      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 hover:shadow-sm sm:self-auto"
        >
          <span>{actionLabel}</span>
          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
