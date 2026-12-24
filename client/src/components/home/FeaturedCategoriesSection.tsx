import Link from "next/link";
import type { CategoryOut } from "@/types/api";
import { ArrowRightIcon, BuildingIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface FeaturedCategoriesSectionProps {
  title?: string;
  subtitle?: string | null;
  categories: CategoryOut[];
}

export function FeaturedCategoriesSection({
  title = "Browse by Property Category",
  subtitle = "Explore verified flats, family houses, luxury villas, hotels, land plots, and commercial hubs.",
  categories,
}: FeaturedCategoriesSectionProps) {
  if (categories.length === 0) return null;

  const displayed = categories.slice(0, 11);
  const showExploreAllCard = displayed.length % 4 === 3;

  return (
    <section className="border-y border-slate-200/70 bg-gradient-to-b from-white to-slate-50/80 py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Property Categories"
          title={title}
          subtitle={subtitle}
          actionLabel="All Listings"
          actionHref="/properties"
        />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayed.map((category) => (
            <Link
              key={category.id}
              href={`/properties?category_slug=${encodeURIComponent(category.slug)}`}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_6px_22px_-8px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/80 hover:shadow-[0_20px_40px_-14px_rgba(6,78,59,0.16)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                {category.image ? (
                  <SafeImage
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-emerald-50 text-emerald-700">
                    <BuildingIcon className="h-9 w-9" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                  <h3 className="text-base font-extrabold tracking-tight drop-shadow-xs">
                    {category.name}
                  </h3>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-md transition-all group-hover:border-emerald-500 group-hover:bg-emerald-600">
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>

              {category.description ? (
                <div className="flex flex-1 items-center justify-between gap-2 px-4 py-3">
                  <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {category.description}
                  </p>
                </div>
              ) : null}
            </Link>
          ))}

          {showExploreAllCard ? (
            <Link
              href="/properties"
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-800/30 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-[0_14px_34px_-12px_rgba(2,6,23,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-12px_rgba(6,78,59,0.3)]"
            >
              <div>
                <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                  Full Marketplace
                </span>
                <h3 className="mt-4 text-xl font-extrabold tracking-tight">
                  Explore All Verified Listings
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Filter by Flat, House, Villa, Hotel, Land, Office, Shop, budget, and district.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-300">
                <span>Browse Marketplace</span>
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
