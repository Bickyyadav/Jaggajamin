import Link from "next/link";
import type { PromotionalSectionContent } from "@/types/api";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

interface PromotionalSectionProps {
  title?: string;
  config: PromotionalSectionContent;
}

export function PromotionalSection({ title, config }: PromotionalSectionProps) {
  const heading = config.heading || title || "Discover Your Next Property Investment";
  const bgStyle = config.background_color
    ? { backgroundColor: config.background_color }
    : undefined;

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-12 sm:py-20">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div
          style={bgStyle}
          className="relative overflow-hidden rounded-2xl border border-emerald-900/30 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-[0_24px_60px_-20px_rgba(2,6,23,0.45)] sm:rounded-3xl sm:p-12 lg:p-14"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className={config.image_url ? "lg:col-span-7" : "lg:col-span-9"}>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>Featured Highlight</span>
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                {heading}
              </h2>
              {config.description ? (
                <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {config.description}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
                <Link
                  href={config.cta_link || "/properties"}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/30 transition-all hover:from-emerald-500 hover:to-teal-500 sm:w-auto"
                >
                  <span>{config.cta_text || "Explore Properties"}</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:w-auto"
                >
                  Talk to an Advisor
                </Link>
              </div>
            </div>

            {config.image_url ? (
              <div className="lg:col-span-5">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 bg-slate-800 shadow-2xl ring-1 ring-white/10">
                  <SafeImage
                    src={config.image_url}
                    alt={heading}
                    className="h-full w-full"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
