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
  title = "Browse by Category",
  subtitle = "Explore curated real estate categories tailored to residential, land, and commercial buyers.",
  categories,
}: FeaturedCategoriesSectionProps) {
  if (categories.length === 0) return null;

  return (
    <section className="border-y border-slate-200/70 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Property Categories"
          title={title}
          subtitle={subtitle}
          actionLabel="All Listings"
          actionHref="/properties"
        />

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 12).map((category) => (
            <Link
              key={category.id}
              href={`/properties?category_slug=${encodeURIComponent(category.slug)}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/50 hover:shadow-md"
            >
              <div>
                <div className="mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-emerald-700 shadow-2xs">
                  {category.image ? (
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full"
                    />
                  ) : (
                    <BuildingIcon className="h-6 w-6" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800">
                  {category.name}
                </h3>
                {category.description ? (
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                    {category.description}
                  </p>
                ) : null}
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <span>Explore</span>
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
