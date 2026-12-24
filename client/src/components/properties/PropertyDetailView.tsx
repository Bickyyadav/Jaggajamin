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
  ArrowRightIcon,
  BathIcon,
  BedIcon,
  BuildingIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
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
  const [copiedLink, setCopiedLink] = useState(false);
  const activeImage = sortedImages[activeImageIdx]?.image_url || null;
  const isSaved = favoriteIds.has(property.id);

  const areaLabel = formatPropertyArea(property);
  const locationLabel = formatPropertyLocation(property);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const highlightCards: Array<{
    key: string;
    label: string;
    value: string;
    sublabel: string;
    icon: "bed" | "bath" | "area" | "parking" | "pin";
  }> = [];

  if (property.bedrooms !== null && property.bedrooms !== undefined) {
    highlightCards.push({
      key: "beds",
      label: "Bedrooms",
      value: String(property.bedrooms),
      sublabel: property.bedrooms === 1 ? "Bedroom" : "Bedrooms",
      icon: "bed",
    });
  }
  if (property.bathrooms !== null && property.bathrooms !== undefined) {
    highlightCards.push({
      key: "baths",
      label: "Bathrooms",
      value: String(property.bathrooms),
      sublabel: property.bathrooms === 1 ? "Restroom" : "Bathrooms",
      icon: "bath",
    });
  }
  if (areaLabel) {
    highlightCards.push({
      key: "area",
      label: "Total Area",
      value: areaLabel,
      sublabel: property.built_area ? "Built-up Spec" : "Land Spec",
      icon: "area",
    });
  }
  if (
    highlightCards.length < 4 &&
    property.parking_spaces !== null &&
    property.parking_spaces !== undefined
  ) {
    highlightCards.push({
      key: "parking",
      label: "Parking",
      value: `${property.parking_spaces}`,
      sublabel: property.parking_spaces === 1 ? "Parking Bay" : "Parking Spaces",
      icon: "parking",
    });
  }
  if (highlightCards.length < 4) {
    highlightCards.push({
      key: "location",
      label: property.district,
      value: property.area_name || property.municipality,
      sublabel: property.province,
      icon: "pin",
    });
  }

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
    <div className="bg-gradient-to-b from-slate-50 via-white to-slate-50/80 py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Quick Actions */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-slate-700 shadow-2xs transition-all hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
              <span>All Properties</span>
            </Link>
            <span>/</span>
            <Link
              href={`/properties?property_type=${encodeURIComponent(property.property_type)}`}
              className="hover:text-emerald-700"
            >
              {property.property_type}
            </Link>
            <span>/</span>
            <span className="max-w-[220px] truncate text-slate-800 sm:max-w-xs">
              {property.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50"
            >
              <span>{copiedLink ? "Link Copied!" : "Share"}</span>
            </button>
            <button
              type="button"
              onClick={() => void toggleFavorite(property.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold shadow-2xs transition-all",
                isSaved
                  ? "border-rose-200 bg-rose-500 text-white shadow-rose-950/15"
                  : "border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-600"
              )}
            >
              <HeartIcon filled={isSaved} className="h-4 w-4" />
              <span>{isSaved ? "Saved" : "Save Property"}</span>
            </button>
          </div>
        </div>

        {/* Architectural Header Banner Card */}
        <div className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.08)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-emerald-800 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  {property.property_type}
                  {property.category ? ` • ${property.category.name}` : ""}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-white",
                    property.listing_type === "For Rent"
                      ? "bg-slate-900"
                      : property.listing_type === "For Lease"
                      ? "bg-teal-800"
                      : "bg-emerald-700"
                  )}
                >
                  {property.listing_type}
                </span>
                {property.is_featured ? (
                  <span className="rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1 text-[11px] font-bold text-white">
                    Featured
                  </span>
                ) : null}
                {property.is_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-3 py-1 text-[11px] font-bold text-emerald-800">
                    <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                    Verified Listing
                  </span>
                ) : null}
              </div>

              <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                {property.title}
              </h1>

              <p className="mt-2.5 flex items-center gap-2 text-sm font-medium text-slate-600 sm:text-base">
                <MapPinIcon className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                <span>
                  {property.address}, {locationLabel}
                </span>
              </p>
            </div>

            <div className="shrink-0 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/90 to-white px-5 py-4 lg:text-right">
              <p className="text-[11px] font-bold tracking-[0.14em] text-emerald-800 uppercase">
                Asking Price
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-900 tabular-nums sm:text-3xl">
                {formatNprPrice(property.price, property.currency, property.listing_type)}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                {formatExactPrice(property.price, property.currency)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Left Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Gallery Showcase */}
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_40px_-16px_rgba(15,23,42,0.14)]">
              <div className="relative aspect-[16/10] w-full bg-slate-950">
                <SafeImage
                  src={activeImage}
                  alt={property.title}
                  fallbackLabel={property.property_type}
                  priority
                  className="h-full w-full"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent" />

                {sortedImages.length > 0 ? (
                  <span className="absolute right-4 bottom-4 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                    {activeImageIdx + 1} / {sortedImages.length}
                  </span>
                ) : null}

                {sortedImages.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx(
                          (prev) => (prev - 1 + sortedImages.length) % sortedImages.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute top-1/2 left-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-slate-950/55 text-white backdrop-blur-md transition-all hover:bg-slate-950/85"
                    >
                      <ChevronLeftIcon className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((prev) => (prev + 1) % sortedImages.length)
                      }
                      aria-label="Next photo"
                      className="absolute top-1/2 right-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-slate-950/55 text-white backdrop-blur-md transition-all hover:bg-slate-950/85"
                    >
                      <ChevronRightIcon className="h-5 w-5" />
                    </button>
                  </>
                ) : null}
              </div>

              {sortedImages.length > 1 ? (
                <div className="flex gap-3 overflow-x-auto border-t border-slate-100 bg-slate-50/70 p-4">
                  {sortedImages.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={cn(
                        "h-18 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                        idx === activeImageIdx
                          ? "border-emerald-600 ring-2 ring-emerald-600/20"
                          : "border-transparent opacity-65 hover:opacity-100"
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

            {/* Key Highlights */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {highlightCards.map((card) => (
                <div
                  key={card.key}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-emerald-200"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                    {card.icon === "bed" ? (
                      <BedIcon className="h-5 w-5" />
                    ) : card.icon === "bath" ? (
                      <BathIcon className="h-5 w-5" />
                    ) : card.icon === "area" ? (
                      <AreaIcon className="h-5 w-5" />
                    ) : card.icon === "parking" ? (
                      <BuildingIcon className="h-5 w-5" />
                    ) : (
                      <MapPinIcon className="h-5 w-5" />
                    )}
                  </div>
                  <p className="mt-3 truncate text-lg font-extrabold text-slate-900">
                    {card.value}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{card.sublabel}</p>
                </div>
              ))}
            </div>

            {/* Overview & Specifications */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.07)] sm:p-8">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1.5 rounded-full bg-emerald-600" />
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                    Property Overview
                  </h2>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                  {property.description}
                </p>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-7">
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1.5 rounded-full bg-emerald-600" />
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                    Property Specifications
                  </h2>
                </div>
                <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-slate-50/75 px-4 py-3.5 text-sm"
                    >
                      <dt className="font-medium text-slate-500">{row.label}</dt>
                      <dd className="font-bold text-slate-900">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Assurance Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4 text-xs font-semibold text-emerald-900">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-700" />
                  Verified Listing Specs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-700" />
                  Transparent NPR Pricing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-700" />
                  Direct Site Visit Scheduling
                </span>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Advisor + Inquiry Form */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            {property.agent ? (
              <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(15,23,42,0.08)]">
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 px-6 py-4 text-white">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                    Listed By Advisor
                  </p>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ring-2 ring-emerald-50">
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
                        className="block truncate text-base font-extrabold text-slate-900 transition-colors hover:text-emerald-700"
                      >
                        {property.agent.name}
                      </Link>
                      <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                        {property.agent.designation || "Property Advisor"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    <a
                      href={`tel:${property.agent.phone.replace(/\s+/g, "")}`}
                      className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 font-medium transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <PhoneIcon className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{property.agent.phone}</span>
                    </a>
                    <a
                      href={`mailto:${property.agent.email}`}
                      className="flex items-center gap-2.5 truncate rounded-xl bg-slate-50 px-3.5 py-2.5 font-medium transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <MailIcon className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span className="truncate">{property.agent.email}</span>
                    </a>
                  </div>

                  <Link
                    href={`/agents/${property.agent.slug}`}
                    className="group mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-800 transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <span>View Advisor Profile</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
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
