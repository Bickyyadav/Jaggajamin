"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LISTING_TYPES, PROPERTY_TYPES, resolveMediaUrl } from "@/lib/config";
import { cn } from "@/lib/format";
import type { BannerOut, HeroBannerContent, LocationOut } from "@/types/api";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  SearchIcon,
} from "@/components/icons/Icons";

interface HeroBannerSectionProps {
  banners: BannerOut[];
  locations: LocationOut[];
  config?: HeroBannerContent;
  websiteName?: string;
}

export function HeroBannerSection({
  banners,
  locations,
  config,
  websiteName = "JaggaJamin Nepal",
}: HeroBannerSectionProps) {
  const router = useRouter();
  const maxSlides = config?.max_slides ?? 5;
  const activeBanners = banners.slice(0, maxSlides);
  const autoplaySeconds = config?.autoplay_seconds ?? 6;
  const showOverlay = config?.show_overlay ?? true;

  const [slideIndex, setSlideIndex] = useState(0);
  const [listingType, setListingType] = useState<string>("For Sale");
  const [propertyType, setPropertyType] = useState<string>("");
  const [locationSlug, setLocationSlug] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeBanners.length);
    }, autoplaySeconds * 1000);
    return () => window.clearInterval(timer);
  }, [activeBanners.length, autoplaySeconds]);

  const currentBanner = activeBanners[slideIndex] || null;
  const desktopImg = resolveMediaUrl(currentBanner?.desktop_image);
  const mobileImg = resolveMediaUrl(currentBanner?.mobile_image) || desktopImg;

  const heading =
    currentBanner?.title || `Find Your Dream Property Across Nepal with ${websiteName}`;
  const subtitle =
    currentBanner?.subtitle ||
    "Explore verified houses, prime land, modern apartments, and commercial spaces curated by trusted local experts.";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType) params.set("listing_type", listingType);
    if (propertyType) params.set("property_type", propertyType);
    if (locationSlug) params.set("location_slug", locationSlug);
    if (keyword.trim()) params.set("keyword", keyword.trim());
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <section className="relative isolate overflow-hidden bg-slate-950">
      {/* Background image (full image visible via object-contain + ambient blurred fill) */}
      <div className="absolute inset-0 -z-10">
        {desktopImg ? (
          <>
            <div className="h-full w-full bg-[radial-gradient(circle_at_top_right,_#0f766e_0%,_#0f172a_52%,_#020617_100%)]" />
            {/* Ambient blurred fill so sides blend smoothly on any aspect ratio */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={desktopImg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-35 blur-2xl md:block"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mobileImg || desktopImg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 block h-full w-full scale-110 object-cover opacity-35 blur-2xl md:hidden"
            />
            {/* Full uncropped foreground image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={desktopImg}
              alt={heading}
              className="absolute inset-0 hidden h-full w-full object-contain object-center md:block"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mobileImg || desktopImg}
              alt={heading}
              className="absolute inset-0 block h-full w-full object-contain object-center md:hidden"
            />
          </>
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_top_right,_#0f766e_0%,_#0f172a_52%,_#020617_100%)]" />
        )}

        {showOverlay ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/55 to-slate-950/90" />
            <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />
          </>
        ) : null}
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold tracking-wider text-emerald-200 uppercase backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span>Verified Luxury &amp; Heritage Real Estate in Nepal</span>
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.5rem] lg:leading-[1.09]">
            {heading}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-200/95 sm:text-lg">
            {subtitle}
          </p>

          {currentBanner?.button_text && currentBanner?.button_link ? (
            <div className="mt-7">
              <Link
                href={currentBanner.button_link}
                className="group inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/12 px-6 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-all hover:bg-white hover:text-slate-950"
              >
                <span>{currentBanner.button_text}</span>
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          ) : null}
        </div>

        {/* Hero Search Card */}
        <div className="mx-auto mt-10 max-w-5xl rounded-3xl border border-white/20 bg-white/98 p-3.5 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.5)] ring-1 ring-slate-900/5 backdrop-blur-md sm:p-5">
          {/* Buy / Rent / Lease tabs */}
          <div className="mb-3.5 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3.5">
            {LISTING_TYPES.map((item) => {
              const selected = listingType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setListingType(item.value)}
                  className={cn(
                    "rounded-full px-4.5 py-1.5 text-xs font-bold transition-all sm:text-sm",
                    selected
                      ? "bg-gradient-to-r from-emerald-700 to-teal-700 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setListingType("")}
              className={cn(
                "rounded-full px-4.5 py-1.5 text-xs font-bold transition-all sm:text-sm",
                listingType === ""
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
              )}
            >
              All Listings
            </button>
          </div>

          {/* Search Form Inputs */}
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 gap-3 md:grid-cols-12"
          >
            {/* Keyword / Address */}
            <div className="md:col-span-4">
              <label htmlFor="hero-keyword" className="sr-only">
                Search keyword or neighborhood
              </label>
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="hero-keyword"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="City, area, or property title..."
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/80 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Property Type Selector */}
            <div className="md:col-span-3">
              <label htmlFor="hero-property-type" className="sr-only">
                Property Type
              </label>
              <select
                id="hero-property-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 text-sm font-medium text-slate-800 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value="">All Property Types</option>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Selector */}
            <div className="md:col-span-3">
              <label htmlFor="hero-location" className="sr-only">
                Location
              </label>
              <div className="relative">
                <MapPinIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  id="hero-location"
                  value={locationSlug}
                  onChange={(e) => setLocationSlug(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/80 pr-3 pl-10 text-sm font-medium text-slate-800 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none"
                >
                  <option value="">All Locations</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.slug}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 px-5 text-sm font-bold text-white shadow-md shadow-emerald-950/15 transition-all hover:from-emerald-800 hover:to-teal-800"
              >
                <SearchIcon className="h-4 w-4" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>

        {/* Subtle Hero Trust Strip */}
        <div className="mx-auto mt-7 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300/90">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Verified Ownership &amp; Lalpurja Checks
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Boutique Hotels &amp; Prime Land
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Transparent NPR Pricing
          </span>
        </div>

        {/* Slide indicators when multiple banners exist */}
        {activeBanners.length > 1 ? (
          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)
              }
              aria-label="Previous banner"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {activeBanners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    idx === slideIndex ? "w-7 bg-emerald-400" : "w-2 bg-white/45 hover:bg-white/75"
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % activeBanners.length)}
              aria-label="Next banner"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
