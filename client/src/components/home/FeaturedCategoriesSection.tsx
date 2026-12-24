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

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4">
          {displayed.map((category) => (
            <Link
              key={category.id}
              href={`/properties?category_slug=${encodeURIComponent(category.slug)}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_6px_22px_-8px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/80 hover:shadow-[0_20px_40px_-14px_rgba(6,78,59,0.16)] sm:rounded-3xl"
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
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-1.5 p-2.5 text-white sm:gap-2 sm:p-4">
                  <h3 className="text-xs font-extrabold tracking-tight drop-shadow-xs sm:text-base">
                    {category.name}
                  </h3>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-md transition-all group-hover:border-emerald-500 group-hover:bg-emerald-600 sm:h-8 sm:w-8">
                    <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5" />
                  </span>
                </div>
              </div>

              {category.description ? (
                <div className="flex flex-1 items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-3">
                  <p className="text-[11px] leading-relaxed text-slate-600 line-clamp-2 sm:text-xs">
                    {category.description}
                  </p>
                </div>
              ) : null}
            </Link>
          ))}

          {showExploreAllCard ? (
            <Link
              href="/properties"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-800/30 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-3.5 text-white shadow-[0_14px_34px_-12px_rgba(2,6,23,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-12px_rgba(6,78,59,0.3)] sm:rounded-3xl sm:p-6"
            >
              <div>
                <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 uppercase sm:px-3 sm:py-1 sm:text-[11px]">
                  Full Marketplace
                </span>
                <h3 className="mt-2.5 text-sm font-extrabold tracking-tight sm:mt-4 sm:text-xl">
                  Explore All Verified Listings
                </h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300 line-clamp-3 sm:mt-2 sm:text-xs sm:line-clamp-none">
                  Filter by Flat, House, Villa, Hotel, Land, Office, Shop, budget, and district.
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 sm:mt-6 sm:gap-2 sm:text-xs">
                <span>Browse Marketplace</span>
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 sm:h-4 sm:w-4" />
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
