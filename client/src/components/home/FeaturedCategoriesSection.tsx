import Link from "next/link";
import type { CategoryOut } from "@/types/api";
import { ArrowRightIcon, BuildingIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

interface FeaturedCategoriesSectionProps {
  title?: string;
  subtitle?: string | null;
  categories: CategoryOut[];
}

const EDITORIAL_LAYOUT = [
  {
    colSpan: "lg:col-span-7",
    imageHeight: "h-[240px] sm:h-[310px] lg:h-[360px]",
  },
  {
    colSpan: "lg:col-span-5",
    imageHeight: "h-[220px] sm:h-[260px] lg:h-[290px]",
  },
  {
    colSpan: "lg:col-span-4",
    imageHeight: "h-[260px] sm:h-[330px] lg:h-[380px]",
  },
  {
    colSpan: "lg:col-span-8",
    imageHeight: "h-[240px] sm:h-[290px] lg:h-[330px]",
  },
  {
    colSpan: "lg:col-span-6",
    imageHeight: "h-[230px] sm:h-[270px] lg:h-[295px]",
  },
  {
    colSpan: "lg:col-span-6",
    imageHeight: "h-[230px] sm:h-[270px] lg:h-[295px]",
  },
] as const;

export function FeaturedCategoriesSection({
  title,
  subtitle,
  categories,
}: FeaturedCategoriesSectionProps) {
  if (categories.length === 0) return null;

  const displayed = categories.slice(0, 6);
  const headingText = title?.trim() || "Find the right space\nfor your next chapter.";
  const subtitleText =
    subtitle?.trim() ||
    "From modern apartments to investment-ready land, explore properties that match your lifestyle.";

  return (
    <section className="bg-[#F7F6F2] py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Explore Properties
            </p>
            <h2 className="mt-2.5 whitespace-pre-line text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[36px] lg:text-[42px] ">
              {headingText}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1 lg:pl-8">
            <p className="max-w-md text-[13px] leading-relaxed text-[#52525B] sm:text-[14px]">
              {subtitleText}
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 sm:mt-10 sm:grid-cols-2 lg:grid-cols-12 lg:items-start lg:gap-x-7 lg:gap-y-11">
          {displayed.map((category, index) => {
            const slot = EDITORIAL_LAYOUT[index % EDITORIAL_LAYOUT.length];
            return (
              <Link
                key={category.id}
                href={`/properties?category_slug=${encodeURIComponent(category.slug)}`}
                className={`group block ${slot.colSpan}`}
              >
                <div
                  className={`relative w-full overflow-hidden rounded-[2px] bg-[#E7E5DF] ${slot.imageHeight}`}
                >
                  {category.image ? (
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#EAE8E1] text-[#71717A]">
                      <BuildingIcon className="h-9 w-9" />
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-medium tracking-[-0.01em] text-[#18181B] transition-colors group-hover:text-[#1D352B]">
                      {category.name}
                    </h3>
                    {category.description ? (
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#71717A]">
                        {category.description}
                      </p>
                    ) : null}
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
