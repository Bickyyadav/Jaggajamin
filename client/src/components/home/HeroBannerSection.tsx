"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LISTING_TYPES, PROPERTY_TYPES, resolveMediaUrl } from "@/lib/config";
import type { BannerOut, HeroBannerContent, LocationOut } from "@/types/api";

interface HeroBannerSectionProps {
  banners: BannerOut[];
  locations: LocationOut[];
  config?: HeroBannerContent;
  websiteName?: string;
}

const DEFAULT_HERO_IMAGE = "/images/hero-bg.webp";

export function HeroBannerSection({
  banners,
  locations,
  config,
}: HeroBannerSectionProps) {
  const router = useRouter();
  const maxSlides = config?.max_slides ?? 5;
  const activeBanners = banners.slice(0, maxSlides);
  const autoplaySeconds = config?.autoplay_seconds ?? 6;

  const [slideIndex, setSlideIndex] = useState(0);
  const [locationSlug, setLocationSlug] = useState<string>("");
  const [propertyType, setPropertyType] = useState<string>("");
  const [listingType, setListingType] = useState<string>("For Sale");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeBanners.length);
    }, autoplaySeconds * 1000);
    return () => window.clearInterval(timer);
  }, [activeBanners.length, autoplaySeconds]);

  const currentBanner = activeBanners[slideIndex] || null;
  const desktopImg = resolveMediaUrl(currentBanner?.desktop_image) || DEFAULT_HERO_IMAGE;
  const mobileImg = resolveMediaUrl(currentBanner?.mobile_image) || desktopImg;

  const subtitle =
    currentBanner?.subtitle ||
    "Discover verified homes, apartments, land and commercial properties across Nepal.";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (locationSlug) params.set("location_slug", locationSlug);
    if (propertyType) params.set("property_type", propertyType);
    if (listingType) params.set("listing_type", listingType);
    if (minPrice.trim()) params.set("min_price", minPrice.trim());
    if (maxPrice.trim()) params.set("max_price", maxPrice.trim());
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <section className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-between overflow-hidden bg-[#18181B] pt-6 pb-6 sm:min-h-[100svh] sm:pt-12 sm:pb-12 lg:pt-16 lg:pb-14">
      {/* Full-screen Background Image */}
      <div className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={desktopImg}
          alt={currentBanner?.title || "Modern architectural home"}
          className="hidden h-full w-full object-cover object-center transition-opacity duration-500 md:block"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mobileImg}
          alt={currentBanner?.title || "Modern architectural home"}
          className="block h-full w-full object-cover object-center transition-opacity duration-500 md:hidden"
        />
        {/* Scrim for top text legibility & soft bottom fade */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/75 to-transparent sm:h-32" />
      </div>

      {/* Top Editorial Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          {/* Kicker Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-white/95 uppercase">
              Discover Better Places
            </span>
          </div>

          {/* Headline */}
          <h1 className="mt-3.5 font-display text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:mt-4 sm:text-[44px] sm:leading-[1.08] lg:text-[52px]">
            {currentBanner?.title ? (
              currentBanner.title
            ) : (
              <>
                <span className="block">Find a place</span>
                <span className="block">that feels like yours.</span>
              </>
            )}
          </h1>

          {/* Primary CTA */}
          <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-6">
            <Link
              href={currentBanner?.button_link || "/properties"}
              className="group inline-flex h-10.5 items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-semibold tracking-wide text-[#18181B] shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3)] transition-all hover:bg-[#F7F6F2] sm:h-11 sm:rounded-[6px] sm:px-6 sm:text-[13px]"
            >
              <span>{currentBanner?.button_text || "Explore Properties"}</span>
              <svg
                className="h-4 w-4 text-[#1D352B] transition-transform duration-200 group-hover:translate-x-0.5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Floating Search Console */}
      <div className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-4 sm:mt-24 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-[1080px] rounded-2xl border border-[#E7E6E2] bg-white/95 p-4 shadow-[0_18px_40px_-12px_rgba(24,24,27,0.28)] backdrop-blur-md sm:rounded-[6px] sm:px-6 sm:py-4.5 sm:shadow-[0_14px_36px_-10px_rgba(24,24,27,0.18)] sm:backdrop-blur-sm">
            <form
              onSubmit={handleSearchSubmit}
              className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-12 lg:items-end lg:gap-3"
            >
              {/* Location */}
              <div className="col-span-1 lg:col-span-3">
                <label
                  htmlFor="hero-location"
                  className="mb-1 block text-[11px] font-medium text-[#71717A] sm:mb-1.5"
                >
                  Location
                </label>
                <select
                  id="hero-location"
                  value={locationSlug}
                  onChange={(e) => setLocationSlug(e.target.value)}
                  className="h-10 w-full truncate rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-[12.5px] font-bold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none sm:rounded-[4px] sm:px-3 sm:text-xs"
                >
                  <option value="">Kathmandu (All)</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.slug}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Type */}
              <div className="col-span-1 lg:col-span-3">
                <label
                  htmlFor="hero-property-type"
                  className="mb-1 block text-[11px] font-medium text-[#71717A] sm:mb-1.5"
                >
                  Property type
                </label>
                <select
                  id="hero-property-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-10 w-full truncate rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-[12.5px] font-bold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none sm:rounded-[4px] sm:px-3 sm:text-xs"
                >
                  <option value="">All Properties</option>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Purpose */}
              <div className="col-span-1 lg:col-span-2">
                <label
                  htmlFor="hero-purpose"
                  className="mb-1 block text-[11px] font-bold text-[#71717A] sm:mb-1.5"
                >
                  Purpose
                </label>
                <select
                  id="hero-purpose"
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value)}
                  className="h-10 w-full truncate rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-[12.5px] font-bold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none sm:rounded-[4px] sm:px-3 sm:text-xs"
                >
                  {LISTING_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget (NPR) */}
              <div className="col-span-1 lg:col-span-2">
                <span className="mb-1 block text-[11px] font-bold text-[#71717A] sm:mb-1.5">
                  Budget (NPR)
                </span>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <input
                    id="hero-min-price"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    aria-label="Minimum budget in NPR"
                    className="h-10 w-full min-w-0 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-2 text-[12.5px] font-bold text-[#18181B] placeholder:font-bold placeholder:text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none sm:rounded-[4px] sm:px-2.5 sm:text-xs"
                  />
                  <input
                    id="hero-max-price"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max"
                    aria-label="Maximum budget in NPR"
                    className="h-10 w-full min-w-0 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-2 text-[12.5px] font-bold text-[#18181B] placeholder:font-bold placeholder:text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none sm:rounded-[4px] sm:px-2.5 sm:text-xs"
                  />
                </div>
              </div>

              {/* Search Button */}
              <div className="col-span-2 lg:col-span-2">
                <button
                  type="submit"
                  className="flex h-11 w-full items-center justify-center rounded-xl bg-[#1D352B] px-5 text-[13px] font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-[#152820] sm:h-10 sm:rounded-[4px] sm:text-xs sm:font-medium sm:tracking-normal sm:shadow-none"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
    </section>
  );
}
