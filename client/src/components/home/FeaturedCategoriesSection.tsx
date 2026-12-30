import Link from "next/link";
import type { CategoryOut, LocationOut, PriceSnapshotItem, PropertyOut } from "@/types/api";
import { ArrowRightIcon, BuildingIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { FeaturedHighlightsCarousel } from "@/components/home/FeaturedHighlightsCarousel";

interface FeaturedCategoriesSectionProps {
  title?: string;
  subtitle?: string | null;
  categories: CategoryOut[];
  properties?: PropertyOut[];
  locations?: LocationOut[];
  priceSnapshot?: PriceSnapshotItem[];
  recommendedPropertyIds?: string[];
  trendingPropertyIds?: string[];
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
  properties,
  locations,
  priceSnapshot,
  recommendedPropertyIds,
  trendingPropertyIds,
}: FeaturedCategoriesSectionProps) {
  if (categories.length === 0) return null;

  const displayed = categories.slice(0, 6);
  const headingText = title?.trim() || "Find the right space\nfor your next chapter.";
  const subtitleText =
    subtitle?.trim() ||
    "From modern apartments to investment-ready land, explore properties that match your lifestyle.";

  return (
    <section className="bg-[#F7F6F2] pt-8 pb-4 sm:pt-12 sm:pb-6 lg:pt-14 lg:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FeaturedHighlightsCarousel
          properties={properties}
          locations={locations}
          priceSnapshot={priceSnapshot}
          recommendedPropertyIds={recommendedPropertyIds}
          trendingPropertyIds={trendingPropertyIds}
        />
      </div>
    </section>
  );
}
