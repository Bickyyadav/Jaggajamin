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
            <h2 className="font-display mt-2.5 whitespace-pre-line text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[36px] lg:text-[42px]">
              {headingText}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1 lg:pl-8">
            <p className="max-w-md font-bold text-[13px] leading-relaxed text-[#52525B] sm:text-[14px]">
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
                  className={`relative w-full overflow-hidden rounded-[6px] bg-[#E7E5DF] ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-[0_18px_38px_-14px_rgba(24,24,27,0.22)] ${slot.imageHeight}`}
                >
                  {category.image ? (
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#EAE8E1] text-[#71717A]">
                      <BuildingIcon className="h-9 w-9" />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#18181B]/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  {/* <span className="pointer-events-none absolute bottom-3 left-3 inline-flex translate-y-1 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-[#18181B] opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <span>Explore {category.name}</span>
                    <ArrowRightIcon className="h-3 w-3 text-[#1D352B]" />
                  </span> */}
                </div>

                <div className="relative mt-3.5 flex items-start justify-between gap-4 border-t border-[#E7E6E2] pt-3.5">
                  <span
                    aria-hidden="true"
                    className="absolute -top-px left-0 h-[1.5px] w-0 bg-[#1D352B] transition-all duration-300 ease-out group-hover:w-full"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center rounded-full bg-[#EAE8E1] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#52525B] transition-colors duration-200 group-hover:bg-[#1D352B] group-hover:text-white">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display truncate text-[18px] font-semibold tracking-[-0.02em] text-[#18181B] transition-colors duration-200 group-hover:text-[#1D352B]">
                        {category.name}
                      </h3>
                    </div>
                    {category.description ? (
                      <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#71717A]">
                        {category.description}
                      </p>
                    ) : null}
                  </div>

                  <span className="mt-0.5 flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#52525B] shadow-2xs transition-all duration-300 group-hover:border-[#1D352B] group-hover:bg-[#1D352B] group-hover:text-white">
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
