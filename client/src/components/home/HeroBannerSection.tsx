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

const DEFAULT_HERO_IMAGE = "/images/hero-nepal-villa.jpg";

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
    <section className="bg-[#F7F6F2] pt-6 pb-8 sm:pt-7 sm:pb-10 lg:pt-8 lg:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Kicker */}
        <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
          Discover Better Places
        </p>

        {/* Top Editorial Row */}
        <div className="mt-2.5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className="lg:col-span-7">
            <h1 className="font-display text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[42px] lg:text-[48px]">
              {currentBanner?.title ? (
                currentBanner.title
              ) : (
                <>
                  <span className="block">Find a place</span>
                  <span className="block">that feels like yours.</span>
                </>
              )}
            </h1>
          </div>

          <div className="lg:col-span-5 lg:flex lg:justify-end">
            <div className="mt-2 flex flex-wrap items-center gap-3 lg:mt-0">
              <Link
                href={currentBanner?.button_link || "/properties"}
                className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#1D352B] px-6 text-xs font-medium text-white transition-colors hover:bg-[#152820]"
              >
                {currentBanner?.button_text || "Explore Properties"}
              </Link>
            </div>
          </div>
        </div>

        {/* Hero Visual + Overlapping Search Bar */}
        <div className="relative mt-6 sm:mt-7">
          <div className="relative overflow-hidden bg-[#E7E5DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={desktopImg}
              alt={currentBanner?.title || "Modern Nepali architectural home with mountains"}
              className="hidden h-[300px] w-full object-cover object-center transition-opacity duration-500 sm:h-[330px] md:block lg:h-[350px] xl:h-[390px]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mobileImg}
              alt={currentBanner?.title || "Modern Nepali architectural home with mountains"}
              className="block h-[240px] w-full object-cover object-center transition-opacity duration-500 sm:h-[280px] md:hidden"
            />
          </div>

          {/* Floating Search Console */}
          <div className="relative z-10 mx-auto -mt-10 w-[calc(100%-1.5rem)] max-w-[1080px] rounded-[6px] border border-[#E7E6E2] bg-white p-4 shadow-[0_14px_36px_-10px_rgba(24,24,27,0.14)] sm:-mt-11 sm:w-[calc(100%-3rem)] sm:px-6 sm:py-4.5">
            <form
              onSubmit={handleSearchSubmit}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end lg:gap-3"
            >
              {/* Location */}
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-location"
                  className="mb-1.5 block text-[11px] font-medium text-[#71717A]"
                >
                  Location
                </label>
                <select
                  id="hero-location"
                  value={locationSlug}
                  onChange={(e) => setLocationSlug(e.target.value)}
                  className="h-10 w-full rounded-[4px] border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-xs font-bold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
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
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-property-type"
                  className="mb-1.5 block text-[11px] font-medium text-[#71717A]"
                >
                  Property type
                </label>
                <select
                  id="hero-property-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-10 w-full rounded-[4px] border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-xs font-bold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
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
              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-purpose"
                  className="mb-1.5 block text-[11px] font-bold text-[#71717A]"
                >
                  Purpose
                </label>
                <select
                  id="hero-purpose"
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value)}
                  className="h-10 w-full rounded-[4px] border  border-[#E4E4E7] bg-[#F7F6F2] px-3 text-xs font-bold text-[#18181B] focus:border-[#1D352B]  focus:bg-white focus:outline-none"
                >
                  {LISTING_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget (NPR) */}
              <div className="lg:col-span-2">
                <span className="mb-1.5 block text-[11px] font-bold text-[#71717A]">
                  Budget (NPR)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="hero-min-price"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    aria-label="Minimum budget in NPR"
                    className="h-10 w-full rounded-[4px] border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-xs font-bold text-[#18181B] placeholder:font-bold placeholder:text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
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
                    className="h-10 w-full rounded-[4px] border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 text-xs font-bold text-[#18181B] placeholder:font-bold placeholder:text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Search Button */}
              <div className="sm:col-span-2 lg:col-span-2">
                <button
                  type="submit"
                  className="flex h-10 w-full items-center justify-center rounded-[4px] bg-[#1D352B] px-5 text-xs font-medium text-white transition-colors hover:bg-[#152820]"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
