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

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((loc) => {
            const count = loc.property_count ?? 0;
            return (
              <Link
                key={loc.id}
                href={`/properties?location_slug=${encodeURIComponent(loc.slug)}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                  <SafeImage
                    src={loc.image}
                    alt={loc.name}
                    fallbackLabel={loc.location_type}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />

                  <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800 backdrop-blur-sm">
                    {loc.location_type}
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h3 className="flex items-center gap-1.5 text-lg font-bold tracking-tight">
                          <MapPinIcon className="h-4 w-4 text-emerald-400" />
                          <span>{loc.name}</span>
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-200">
                          {count} {count === 1 ? "Property" : "Properties"} Available
                        </p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors group-hover:bg-emerald-600">
                        <ArrowRightIcon className="h-4 w-4" />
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
