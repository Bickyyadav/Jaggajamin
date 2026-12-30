"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCompare } from "@/context/CompareContext";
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
  HeartIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

interface PropertyCardProps {
  property: PropertyOut;
  variant?: "grid" | "list";
}

export function PropertyCard({ property, variant = "grid" }: PropertyCardProps) {
  const { favoriteIds, toggleFavorite } = useAuth();
  const { isCompared, toggleCompare } = useCompare();
  const [toggling, setToggling] = useState(false);

  const isSaved = favoriteIds.has(property.id);
  const compared = isCompared(property.id);
  const coverImage = getPrimaryPropertyImage(property);
  const areaLabel = formatPropertyArea(property);
  const locationLabel = formatPropertyLocation(property);
  const priceLabel = formatNprPrice(property.price, property.currency, property.listing_type);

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

  const isList = variant === "list";

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[10px] border border-[#E7E6E2] bg-white p-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#072872]/35 hover:shadow-[0_20px_44px_-16px_rgba(24,24,27,0.14)]",
        isList ? "flex flex-col sm:flex-row sm:gap-4" : "flex flex-col"
      )}
    >
      {/* Image container */}
      <div
        className={cn(
          "relative overflow-hidden rounded-[6px] bg-[#E7E5DF]",
          isList
            ? "h-52 w-full shrink-0 sm:h-auto sm:w-72 md:w-80"
            : "aspect-[16/9] w-full"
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

        {/* Subtle bottom gradient for readability */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#081229]/65 via-[#081229]/20 to-transparent"
          aria-hidden="true"
        />

        {/* Top Badges (right-12 prevents overlap with favorite button) */}
        <div className="pointer-events-none absolute top-2.5 right-12 left-2.5 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.06em] uppercase shadow-xs backdrop-blur-md sm:text-[10px]",
              property.listing_type === "For Rent"
                ? "bg-[#9C5834]/92 text-white"
                : "bg-[#072872]/92 text-white"
            )}
          >
            {property.listing_type}
          </span>
          {property.is_featured ? (
            <span className="hidden items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] text-[#18181B] uppercase shadow-xs backdrop-blur-md sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DB1C30]" />
              Featured
            </span>
          ) : null}
          {property.is_verified ? (
            <span
              title="Verified Listing"
              className="hidden items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.04em] text-[#072872] uppercase shadow-xs backdrop-blur-md sm:inline-flex"
            >
              <ShieldCheckIcon className="h-3 w-3 text-[#072872]" />
              Verified
            </span>
          ) : null}
        </div>

        {/* Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={toggling}
          aria-label={isSaved ? "Remove from favorites" : "Save to favorites"}
          className={cn(
            "absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105",
            isSaved
              ? "border-[#F5B8BF] bg-[#DB1C30] text-white shadow-sm"
              : "border-white/50 bg-white/92 text-[#18181B] shadow-xs hover:bg-white hover:text-[#DB1C30]"
          )}
        >
          <HeartIcon filled={isSaved} className="h-4 w-4" />
        </button>

        {/* Compare Toggle Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleCompare(property);
          }}
          aria-label={compared ? "Remove from compare" : "Add to compare"}
          title={compared ? "Remove from compare" : "Compare property"}
          className={cn(
            "absolute top-12 right-2.5 flex h-7 w-8 items-center justify-center rounded-full border font-mono text-[9.5px] font-bold backdrop-blur-md transition-all duration-200 hover:scale-105",
            compared
              ? "border-[#072872] bg-[#072872] text-white shadow-sm"
              : "border-white/50 bg-white/92 text-[#18181B] shadow-xs hover:bg-white hover:text-[#072872]"
          )}
        >
          A|B
        </button>

        {/* Property Type Tag on image bottom-left */}
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-[4px] bg-white/95 px-2 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#18181B] uppercase shadow-xs backdrop-blur-sm sm:text-[10px]">
          {property.property_type}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between px-1 pt-2.5 pb-0.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="font-display truncate text-[15px] font-semibold tracking-[-0.02em] text-[#072872] tabular-nums sm:text-[16.5px]">
              {priceLabel}
            </p>
            {property.category?.name ? (
              <span className="hidden max-w-[100px] shrink-0 truncate rounded-[4px] border border-[#E4E4E7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#52525B] sm:inline-block">
                {property.category.name}
              </span>
            ) : null}
          </div>

          <Link
            href={`/properties/${property.slug}`}
            className="font-display mt-1 block text-[13.5px] leading-snug font-semibold tracking-[-0.015em] text-[#18181B] transition-colors group-hover:text-[#072872] line-clamp-2 sm:text-[14.5px]"
          >
            {property.title}
          </Link>

          <div className="mt-1 flex items-center gap-1 text-[11.5px] text-[#71717A]">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#9C5834]/85" />
            <span className="truncate">{locationLabel}</span>
          </div>

          {isList && property.description ? (
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#52525B] line-clamp-2">
              {property.description}
            </p>
          ) : null}
        </div>

        <div className="mt-2.5 border-t border-[#E7E6E2] pt-2">
          {/* Specs */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
            {property.bedrooms !== null && property.bedrooms !== undefined ? (
              <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#E4E4E7] px-1.5 py-0.5">
                <BedIcon className="h-3 w-3 text-[#072872]/75" />
                <span>
                  {property.bedrooms} {property.bedrooms === 1 ? "Bed" : "Beds"}
                </span>
              </span>
            ) : null}
            {property.bathrooms !== null && property.bathrooms !== undefined ? (
              <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#E4E4E7] px-1.5 py-0.5">
                <BathIcon className="h-3 w-3 text-[#072872]/75" />
                <span>
                  {property.bathrooms} {property.bathrooms === 1 ? "Bath" : "Baths"}
                </span>
              </span>
            ) : null}
            {areaLabel ? (
              <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#E4E4E7] px-1.5 py-0.5">
                <AreaIcon className="h-3 w-3 text-[#072872]/75" />
                <span>{areaLabel}</span>
              </span>
            ) : null}
          </div>

          {/* Action footer */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            {property.agent ? (
              <Link
                href={`/agents/${property.agent.slug}`}
                className="hidden truncate text-[11.5px] font-medium text-[#71717A] transition-colors hover:text-[#072872] sm:inline"
              >
                By {property.agent.name}
              </Link>
            ) : (
              <span className="hidden text-[11.5px] font-medium text-[#A1A1AA] sm:inline">
                {property.district}
              </span>
            )}
            <Link
              href={`/properties/${property.slug}`}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-[11.5px] font-medium text-[#18181B] transition-all duration-200 group-hover:border-[#072872] group-hover:bg-[#072872] group-hover:text-white sm:w-auto"
            >
              <span>View Details</span>
              <ArrowRightIcon className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
