"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LISTING_TYPES, PROPERTY_TYPES, resolveMediaUrl } from "@/lib/config";
import { cn } from "@/lib/format";
import type { BannerOut, HeroBannerContent, LocationOut } from "@/types/api";
import {
  ArrowRightIcon,
  BuildingIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";

interface HeroBannerSectionProps {
  banners: BannerOut[];
  locations: LocationOut[];
  config?: HeroBannerContent;
  websiteName?: string;
}

const HERO_QUICK_TYPES = [
  { label: "Flats", value: "Flat" },
  { label: "Houses", value: "House" },
  { label: "Villas", value: "Villa" },
  { label: "Land", value: "Land" },
  { label: "Apartments", value: "Apartment" },
  { label: "Commercial", value: "Commercial" },
] as const;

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
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [listingType, setListingType] = useState<string>("For Sale");
  const [propertyType, setPropertyType] = useState<string>("");
  const [locationSlug, setLocationSlug] = useState<string>("");
  const [keyword, setKeyword] = useState<string>("");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateFromScroll = () => {
      if (!mediaQuery.matches) {
        setIsSearchExpanded(false);
        return;
      }
      setIsSearchExpanded(window.scrollY > 50);
    };
    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    mediaQuery.addEventListener("change", updateFromScroll);
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      mediaQuery.removeEventListener("change", updateFromScroll);
    };
  }, []);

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
  const headingWords = heading.trim().split(/\s+/);
  const splitCount =
    headingWords.length >= 6 ? 3 : headingWords.length >= 3 ? 2 : 0;
  const headingLineOne =
    splitCount > 0 ? headingWords.slice(0, -splitCount).join(" ") : heading;
  const headingLineTwo =
    splitCount > 0 ? headingWords.slice(-splitCount).join(" ") : "";
  const subtitle =
    currentBanner?.subtitle ||
    "Explore verified flats, family houses, luxury villas, commercial spaces, and prime land curated by trusted local experts.";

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
      {/* Full-bleed edge-to-edge background photography */}
      <div className="absolute inset-0 -z-10">
        {desktopImg ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={desktopImg}
              alt={heading}
              className="hidden h-full w-full object-cover object-center transition-opacity duration-700 md:block"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mobileImg || desktopImg}
              alt={heading}
              className="block h-full w-full object-cover object-center transition-opacity duration-700 md:hidden"
            />
          </>
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_top_right,_#0f766e_0%,_#0f172a_52%,_#020617_100%)]" />
        )}

        {showOverlay ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/45" />
            <div className="pointer-events-none absolute -top-28 left-1/4 h-96 w-[40rem] rounded-full bg-emerald-500/15 blur-3xl" />
          </>
        ) : null}
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-12 pb-14 sm:px-6 sm:pt-16 sm:pb-18 lg:px-8 lg:pt-20 lg:pb-20">
        {/* Top Split Editorial Grid */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Headline & Quick Links */}
          <div className="lg:col-span-7">
            <div className="relative mt-5">
              {/* Subtle hollow-stroke architectural watermark behind the headline */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -left-2 -z-0 hidden font-black tracking-[0.14em] text-transparent uppercase select-none [-webkit-text-stroke:1px_rgba(255,255,255,0.11)] sm:block sm:text-7xl lg:text-[5.5rem]"
              >
                NEPAL
              </span>

              <h1 className="relative z-10 text-3xl font-extrabold tracking-tight text-white [text-shadow:0_4px_28px_rgba(2,6,23,0.75)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
                <span className="block">{headingLineOne}</span>
                {headingLineTwo ? (
                  <span className="mt-1.5 flex items-center gap-3.5 sm:mt-2 sm:pl-6">
                    <span
                      aria-hidden="true"
                      className="hidden h-[3px] w-10 shrink-0 rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 shadow-[0_0_12px_rgba(52,211,153,0.6)] sm:inline-block lg:w-14"
                    />
                    <span className="bg-gradient-to-r from-emerald-200 via-white to-amber-200 bg-clip-text font-black tracking-tight text-transparent italic">
                      {headingLineTwo}
                    </span>
                  </span>
                ) : null}
              </h1>
            </div>

            {/* <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200/95 sm:text-lg">
              {subtitle}
            </p> */}

            {/* Quick Property Type Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {HERO_QUICK_TYPES.map((item) => (
                <Link
                  key={item.value}
                  href={`/properties?property_type=${encodeURIComponent(item.value)}`}
                  className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:border-emerald-400/60 hover:bg-emerald-600/90"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={currentBanner?.button_link || "/properties"}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/35 transition-all hover:from-emerald-500 hover:to-teal-500"
              >
                <span>{currentBanner?.button_text || "Explore Properties"}</span>
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/agents"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white hover:text-slate-950"
              >
                <span>Meet Our Advisors</span>
              </Link>
            </div>
          </div>

          {/* Right Curated Highlights Card */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="rounded-3xl border border-white/15 bg-slate-950/55 p-6 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
                    Nepal Property Index
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-white">
                    Curated Verified Portfolio
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                  <ShieldCheckIcon className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="text-xl font-extrabold text-white">8 Types</p>
                  <p className="mt-0.5 text-[11px] text-slate-300">Flat to Villa</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="text-xl font-extrabold text-emerald-300">4 Hubs</p>
                  <p className="mt-0.5 text-[11px] text-slate-300">Ktm · Pkr · Ltp · Ctw</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="text-xl font-extrabold text-amber-300">100%</p>
                  <p className="mt-0.5 text-[11px] text-slate-300">Lalpurja Checked</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <Link
                  href="/properties?property_type=Flat"
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:border-emerald-400/50 hover:bg-white/10"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                      <BuildingIcon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">Modern Flats &amp; Apartments</p>
                      <p className="text-xs text-slate-300">Baneshwor, Patan &amp; Jhamsikhel</p>
                    </div>
                  </div>
                  <ArrowRightIcon className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-emerald-300" />
                </Link>

                <Link
                  href="/properties?property_type=Villa"
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:border-emerald-400/50 hover:bg-white/10"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                      <BuildingIcon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">Houses &amp; Luxury Villas</p>
                      <p className="text-xs text-slate-300">Budhanilkantha &amp; Bhaisepati</p>
                    </div>
                  </div>
                  <ArrowRightIcon className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-amber-300" />
                </Link>

                <Link
                  href="/properties?property_type=Land"
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition-all hover:border-emerald-400/50 hover:bg-white/10"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                      <BuildingIcon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">Commercial &amp; Land Plots</p>
                      <p className="text-xs text-slate-300">Kathmandu, Pokhara &amp; Chitwan</p>
                    </div>
                  </div>
                  <ArrowRightIcon className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-sky-300" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-Responsive Frosted Search Console (desktop-only animation; static full-width on mobile) */}
        <div
          className={cn(
            "mx-auto mt-10 rounded-3xl border border-white/25 bg-white/95 p-4 shadow-[0_28px_65px_-15px_rgba(2,6,23,0.55)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-5 lg:transition-all lg:duration-500 lg:ease-out",
            isSearchExpanded
              ? "lg:mt-8 lg:max-w-7xl lg:translate-y-0 lg:p-5"
              : "lg:mt-12 lg:max-w-xl lg:translate-y-2 lg:p-3.5"
          )}
        >
          {/* Buy / Rent / Lease tabs */}
          <div
            className={cn(
              "mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 lg:transition-all lg:duration-300",
              isSearchExpanded ? "lg:mb-3.5 lg:pb-3.5" : "lg:mb-2.5 lg:pb-2.5"
            )}
          >
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {LISTING_TYPES.map((item) => {
                const selected = listingType === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setListingType(item.value)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-bold sm:text-sm lg:transition-all",
                      isSearchExpanded
                        ? "lg:px-4 lg:py-1.5 lg:text-sm"
                        : "lg:px-3 lg:py-1 lg:text-xs",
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
                  "rounded-full px-4 py-1.5 text-xs font-bold sm:text-sm lg:transition-all",
                  isSearchExpanded
                    ? "lg:px-4 lg:py-1.5 lg:text-sm"
                    : "lg:px-3 lg:py-1 lg:text-xs",
                  listingType === ""
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                )}
              >
                All Listings
              </button>
            </div>
            <p
              className={cn(
                "hidden text-xs font-medium text-slate-500 sm:block",
                !isSearchExpanded && "lg:hidden"
              )}
            >
              Instant search across Flats, Houses, Villas, Commercial &amp; Land
            </p>
          </div>

          {/* Search Form Inputs */}
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 gap-2.5 md:grid-cols-12 md:gap-3"
          >
            {/* Keyword / Address */}
            <div className="md:col-span-4">
              <label
                htmlFor="hero-keyword"
                className={cn(
                  "mb-1 block text-[11px] font-bold tracking-wide text-slate-500 uppercase lg:transition-all",
                  !isSearchExpanded && "lg:sr-only"
                )}
              >
                Area or Keyword
              </label>
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="hero-keyword"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Baneshwor, Bhaisepati, Pokhara..."
                  className={cn(
                    "h-11.5 w-full rounded-2xl border border-slate-200 bg-slate-50/80 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none lg:transition-all",
                    isSearchExpanded ? "lg:h-11.5" : "lg:h-10"
                  )}
                />
              </div>
            </div>

            {/* Property Type Selector */}
            <div className="md:col-span-3">
              <label
                htmlFor="hero-property-type"
                className={cn(
                  "mb-1 block text-[11px] font-bold tracking-wide text-slate-500 uppercase lg:transition-all",
                  !isSearchExpanded && "lg:sr-only"
                )}
              >
                Property Type
              </label>
              <select
                id="hero-property-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className={cn(
                  "h-11.5 w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 text-sm font-medium text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none lg:transition-all",
                  isSearchExpanded ? "lg:h-11.5" : "lg:h-10"
                )}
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
              <label
                htmlFor="hero-location"
                className={cn(
                  "mb-1 block text-[11px] font-bold tracking-wide text-slate-500 uppercase lg:transition-all",
                  !isSearchExpanded && "lg:sr-only"
                )}
              >
                Location
              </label>
              <div className="relative">
                <MapPinIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  id="hero-location"
                  value={locationSlug}
                  onChange={(e) => setLocationSlug(e.target.value)}
                  className={cn(
                    "h-11.5 w-full rounded-2xl border border-slate-200 bg-slate-50/80 pr-3 pl-10 text-sm font-medium text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none lg:transition-all",
                    isSearchExpanded ? "lg:h-11.5" : "lg:h-10"
                  )}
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
            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                className={cn(
                  "flex h-11.5 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 px-5 text-sm font-bold text-white shadow-md shadow-emerald-950/15 hover:from-emerald-800 hover:to-teal-800 lg:transition-all",
                  isSearchExpanded ? "lg:h-11.5" : "lg:h-10"
                )}
              >
                <SearchIcon className="h-4 w-4" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>

        {/* Slide indicators when multiple banners exist */}
        {activeBanners.length > 1 ? (
          <div className="mt-6 flex items-center justify-center gap-3">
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
