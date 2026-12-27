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

const LOCATION_LAYOUT = [
  {
    colSpan: "lg:col-span-5 lg:self-end",
    imageHeight: "h-[230px] sm:h-[260px] lg:h-[280px]",
  },
  {
    colSpan: "lg:col-span-4 lg:self-end",
    imageHeight: "h-[280px] sm:h-[340px] lg:h-[420px]",
  },
  {
    colSpan: "lg:col-span-3 lg:self-end",
    imageHeight: "h-[210px] sm:h-[230px] lg:h-[240px]",
  },
  {
    colSpan: "lg:col-span-3 lg:self-start",
    imageHeight: "h-[280px] sm:h-[330px] lg:h-[380px]",
  },
  {
    colSpan: "lg:col-span-5 lg:self-start",
    imageHeight: "h-[240px] sm:h-[280px] lg:h-[310px]",
  },
  {
    colSpan: "lg:col-span-4 lg:self-start",
    imageHeight: "h-[240px] sm:h-[280px] lg:h-[310px]",
  },
] as const;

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

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Explore Neighborhoods
            </p>
            <h2 className="mt-2.5 whitespace-pre-line text-[30px] leading-[1.12] font-normal tracking-[-0.03em] text-[#18181B] sm:text-[36px] lg:text-[42px]">
              {headingText}
            </h2>
          </div>

          <Link
            href="/properties"
            className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-[#18181B] transition-colors hover:text-[#1D352B]"
          >
            <span>View all locations</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Staggered Editorial Grid */}
        <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 sm:mt-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-7 lg:gap-y-12">
          {items.map((loc, index) => {
            const slot = LOCATION_LAYOUT[index % LOCATION_LAYOUT.length];
            const count = loc.property_count ?? 0;

            return (
              <Link
                key={loc.id}
                href={`/properties?location_slug=${encodeURIComponent(loc.slug)}`}
                className={cn("group block", slot.colSpan)}
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden rounded-[2px] bg-[#E7E5DF]",
                    slot.imageHeight
                  )}
                >
                  <SafeImage
                    src={loc.image}
                    alt={loc.name}
                    fallbackLabel={loc.location_type}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-medium tracking-[-0.01em] text-[#18181B] transition-colors group-hover:text-[#1D352B]">
                      {loc.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#71717A]">
                      {count} {count === 1 ? "property" : "properties"}
                    </p>
                  </div>

                  <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-[#52525B] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#18181B]" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
