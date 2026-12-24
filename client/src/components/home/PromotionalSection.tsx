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
    <section className="py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          style={bgStyle}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-8 text-white shadow-xl sm:p-12"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className={config.image_url ? "lg:col-span-7" : "lg:col-span-9"}>
              <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                Featured Highlight
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                {heading}
              </h2>
              {config.description ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {config.description}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={config.cta_link || "/properties"}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
                >
                  <span>{config.cta_text || "Explore Properties"}</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Talk to an Advisor
                </Link>
              </div>
            </div>

            {config.image_url ? (
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-slate-800 shadow-lg aspect-[16/10]">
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
