import Link from "next/link";
import type { LocationOut, PopularLocationsContent } from "@/types/api";
import { ArrowRightIcon, MapPinIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface PopularLocationsSectionProps {
  title?: string;
  locations: LocationOut[];
  config?: PopularLocationsContent;
}

export function PopularLocationsSection({
  title = "Popular Locations",
  locations,
  config,
}: PopularLocationsSectionProps) {
  const limit = config?.limit ?? 8;
  const items = locations.slice(0, limit);

  if (items.length === 0) return null;

  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Explore Neighborhoods"
          title={title}
          subtitle={
            config?.subtitle ||
            "Discover high-demand residential and commercial hubs across Nepal."
          }
          actionLabel="Explore All Locations"
          actionHref="/properties"
        />

        <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {items.map((loc) => {
            const count = loc.property_count ?? 0;
            return (
              <Link
                key={loc.id}
                href={`/properties?location_slug=${encodeURIComponent(loc.slug)}`}
                className="group relative w-[74vw] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_6px_24px_-8px_rgba(15,23,42,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/70 hover:shadow-[0_22px_44px_-14px_rgba(6,78,59,0.2)] sm:w-auto sm:max-w-none sm:shrink"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                  <SafeImage
                    src={loc.image}
                    alt={loc.name}
                    fallbackLabel={loc.location_type}
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                  <span className="absolute top-3.5 left-3.5 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold tracking-wide text-slate-800 shadow-sm backdrop-blur-md">
                    {loc.location_type}
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-4.5 text-white">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h3 className="flex items-center gap-1.5 text-lg font-extrabold tracking-tight">
                          <MapPinIcon className="h-4 w-4 text-emerald-400" />
                          <span>{loc.name}</span>
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-200/95">
                          {count} {count === 1 ? "Property" : "Properties"} Available
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-all group-hover:border-emerald-500 group-hover:bg-emerald-600">
                        <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
