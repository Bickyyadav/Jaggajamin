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
        "group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/80 hover:shadow-[0_20px_44px_-12px_rgba(6,78,59,0.16)]",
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
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide shadow-sm backdrop-blur-md",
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
            <span className="inline-flex items-center rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm">
              Featured
            </span>
          ) : null}
          {property.is_verified ? (
            <span
              title="Verified Listing"
              className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm backdrop-blur-md"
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
            "absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-105",
            isSaved
              ? "border-rose-200 bg-rose-500 text-white shadow-md"
              : "border-white/50 bg-white/90 text-slate-700 shadow-sm hover:bg-white hover:text-rose-600"
          )}
        >
          <HeartIcon filled={isSaved} className="h-4.5 w-4.5" />
        </button>

        {/* Property Type Tag on image bottom-left */}
        <span className="absolute bottom-3 left-3.5 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-slate-800 shadow-sm backdrop-blur-sm">
          {property.property_type}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-extrabold tracking-tight text-emerald-800 tabular-nums sm:text-xl">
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
            className="mt-2 block text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700 line-clamp-2 sm:text-lg"
          >
            {property.title}
          </Link>

          <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPinIcon className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">{locationLabel}</span>
          </div>

          {isList && property.description ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-2">
              {property.description}
            </p>
          ) : null}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-3.5">
          {/* Specs */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
            {property.bedrooms !== null && property.bedrooms !== undefined ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50/90 px-2.5 py-1">
                <BedIcon className="h-3.5 w-3.5 text-emerald-700/70" />
                <span>
                  {property.bedrooms} {property.bedrooms === 1 ? "Bed" : "Beds"}
                </span>
              </span>
            ) : null}
            {property.bathrooms !== null && property.bathrooms !== undefined ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50/90 px-2.5 py-1">
                <BathIcon className="h-3.5 w-3.5 text-emerald-700/70" />
                <span>
                  {property.bathrooms} {property.bathrooms === 1 ? "Bath" : "Baths"}
                </span>
              </span>
            ) : null}
            {areaLabel ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50/90 px-2.5 py-1">
                <AreaIcon className="h-3.5 w-3.5 text-emerald-700/70" />
                <span>{areaLabel}</span>
              </span>
            ) : null}
          </div>

          {/* Action footer */}
          <div className="mt-4 flex items-center justify-between gap-3">
            {property.agent ? (
              <Link
                href={`/agents/${property.agent.slug}`}
                className="truncate text-xs font-semibold text-slate-500 transition-colors hover:text-emerald-700"
              >
                By {property.agent.name}
              </Link>
            ) : (
              <span className="text-xs font-medium text-slate-400">{property.district}</span>
            )}
            <Link
              href={`/properties/${property.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200/70 transition-all hover:bg-emerald-700 hover:text-white hover:ring-emerald-700"
            >
              <span>View Details</span>
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
