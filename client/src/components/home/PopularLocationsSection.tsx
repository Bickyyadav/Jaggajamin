import Link from "next/link";
import type { LocationOut, PopularLocationsContent } from "@/types/api";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/format";

interface PopularLocationsSectionProps {
  title?: string;
  locations: LocationOut[];
  config?: PopularLocationsContent;
}

export function PopularLocationsSection({
  title,
  locations,
  config,
}: PopularLocationsSectionProps) {
  const limit = config?.limit ?? 6;
  const items = locations.slice(0, limit);

  if (items.length === 0) return null;

  const headingText =
    title && title.trim() && title.trim() !== "Popular Locations"
      ? title.trim()
      : "Explore Nepal, one\nneighborhood at a time.";

  const subtitleText = config?.subtitle?.trim();
  const [featuredLocation, ...secondaryLocations] = items;
  const hasOddSecondary = secondaryLocations.length % 2 === 1;

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-5 border-b border-[#E7E6E2] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#1D352B]"
                aria-hidden="true"
              />
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                Explore Neighborhoods
              </p>
            </div>
            <h2 className="font-display mt-2.5 whitespace-pre-line text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[36px] sm:leading-[1.12] lg:text-[42px]">
              {headingText}
            </h2>
            {subtitleText ? (
              <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-[#52525B] sm:text-[14px]">
                {subtitleText}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end sm:gap-2.5">
            <Link
              href="/properties"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-4.5 py-2 text-[12px] font-medium text-[#18181B] shadow-2xs transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
            >
              <span>View all locations</span>
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Atlas Spotlight + Postcard Mosaic */}
        <div className="mt-9 grid grid-cols-1 gap-5 sm:mt-10 lg:grid-cols-12 lg:gap-6">
          {/* Lead Spotlight Card */}
          <Link
            href={`/properties?location_slug=${encodeURIComponent(featuredLocation.slug)}`}
            className={cn(
              "group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[10px] bg-[#18181B] ring-1 ring-black/10 transition-shadow duration-300 hover:shadow-[0_22px_45px_-16px_rgba(24,24,27,0.32)] sm:min-h-[400px]",
              secondaryLocations.length > 0
                ? "lg:col-span-5 lg:min-h-[520px]"
                : "lg:col-span-12 lg:min-h-[440px]"
            )}
          >
            <SafeImage
              src={featuredLocation.image}
              alt={featuredLocation.name}
              fallbackLabel={featuredLocation.location_type}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111916]/90 via-[#111916]/30 to-[#111916]/25"
              aria-hidden="true"
            />

            {/* Top Badges */}
            <div className="relative z-10 flex items-center justify-between gap-2 p-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B]/65 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.12em] text-white uppercase backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
                Spotlight
              </span>
              <span className="rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-[#18181B] uppercase backdrop-blur-sm">
                {featuredLocation.location_type}
              </span>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 flex items-end justify-between gap-4 p-5 sm:p-6">
              <div className="min-w-0">
                <h3 className="font-display truncate text-[26px] leading-tight font-semibold tracking-[-0.025em] text-white sm:text-[32px]">
                  {featuredLocation.name}
                </h3>
              </div>

              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#18181B] shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:bg-[#1D352B] group-hover:text-white">
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>

          {/* Secondary Location Postcards */}
          {secondaryLocations.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7 lg:gap-6">
              {secondaryLocations.map((loc, idx) => {
                const isWideTail =
                  hasOddSecondary && idx === secondaryLocations.length - 1;

                return (
                  <Link
                    key={loc.id}
                    href={`/properties?location_slug=${encodeURIComponent(loc.slug)}`}
                    className={cn(
                      "group flex flex-col",
                      isWideTail && "sm:col-span-2 sm:flex-row sm:items-center sm:gap-5"
                    )}
                  >
                    <div
                      className={cn(
                        "relative overflow-hidden rounded-[6px] bg-[#E7E5DF] ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-[0_16px_34px_-14px_rgba(24,24,27,0.22)]",
                        isWideTail
                          ? "h-[185px] w-full shrink-0 sm:h-[175px] sm:w-[46%]"
                          : "h-[195px] w-full"
                      )}
                    >
                      <SafeImage
                        src={loc.image}
                        alt={loc.name}
                        fallbackLabel={loc.location_type}
                        className="h-full w-full object-cover transition-transform duration-600 ease-out group-hover:scale-[1.05]"
                      />
                      <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-[#F7F6F2]/92 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.08em] text-[#18181B] uppercase backdrop-blur-sm">
                        {loc.location_type}
                      </span>
                    </div>

                    <div
                      className={cn(
                        "flex flex-1 items-center justify-between gap-3 pt-3",
                        isWideTail && "sm:border-t sm:border-[#E7E6E2] sm:py-4"
                      )}
                    >
                      <div className="min-w-0">
                        <h3 className="font-display truncate text-[17px] font-semibold tracking-[-0.02em] text-[#18181B] transition-colors duration-200 group-hover:text-[#1D352B]">
                          {loc.name}
                        </h3>
                      </div>

                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7E6E2] text-[#52525B] transition-all duration-200 group-hover:border-[#1D352B] group-hover:bg-[#1D352B] group-hover:text-white">
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
