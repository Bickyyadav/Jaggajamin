"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCompare } from "@/context/CompareContext";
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
  const { isCompared, toggleCompare } = useCompare();
  const compared = isCompared(property.id);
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
    <div className="bg-[#F7F6F2] py-6 sm:py-10 lg:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Quick Actions */}
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#71717A]">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1.5 text-[#18181B] shadow-2xs transition-all hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
              <span>All Properties</span>
            </Link>
            <span>/</span>
            <Link
              href={`/properties?property_type=${encodeURIComponent(property.property_type)}`}
              className="transition-colors hover:text-[#1D352B]"
            >
              {property.property_type}
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="hidden max-w-[220px] truncate text-[#18181B] sm:inline sm:max-w-xs">
              {property.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] shadow-2xs transition-all hover:border-[#1D352B] hover:text-[#1D352B] sm:flex-none"
            >
              <span>{copiedLink ? "Link Copied!" : "Share"}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(property)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-2xs transition-all sm:flex-none",
                compared
                  ? "border-[#1D352B] bg-[#1D352B] text-white"
                  : "border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#1D352B] hover:bg-[#F7F6F2]"
              )}
            >
              <span className="font-mono text-[10.5px] font-bold">A|B</span>
              <span>{compared ? "In Compare" : "Compare"}</span>
            </button>
            <button
              type="button"
              onClick={() => void toggleFavorite(property.id)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-2xs transition-all sm:flex-none",
                isSaved
                  ? "border-rose-200 bg-rose-500 text-white shadow-rose-950/15"
                  : "border-[#E4E4E7] bg-white text-[#18181B] hover:border-rose-200 hover:bg-rose-50/50 hover:text-rose-600"
              )}
            >
              <HeartIcon filled={isSaved} className="h-4 w-4" />
              <span>{isSaved ? "Saved" : "Save Property"}</span>
            </button>
          </div>
        </div>

        {/* Architectural Header Banner Card */}
        <div className="mb-6 rounded-[10px] border border-[#E7E6E2] bg-white p-5 shadow-[0_10px_30px_-14px_rgba(24,24,27,0.08)] sm:mb-8 sm:p-7 lg:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E6E2] bg-[#F7F6F2] px-3 py-1 font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#1D352B] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D352B]" />
                  {property.property_type}
                  {property.category ? ` • ${property.category.name}` : ""}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 font-mono text-[10.5px] font-medium tracking-[0.08em] text-white uppercase",
                    property.listing_type === "For Rent"
                      ? "bg-[#18181B]"
                      : "bg-[#1D352B]"
                  )}
                >
                  {property.listing_type}
                </span>
                {property.is_featured ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E6E2] bg-[#F7F6F2] px-3 py-1 font-mono text-[10.5px] font-medium tracking-[0.08em] text-[#18181B] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Featured
                  </span>
                ) : null}
                {property.is_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E6E2] bg-white px-3 py-1 font-mono text-[10.5px] font-medium tracking-[0.06em] text-[#1D352B] uppercase">
                    <ShieldCheckIcon className="h-3.5 w-3.5 text-[#1D352B]" />
                    Verified Listing
                  </span>
                ) : null}
              </div>

              <h1 className="font-display mt-3.5 text-[24px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[32px] lg:text-[38px]">
                {property.title}
              </h1>

              <p className="mt-2.5 flex items-start gap-2 text-[13.5px] font-medium text-[#52525B] sm:items-center sm:text-[15px]">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#1D352B] sm:mt-0" />
                <span>
                  {property.address}, {locationLabel}
                </span>
              </p>
            </div>

            <div className="w-full shrink-0 rounded-[8px] border border-[#E7E6E2] bg-[#F7F6F2] px-5 py-4 lg:w-auto lg:text-right">
              <p className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                Asking Price
              </p>
              <p className="font-display mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#1D352B] tabular-nums sm:text-3xl">
                {formatNprPrice(property.price, property.currency, property.listing_type)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#71717A] tabular-nums">
                {formatExactPrice(property.price, property.currency)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Main Left Column */}
          <div className="space-y-6 sm:space-y-8 lg:col-span-8">
            {/* Gallery Showcase */}
            <div className="overflow-hidden rounded-[10px] border border-[#E7E6E2] bg-white p-2 shadow-[0_12px_36px_-16px_rgba(24,24,27,0.12)] sm:p-2.5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-[#18181B] sm:aspect-[16/10]">
                <SafeImage
                  src={activeImage}
                  alt={property.title}
                  fallbackLabel={property.property_type}
                  priority
                  className="h-full w-full object-cover"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#111916]/60 via-[#111916]/15 to-transparent" />

                {sortedImages.length > 0 ? (
                  <span className="absolute right-3 bottom-3 rounded-full bg-[#18181B]/75 px-3 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-md sm:right-4 sm:bottom-4">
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
                      className="absolute top-1/2 left-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#18181B]/60 text-white backdrop-blur-md transition-all hover:bg-[#1D352B] sm:left-4 sm:h-10 sm:w-10"
                    >
                      <ChevronLeftIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((prev) => (prev + 1) % sortedImages.length)
                      }
                      aria-label="Next photo"
                      className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#18181B]/60 text-white backdrop-blur-md transition-all hover:bg-[#1D352B] sm:right-4 sm:h-10 sm:w-10"
                    >
                      <ChevronRightIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </button>
                  </>
                ) : null}
              </div>

              {sortedImages.length > 1 ? (
                <div className="mt-2 flex gap-2 overflow-x-auto pt-1 pb-0.5 sm:mt-2.5 sm:gap-2.5">
                  {sortedImages.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={cn(
                        "h-14 w-20 shrink-0 overflow-hidden rounded-[6px] border-2 transition-all sm:h-18 sm:w-28",
                        idx === activeImageIdx
                          ? "border-[#1D352B] ring-2 ring-[#1D352B]/20"
                          : "border-transparent opacity-65 hover:opacity-100"
                      )}
                    >
                      <SafeImage
                        src={img.image_url}
                        alt={img.alt_text || `${property.title} ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Key Highlights */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {highlightCards.map((card) => (
                <div
                  key={card.key}
                  className="rounded-[10px] border border-[#E7E6E2] bg-white p-3.5 shadow-2xs transition-colors hover:border-[#1D352B]/35 sm:p-4"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2] sm:h-10 sm:w-10">
                    {card.icon === "bed" ? (
                      <BedIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    ) : card.icon === "bath" ? (
                      <BathIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    ) : card.icon === "area" ? (
                      <AreaIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    ) : card.icon === "parking" ? (
                      <BuildingIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    ) : (
                      <MapPinIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    )}
                  </div>
                  <p className="font-display mt-3 truncate text-base font-semibold text-[#18181B] sm:text-lg">
                    {card.value}
                  </p>
                  <p className="text-xs font-medium text-[#71717A]">{card.sublabel}</p>
                </div>
              ))}
            </div>

            {/* Overview & Specifications */}
            <div className="rounded-[10px] border border-[#E7E6E2] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(24,24,27,0.06)] sm:p-7 lg:p-8">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1 rounded-full bg-[#1D352B]" />
                  <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#18181B] sm:text-xl">
                    Property Overview
                  </h2>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#52525B] sm:text-[15px]">
                  {property.description}
                </p>
              </div>

              <div className="mt-7 border-t border-[#E7E6E2] pt-6 sm:mt-8 sm:pt-7">
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1 rounded-full bg-[#1D352B]" />
                  <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#18181B] sm:text-xl">
                    Property Specifications
                  </h2>
                </div>
                <dl className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E7E6E2] bg-[#F7F6F2]/75 px-3.5 py-2.5 text-sm sm:px-4 sm:py-3"
                    >
                      <dt className="shrink-0 font-medium text-[#71717A]">{row.label}</dt>
                      <dd className="min-w-0 break-words text-right font-semibold text-[#18181B]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Assurance Strip */}
              <div className="mt-7 flex flex-wrap items-center gap-3 rounded-[8px] border border-[#E7E6E2] bg-[#F7F6F2] p-4 text-xs font-medium text-[#1D352B] sm:mt-8 sm:gap-5">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#1D352B]" />
                  Verified Listing Specs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#1D352B]" />
                  Transparent NPR Pricing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#1D352B]" />
                  Direct Site Visit Scheduling
                </span>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Advisor + Inquiry Form */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            {property.agent ? (
              <div className="overflow-hidden rounded-[10px] border border-[#E7E6E2] bg-white shadow-[0_8px_28px_-12px_rgba(24,24,27,0.08)]">
                <div className="bg-[#1D352B] px-5 py-3.5 text-white sm:px-6">
                  <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-white/90 uppercase">
                    Listed By Advisor
                  </p>
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-15 w-15 shrink-0 overflow-hidden rounded-[8px] border border-[#E7E6E2] bg-[#F7F6F2] sm:h-16 sm:w-16">
                      <SafeImage
                        src={property.agent.profile_image}
                        alt={property.agent.name}
                        fallbackLabel={property.agent.name.slice(0, 2).toUpperCase()}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/agents/${property.agent.slug}`}
                        className="font-display block truncate text-base font-semibold text-[#18181B] transition-colors hover:text-[#1D352B]"
                      >
                        {property.agent.name}
                      </Link>
                      <p className="mt-0.5 text-xs font-medium text-[#71717A]">
                        {property.agent.designation || "Property Advisor"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-[#E7E6E2] pt-4 text-sm text-[#52525B]">
                    <a
                      href={`tel:${property.agent.phone.replace(/\s+/g, "")}`}
                      className="flex items-center gap-2.5 rounded-[6px] bg-[#F7F6F2] px-3.5 py-2.5 font-medium text-[#18181B] transition-colors hover:bg-[#1D352B] hover:text-white"
                    >
                      <PhoneIcon className="h-4 w-4 shrink-0" />
                      <span>{property.agent.phone}</span>
                    </a>
                    <a
                      href={`mailto:${property.agent.email}`}
                      className="flex items-center gap-2.5 truncate rounded-[6px] bg-[#F7F6F2] px-3.5 py-2.5 font-medium text-[#18181B] transition-colors hover:bg-[#1D352B] hover:text-white"
                    >
                      <MailIcon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{property.agent.email}</span>
                    </a>
                  </div>

                  <Link
                    href={`/agents/${property.agent.slug}`}
                    className="group mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#E4E4E7] bg-white py-2.5 text-xs font-semibold text-[#18181B] transition-all hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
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
