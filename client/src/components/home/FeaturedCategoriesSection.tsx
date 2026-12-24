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
    <section className="border-y border-slate-200/70 bg-gradient-to-b from-white to-slate-50/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Property Categories"
          title={title}
          subtitle={subtitle}
          actionLabel="All Listings"
          actionHref="/properties"
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 12).map((category) => (
            <Link
              key={category.id}
              href={`/properties?category_slug=${encodeURIComponent(category.slug)}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4.5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/80 hover:shadow-[0_18px_36px_-12px_rgba(6,78,59,0.14)]"
            >
              <div>
                <div className="mb-3.5 flex h-13 w-13 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 text-emerald-700 shadow-2xs ring-1 ring-white transition-transform duration-300 group-hover:scale-105">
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
                <h3 className="text-sm font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-800">
                  {category.name}
                </h3>
                {category.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2">
                    {category.description}
                  </p>
                ) : null}
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <span>Explore</span>
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
