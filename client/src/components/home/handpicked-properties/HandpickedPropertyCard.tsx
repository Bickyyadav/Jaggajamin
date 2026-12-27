"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  cn,
  formatNprPrice,
  formatPropertyArea,
  formatPropertyLocation,
  getPrimaryPropertyImage,
} from "@/lib/format";
import type { PropertyOut } from "@/types/api";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  HeartIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

interface HandpickedPropertyCardProps {
  property: PropertyOut;
  colSpanClass: string;
  imageHeightClass: string;
}

export function HandpickedPropertyCard({
  property,
  colSpanClass,
  imageHeightClass,
}: HandpickedPropertyCardProps) {
  const { favoriteIds, toggleFavorite } = useAuth();
  const [toggling, setToggling] = useState(false);

  const isSaved = favoriteIds.has(property.id);
  const coverImage = getPrimaryPropertyImage(property);
  const locationLabel = formatPropertyLocation(property);
  const priceLabel = formatNprPrice(
    property.price,
    property.currency,
    property.listing_type
  );
  const areaLabel = formatPropertyArea(property);

  const specsParts: string[] = [];
  if (property.bedrooms != null && property.bedrooms > 0) {
    specsParts.push(
      `${property.bedrooms} ${property.bedrooms === 1 ? "Bedroom" : "Bedrooms"}`
    );
  }
  if (property.bathrooms != null && property.bathrooms > 0) {
    specsParts.push(
      `${property.bathrooms} ${property.bathrooms === 1 ? "Bathroom" : "Bathrooms"}`
    );
  }
  if (areaLabel && (specsParts.length === 0 || property.property_type === "Apartment" || property.property_type === "Flat")) {
    specsParts.push(areaLabel);
  }
  const specsText = specsParts.join(" · ") || areaLabel || property.property_type;

  const handleFavoriteClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (toggling) return;
    setToggling(true);
    try {
      await toggleFavorite(property.id);
    } finally {
      setToggling(false);
    }
  };

  return (
    <article className={cn("group flex flex-col", colSpanClass)}>
      <Link href={`/properties/${property.slug}`} className="block">
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-[2px] bg-[#E7E5DF]",
            imageHeightClass
          )}
        >
          <SafeImage
            src={coverImage}
            alt={property.title}
            fallbackLabel={property.property_type}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </Link>

      <div className="mt-3.5">
        {/* Verified / Purpose + Favorite */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
            {property.is_verified ? (
              <>
                <CheckCircleIcon className="h-3.5 w-3.5 text-[#1D352B]" />
                <span>Verified</span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <span>{property.listing_type}</span>
          </div>

          <button
            type="button"
            onClick={handleFavoriteClick}
            disabled={toggling}
            aria-label={isSaved ? "Remove from saved properties" : "Save property"}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors",
              isSaved
                ? "text-rose-600"
                : "text-[#52525B] hover:text-[#18181B]"
            )}
          >
            <HeartIcon filled={isSaved} className="h-4 w-4" />
          </button>
        </div>

        {/* Title + Price */}
        <Link
          href={`/properties/${property.slug}`}
          className="mt-1 flex items-baseline justify-between gap-4"
        >
          <h3 className="min-w-0 truncate text-[17px] font-normal tracking-[-0.015em] text-[#18181B] transition-colors group-hover:text-[#1D352B]">
            {property.title}
          </h3>
          <span className="shrink-0 text-[16px] font-normal tracking-[-0.01em] text-[#18181B] sm:text-[17px]">
            {priceLabel}
          </span>
        </Link>

        {/* Location */}
        <p className="mt-0.5 truncate text-[12px] text-[#71717A]">
          {locationLabel}
        </p>

        {/* Divider + Specs & View Property */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E7E6E2] pt-2.5">
          <span className="truncate text-[11px] text-[#71717A]">{specsText}</span>
          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#18181B] transition-colors group-hover:text-[#1D352B]"
          >
            <span>View Property</span>
            <ArrowRightIcon className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
