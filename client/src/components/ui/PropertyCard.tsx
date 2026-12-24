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
  const [toggling, setToggling] = useState(false);

  const isSaved = favoriteIds.has(property.id);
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
        "group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/80 hover:shadow-[0_20px_44px_-12px_rgba(6,78,59,0.16)] sm:rounded-3xl",
        isList ? "flex flex-col sm:flex-row" : "flex flex-col"
      )}
    >
      {/* Image container */}
      <div
        className={cn(
          "relative overflow-hidden bg-slate-100",
          isList ? "h-56 w-full shrink-0 sm:h-auto sm:w-72 md:w-80" : "aspect-[16/10] w-full"
        )}
      >
        <Link href={`/properties/${property.slug}`} className="block h-full w-full">
          <SafeImage
            src={coverImage}
            alt={property.title}
            fallbackLabel={property.property_type}
            className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Subtle bottom gradient for readability */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1 sm:top-3.5 sm:left-3.5 sm:gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide shadow-sm backdrop-blur-md sm:px-3 sm:py-1 sm:text-[11px]",
              property.listing_type === "For Rent"
                ? "bg-slate-950/85 text-white"
                : property.listing_type === "For Lease"
                ? "bg-teal-800/90 text-white"
                : "bg-emerald-700/95 text-white"
            )}
          >
            {property.listing_type}
          </span>
          {property.is_featured ? (
            <span className="hidden items-center rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm sm:inline-flex">
              Featured
            </span>
          ) : null}
          {property.is_verified ? (
            <span
              title="Verified Listing"
              className="hidden items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm backdrop-blur-md sm:inline-flex"
            >
              <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-600" />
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
            "absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105 sm:top-3.5 sm:right-3.5 sm:h-9 sm:w-9",
            isSaved
              ? "border-rose-200 bg-rose-500 text-white shadow-md"
              : "border-white/50 bg-white/90 text-slate-700 shadow-sm hover:bg-white hover:text-rose-600"
          )}
        >
          <HeartIcon filled={isSaved} className="h-3.5 w-3.5 sm:h-4.5 sm:w-4.5" />
        </button>

        {/* Property Type Tag on image bottom-left */}
        <span className="absolute bottom-2 left-2 rounded-md bg-white/95 px-2 py-0.5 text-[9px] font-bold tracking-wide text-slate-800 shadow-sm backdrop-blur-sm sm:bottom-3 sm:left-3.5 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[11px]">
          {property.property_type}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-extrabold tracking-tight text-emerald-800 tabular-nums sm:text-xl">
              {priceLabel}
            </p>
            {property.category?.name ? (
              <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline">
                {property.category.name}
              </span>
            ) : null}
          </div>

          <Link
            href={`/properties/${property.slug}`}
            className="mt-1.5 block text-xs font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700 line-clamp-2 sm:mt-2 sm:text-lg"
          >
            {property.title}
          </Link>

          <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 sm:mt-2 sm:gap-1.5 sm:text-sm">
            <MapPinIcon className="h-3 w-3 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
            <span className="truncate">{locationLabel}</span>
          </div>

          {isList && property.description ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-2">
              {property.description}
            </p>
          ) : null}
        </div>

        <div className="mt-2.5 border-t border-slate-100 pt-2.5 sm:mt-4 sm:pt-3.5">
          {/* Specs */}
          <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold text-slate-600 sm:gap-2 sm:text-xs">
            {property.bedrooms !== null && property.bedrooms !== undefined ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-100 bg-slate-50/90 px-1.5 py-0.5 sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1">
                <BedIcon className="h-3 w-3 text-emerald-700/70 sm:h-3.5 sm:w-3.5" />
                <span>
                  {property.bedrooms} {property.bedrooms === 1 ? "Bed" : "Beds"}
                </span>
              </span>
            ) : null}
            {property.bathrooms !== null && property.bathrooms !== undefined ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-100 bg-slate-50/90 px-1.5 py-0.5 sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1">
                <BathIcon className="h-3 w-3 text-emerald-700/70 sm:h-3.5 sm:w-3.5" />
                <span>
                  {property.bathrooms} {property.bathrooms === 1 ? "Bath" : "Baths"}
                </span>
              </span>
            ) : null}
            {areaLabel ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-100 bg-slate-50/90 px-1.5 py-0.5 sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:py-1">
                <AreaIcon className="h-3 w-3 text-emerald-700/70 sm:h-3.5 sm:w-3.5" />
                <span>{areaLabel}</span>
              </span>
            ) : null}
          </div>

          {/* Action footer */}
          <div className="mt-2.5 flex items-center justify-between gap-2 sm:mt-4 sm:gap-3">
            {property.agent ? (
              <Link
                href={`/agents/${property.agent.slug}`}
                className="hidden truncate text-xs font-semibold text-slate-500 transition-colors hover:text-emerald-700 sm:inline"
              >
                By {property.agent.name}
              </Link>
            ) : (
              <span className="hidden text-xs font-medium text-slate-400 sm:inline">{property.district}</span>
            )}
            <Link
              href={`/properties/${property.slug}`}
              className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200/70 transition-all hover:bg-emerald-700 hover:text-white hover:ring-emerald-700 sm:w-auto sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
            >
              <span>View Details</span>
              <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
