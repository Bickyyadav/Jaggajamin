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
  AreaIcon,
  ArrowRightIcon,
  BathIcon,
  BedIcon,
  CheckCircleIcon,
  HeartIcon,
  MapPinIcon,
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
  if (specsParts.length === 0 && property.property_type) {
    specsParts.push(property.property_type);
  }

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
    <article
      className={cn(
        "group flex w-[84vw] max-w-[330px] shrink-0 snap-start flex-col rounded-[8px] border border-[#E7E6E2] bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1D352B]/30 hover:shadow-[0_22px_48px_-16px_rgba(24,24,27,0.14)] sm:w-auto sm:max-w-none sm:shrink",
        colSpanClass
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-[4px] bg-[#E7E5DF]",
          imageHeightClass
        )}
      >
        <Link href={`/properties/${property.slug}`} className="block h-full w-full">
          <SafeImage
            src={coverImage}
            alt={property.title}
            fallbackLabel={property.property_type}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />

        {/* Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={toggling}
          aria-label={isSaved ? "Remove from saved properties" : "Save property"}
          className={cn(
            "absolute top-3 right-3 inline-flex h-8.5 w-8.5 items-center justify-center rounded-full bg-white/92 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-105",
            isSaved ? "text-rose-600" : "text-[#18181B]"
          )}
        >
          <HeartIcon filled={isSaved} className="h-4 w-4" />
        </button>

        {/* Floating Price Tag */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-[4px] bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-sm">
          <span className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#18181B]">
            {priceLabel}
          </span>
        </div>
      </div>

      <div className="px-1.5 pt-3.5 pb-1">
        {/* Verified / Purpose + Property Type */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1D352B]">
            {property.is_verified ? (
              <>
                <CheckCircleIcon className="h-3.5 w-3.5" />
                <span>Verified</span>
                <span className="text-[#A1A1AA]" aria-hidden="true">
                  ·
                </span>
              </>
            ) : null}
            <span className="text-[#52525B]">{property.listing_type}</span>
          </div>

          <span className="font-mono text-[10px] font-medium tracking-wider text-[#71717A] uppercase">
            {property.property_type}
          </span>
        </div>

        {/* Title */}
        <Link href={`/properties/${property.slug}`} className="mt-1.5 block">
          <h3 className="font-display truncate text-[18px] font-semibold tracking-[-0.02em] text-[#18181B] transition-colors group-hover:text-[#1D352B]">
            {property.title}
          </h3>
        </Link>

        {/* Location */}
        <p className="mt-1 flex items-center gap-1.5 truncate text-[12.5px] text-[#71717A]">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#1D352B]/70" />
          <span className="truncate">{locationLabel}</span>
        </p>

        {/* Specs with Icons + CTA */}
        <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#F1F0EC] pt-3">
          <div className="flex flex-wrap items-center gap-3.5 text-[11.5px] font-medium text-[#52525B]">
            {property.bedrooms != null && property.bedrooms > 0 ? (
              <span className="inline-flex items-center gap-1">
                <BedIcon className="h-3.5 w-3.5 text-[#71717A]" />
                <span>{property.bedrooms} Beds</span>
              </span>
            ) : null}
            {property.bathrooms != null && property.bathrooms > 0 ? (
              <span className="inline-flex items-center gap-1">
                <BathIcon className="h-3.5 w-3.5 text-[#71717A]" />
                <span>{property.bathrooms} Baths</span>
              </span>
            ) : null}
            {areaLabel ? (
              <span className="inline-flex items-center gap-1">
                <AreaIcon className="h-3.5 w-3.5 text-[#71717A]" />
                <span>{areaLabel}</span>
              </span>
            ) : null}
          </div>

          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-semibold text-[#1D352B] transition-colors group-hover:text-[#152820]"
          >
            <span>View</span>
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
