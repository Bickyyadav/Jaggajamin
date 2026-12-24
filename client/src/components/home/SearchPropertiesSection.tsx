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

  return (
    <section className="border-b border-slate-200/80 bg-slate-50/90 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.08)] sm:p-7">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-emerald-800 uppercase">
                Smart Property Filter
              </span>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {config?.heading || title || "Browse by Type & Budget"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {config?.subheading ||
                  "Filter verified listings by location, property type, budget, and bedrooms."}
              </p>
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
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <span>{preset.label}</span>
                    <ArrowRightIcon className="h-3 w-3 opacity-60" />
                  </Link>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
          >
            {/* Keyword */}
            <div className="lg:col-span-2">
              <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                Keyword / Area
              </label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={config?.placeholder || "Search by location, title, or address..."}
                className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            {showLocation ? (
              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Location
                </label>
                <select
                  value={locationSlug}
                  onChange={(e) => setLocationSlug(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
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
              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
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
              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Listing Type
                </label>
                <select
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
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
              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Budget Range
                </label>
                <select
                  value={pricePresetIndex}
                  onChange={(e) => setPricePresetIndex(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  {PRICE_RANGE_PRESETS.map((preset, idx) => (
                    <option key={preset.label} value={String(idx)}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                Bedrooms
              </label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value="">Any Bedrooms</option>
                <option value="1">1+ Bedroom</option>
                <option value="2">2+ Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
                <option value="5">5+ Bedrooms</option>
              </select>
            </div>

            <div className="flex items-end sm:col-span-2 lg:col-span-1">
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
              >
                <SearchIcon className="h-4 w-4" />
                <span>Apply</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
