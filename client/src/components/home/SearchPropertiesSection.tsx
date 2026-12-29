"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LISTING_TYPES, PRICE_RANGE_PRESETS, PROPERTY_TYPES } from "@/lib/config";
import type { LocationOut, SearchPropertiesContent } from "@/types/api";
import { ArrowRightIcon, SearchIcon } from "@/components/icons/Icons";

interface SearchPropertiesSectionProps {
  title?: string;
  config?: SearchPropertiesContent;
  locations: LocationOut[];
}

export function SearchPropertiesSection({
  title,
  config,
  locations,
}: SearchPropertiesSectionProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [locationSlug, setLocationSlug] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [listingType, setListingType] = useState("");
  const [pricePresetIndex, setPricePresetIndex] = useState("0");
  const [bedrooms, setBedrooms] = useState("");

  const showPropertyType = config?.show_property_type ?? true;
  const showListingType = config?.show_listing_type ?? true;
  const showLocation = config?.show_location ?? true;
  const showPriceRange = config?.show_price_range ?? true;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (locationSlug) params.set("location_slug", locationSlug);
    if (propertyType) params.set("property_type", propertyType);
    if (listingType) params.set("listing_type", listingType);
    if (bedrooms) params.set("bedrooms", bedrooms);

    const preset = PRICE_RANGE_PRESETS[Number(pricePresetIndex)] || PRICE_RANGE_PRESETS[0];
    if (preset?.min) params.set("min_price", preset.min);
    if (preset?.max) params.set("max_price", preset.max);

    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  const hasActiveFilters =
    keyword.trim() !== "" ||
    locationSlug !== "" ||
    propertyType !== "" ||
    listingType !== "" ||
    pricePresetIndex !== "0" ||
    bedrooms !== "";

  const handleReset = () => {
    setKeyword("");
    setLocationSlug("");
    setPropertyType("");
    setListingType("");
    setPricePresetIndex("0");
    setBedrooms("");
  };

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-[#E7E6E2] bg-gradient-to-br from-white via-[#FDFCF9] to-[#F6F5F0] p-6 shadow-[0_24px_60px_-34px_rgba(24,24,27,0.22)] sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-5 border-b border-[#ECEAE4] pb-6 lg:flex-row lg:items-end lg:pb-7">
            <div className="max-w-2xl">
              {/* <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#047857] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" aria-hidden="true" />
                Smart Property Filter
              </span> */}
              <h2 className="font-display mt-3 text-2xl font-bold tracking-[-0.03em] text-[#18181B] sm:text-3xl lg:text-[34px] lg:leading-[1.12]">
                {config?.heading || title || "Browse by Type & Budget"}
              </h2>
            </div>

            {/* Quick Budget Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {PRICE_RANGE_PRESETS.slice(1).map((preset) => {
                const params = new URLSearchParams();
                if (preset.min) params.set("min_price", preset.min);
                if (preset.max) params.set("max_price", preset.max);
                return (
                  <Link
                    key={preset.label}
                    href={`/properties?${params.toString()}`}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#3F3F46] shadow-2xs transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                  >
                    <span>{preset.label}</span>
                    <ArrowRightIcon className="h-3 w-3 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5"
          >
            {/* Keyword */}
            <div className="sm:col-span-2 lg:col-span-6">
              <label className="mb-2 block text-[11px] font-bold tracking-[0.08em] text-[#71717A] uppercase">
                Keyword / Area
              </label>
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={config?.placeholder || "Search by location, title, or address..."}
                  className="h-12 w-full rounded-2xl border border-[#E4E2DC] bg-[#F7F6F2]/80 pr-4 pl-11 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-all duration-200 hover:border-[#1D352B]/40 focus:border-[#1D352B] focus:bg-white focus:ring-4 focus:ring-[#1D352B]/10 focus:outline-none"
                />
              </div>
            </div>

            {showLocation ? (
              <div className="lg:col-span-3">
                <label className="mb-2 block text-[11px] font-bold tracking-[0.08em] text-[#71717A] uppercase">
                  Location
                </label>
                <select
                  value={locationSlug}
                  onChange={(e) => setLocationSlug(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-[#E4E2DC] bg-[#F7F6F2]/80 px-4 text-sm font-medium text-[#18181B] transition-all duration-200 hover:border-[#1D352B]/40 focus:border-[#1D352B] focus:bg-white focus:ring-4 focus:ring-[#1D352B]/10 focus:outline-none"
                >
                  <option value="">Any Location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.slug}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {showPropertyType ? (
              <div className="lg:col-span-3">
                <label className="mb-2 block text-[11px] font-bold tracking-[0.08em] text-[#71717A] uppercase">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-[#E4E2DC] bg-[#F7F6F2]/80 px-4 text-sm font-medium text-[#18181B] transition-all duration-200 hover:border-[#1D352B]/40 focus:border-[#1D352B] focus:bg-white focus:ring-4 focus:ring-[#1D352B]/10 focus:outline-none"
                >
                  <option value="">Any Type</option>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {showListingType ? (
              <div className="lg:col-span-3">
                <label className="mb-2 block text-[11px] font-bold tracking-[0.08em] text-[#71717A] uppercase">
                  Listing Type
                </label>
                <select
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-[#E4E2DC] bg-[#F7F6F2]/80 px-4 text-sm font-medium text-[#18181B] transition-all duration-200 hover:border-[#1D352B]/40 focus:border-[#1D352B] focus:bg-white focus:ring-4 focus:ring-[#1D352B]/10 focus:outline-none"
                >
                  <option value="">Buy, Rent or Lease</option>
                  {LISTING_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label} ({item.value})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {showPriceRange ? (
              <div className="lg:col-span-3">
                <label className="mb-2 block text-[11px] font-bold tracking-[0.08em] text-[#71717A] uppercase">
                  Budget Range
                </label>
                <select
                  value={pricePresetIndex}
                  onChange={(e) => setPricePresetIndex(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-[#E4E2DC] bg-[#F7F6F2]/80 px-4 text-sm font-medium text-[#18181B] transition-all duration-200 hover:border-[#1D352B]/40 focus:border-[#1D352B] focus:bg-white focus:ring-4 focus:ring-[#1D352B]/10 focus:outline-none"
                >
                  {PRICE_RANGE_PRESETS.map((preset, idx) => (
                    <option key={preset.label} value={String(idx)}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="lg:col-span-3">
              <label className="mb-2 block text-[11px] font-bold tracking-[0.08em] text-[#71717A] uppercase">
                Bedrooms
              </label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="h-12 w-full rounded-2xl border border-[#E4E2DC] bg-[#F7F6F2]/80 px-4 text-sm font-medium text-[#18181B] transition-all duration-200 hover:border-[#1D352B]/40 focus:border-[#1D352B] focus:bg-white focus:ring-4 focus:ring-[#1D352B]/10 focus:outline-none"
              >
                <option value="">Any Bedrooms</option>
                <option value="1">1+ Bedroom</option>
                <option value="2">2+ Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
                <option value="5">5+ Bedrooms</option>
              </select>
            </div>

            <div className="flex items-end gap-2.5 sm:col-span-2 lg:col-span-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex h-12 shrink-0 items-center justify-center rounded-2xl border border-[#E4E2DC] bg-white px-4 text-xs font-semibold text-[#52525B] transition-colors hover:border-[#18181B]/30 hover:text-[#18181B]"
                >
                  Reset
                </button>
              ) : null}
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1D352B] to-[#14271F] px-6 text-sm font-bold text-white shadow-[0_12px_24px_-10px_rgba(29,53,43,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_28px_-10px_rgba(29,53,43,0.65)] focus-visible:ring-2 focus-visible:ring-[#047857]/40 focus-visible:outline-none"
              >
                <SearchIcon className="h-4 w-4" />
                <span>Search Properties</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
