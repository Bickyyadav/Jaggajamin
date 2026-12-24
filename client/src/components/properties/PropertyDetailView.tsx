"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  cn,
  formatExactPrice,
  formatNprPrice,
  formatPropertyArea,
  formatPropertyLocation,
} from "@/lib/format";
import type { PropertyOut } from "@/types/api";
import {
  AreaIcon,
  BathIcon,
  BedIcon,
  ChevronLeftIcon,
  HeartIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { InquiryForm } from "@/components/properties/InquiryForm";

interface PropertyDetailViewProps {
  property: PropertyOut;
}

export function PropertyDetailView({ property }: PropertyDetailViewProps) {
  const { favoriteIds, toggleFavorite } = useAuth();
  const sortedImages = [...property.images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const activeImage = sortedImages[activeImageIdx]?.image_url || null;
  const isSaved = favoriteIds.has(property.id);

  const areaLabel = formatPropertyArea(property);
  const locationLabel = formatPropertyLocation(property);

  const specRows: Array<{ label: string; value: string | number | null | undefined }> = [
    { label: "Property Type", value: property.property_type },
    { label: "Listing Type", value: property.listing_type },
    { label: "Bedrooms", value: property.bedrooms },
    { label: "Bathrooms", value: property.bathrooms },
    { label: "Kitchens", value: property.kitchens },
    { label: "Parking Spaces", value: property.parking_spaces },
    {
      label: "Land Area",
      value:
        property.land_area !== null && property.land_area !== undefined
          ? `${property.land_area} ${property.land_area_unit || ""}`.trim()
          : null,
    },
    {
      label: "Built Area",
      value:
        property.built_area !== null && property.built_area !== undefined
          ? `${property.built_area} ${property.built_area_unit || ""}`.trim()
          : null,
    },
    { label: "Condition", value: property.property_condition },
    { label: "Furnishing", value: property.furnishing_status },
    { label: "Facing", value: property.facing_direction },
    { label: "Ownership", value: property.ownership_type },
  ].filter((item) => item.value !== null && item.value !== undefined && item.value !== "");

  return (
    <div className="bg-slate-50/60 py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-700"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span>Back to Properties</span>
          </Link>

          <button
            type="button"
            onClick={() => void toggleFavorite(property.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors",
              isSaved
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:text-rose-600"
            )}
          >
            <HeartIcon filled={isSaved} className="h-4 w-4" />
            <span>{isSaved ? "Saved to Favorites" : "Save Property"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Left Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Gallery */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="relative aspect-[16/10] w-full bg-slate-100">
                <SafeImage
                  src={activeImage}
                  alt={property.title}
                  fallbackLabel={property.property_type}
                  priority
                  className="h-full w-full"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white shadow-sm">
                    {property.listing_type}
                  </span>
                  {property.is_featured ? (
                    <span className="rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                      Featured
                    </span>
                  ) : null}
                  {property.is_verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
                      <ShieldCheckIcon className="h-4 w-4 text-emerald-600" />
                      Verified
                    </span>
                  ) : null}
                </div>
              </div>

              {sortedImages.length > 1 ? (
                <div className="flex gap-3 overflow-x-auto border-t border-slate-100 p-4">
                  {sortedImages.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={cn(
                        "h-18 w-26 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                        idx === activeImageIdx
                          ? "border-emerald-600 ring-2 ring-emerald-600/20"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <SafeImage
                        src={img.image_url}
                        alt={img.alt_text || `${property.title} ${idx + 1}`}
                        className="h-full w-full"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Title & Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
                <div>
                  <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                    {property.property_type}
                    {property.category ? ` • ${property.category.name}` : ""}
                  </span>
                  <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {property.title}
                  </h1>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPinIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      {property.address}, {locationLabel}
                    </span>
                  </p>
                </div>

                <div className="shrink-0 sm:text-right">
                  <p className="text-2xl font-extrabold text-emerald-800 tabular-nums sm:text-3xl">
                    {formatNprPrice(property.price, property.currency, property.listing_type)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 tabular-nums">
                    {formatExactPrice(property.price, property.currency)}
                  </p>
                </div>
              </div>

              {/* Key Highlights */}
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {property.bedrooms !== null && property.bedrooms !== undefined ? (
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <BedIcon className="h-5 w-5 text-emerald-700" />
                    <p className="mt-2 text-lg font-bold text-slate-900">{property.bedrooms}</p>
                    <p className="text-xs text-slate-500">Bedrooms</p>
                  </div>
                ) : null}
                {property.bathrooms !== null && property.bathrooms !== undefined ? (
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <BathIcon className="h-5 w-5 text-emerald-700" />
                    <p className="mt-2 text-lg font-bold text-slate-900">{property.bathrooms}</p>
                    <p className="text-xs text-slate-500">Bathrooms</p>
                  </div>
                ) : null}
                {areaLabel ? (
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <AreaIcon className="h-5 w-5 text-emerald-700" />
                    <p className="mt-2 text-lg font-bold text-slate-900">{areaLabel}</p>
                    <p className="text-xs text-slate-500">Total Area</p>
                  </div>
                ) : null}
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <MapPinIcon className="h-5 w-5 text-emerald-700" />
                  <p className="mt-2 truncate text-lg font-bold text-slate-900">
                    {property.district}
                  </p>
                  <p className="text-xs text-slate-500">{property.province}</p>
                </div>
              </div>

              {/* Description */}
              <div className="mt-8">
                <h2 className="text-lg font-bold text-slate-900">Property Overview</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                  {property.description}
                </p>
              </div>

              {/* Specifications Table */}
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-lg font-bold text-slate-900">Property Specifications</h2>
                <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-sm"
                    >
                      <dt className="font-medium text-slate-500">{row.label}</dt>
                      <dd className="font-bold text-slate-900">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Agent + Inquiry Form */}
          <aside className="space-y-6 lg:col-span-4">
            {property.agent ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Listed By Advisor
                </h3>
                <div className="mt-4 flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <SafeImage
                      src={property.agent.profile_image}
                      alt={property.agent.name}
                      fallbackLabel={property.agent.name.slice(0, 2).toUpperCase()}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/agents/${property.agent.slug}`}
                      className="block truncate text-base font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {property.agent.name}
                    </Link>
                    <p className="text-xs font-semibold text-emerald-700">
                      {property.agent.designation || "Property Advisor"}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <a
                    href={`tel:${property.agent.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 hover:text-emerald-700"
                  >
                    <PhoneIcon className="h-4 w-4 text-slate-400" />
                    <span>{property.agent.phone}</span>
                  </a>
                  <a
                    href={`mailto:${property.agent.email}`}
                    className="flex items-center gap-2 truncate hover:text-emerald-700"
                  >
                    <MailIcon className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{property.agent.email}</span>
                  </a>
                </div>
                <Link
                  href={`/agents/${property.agent.slug}`}
                  className="mt-4 block w-full rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  View Agent Profile
                </Link>
              </div>
            ) : null}

            <InquiryForm
              propertyId={property.id}
              assignedAgentId={property.agent?.id}
              heading="Inquire About This Property"
              subheading="Request pricing details, floor plans, or schedule an on-site visit."
              defaultMessage={`Hello, I am interested in "${property.title}" (${locationLabel}). Please share more details.`}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
