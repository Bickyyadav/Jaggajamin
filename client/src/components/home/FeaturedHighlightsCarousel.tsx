"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { LocationOut, PropertyOut } from "@/types/api";
import {
  cn,
  formatNprPrice,
  formatPropertyLocation,
  getPrimaryPropertyImage,
} from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  ArrowRightIcon,
  BuildingIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  MapPinIcon,
} from "@/components/icons/Icons";

interface FeaturedHighlightsCarouselProps {
  properties?: PropertyOut[];
  locations?: LocationOut[];
}

const FALLBACK_SNAPSHOT = [
  { name: "Central Kathmandu", price: "NPR 14,500 /Sq.Ft.", slug: "" },
  { name: "Lalitpur", price: "NPR 12,800 /Sq.Ft.", slug: "" },
  { name: "Budhanilkantha", price: "NPR 11,400 /Sq.Ft.", slug: "" },
  { name: "Bhaktapur", price: "NPR 9,800 /Sq.Ft.", slug: "" },
  { name: "Pokhara", price: "NPR 10,500 /Sq.Ft.", slug: "" },
];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "rent", label: "Rent a home" },
  { key: "buy", label: "Buy a home" },
] as const;

const CARD_SCROLL_GAP = 20;

const cardBase =
  "flex w-[316px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] border border-[#E9E7E1] shadow-[0_14px_34px_-26px_rgba(24,24,27,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D9D5CB] hover:shadow-[0_26px_46px_-28px_rgba(24,24,27,0.4)] sm:w-[350px] xl:w-[366px]";

const propertyRowClass =
  "group relative flex items-center gap-3 rounded-2xl border border-[#ECEAE4] bg-white p-3 transition-all duration-200 hover:border-[#1D352B]/25 hover:shadow-[0_14px_28px_-22px_rgba(24,24,27,0.4)]";

const CALCULATORS: {
  title: string;
  desc: string;
  href: string;
  tone: string;
  icon: ReactNode;
}[] = [
  {
    title: "Check Affordability",
    desc: "Know your buying budget",
    href: "/properties?listing_type=For+Sale",
    tone: "bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700 ring-emerald-200/70",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <line x1="8" y1="7" x2="16" y2="7" />
        <line x1="8" y1="12" x2="10" y2="12" />
        <line x1="14" y1="12" x2="16" y2="12" />
        <line x1="8" y1="16" x2="10" y2="16" />
        <line x1="14" y1="16" x2="16" y2="16" />
      </svg>
    ),
  },
  {
    title: "Buy vs Rent",
    desc: "Compare owning vs renting",
    href: "/properties",
    tone: "bg-gradient-to-br from-amber-100 to-amber-50 text-amber-700 ring-amber-200/70",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v18" />
        <path d="M5 7h14" />
        <path d="m7 7-3 6a3 3 0 0 0 6 0L7 7Z" />
        <path d="m17 7-3 6a3 3 0 0 0 6 0l-3-6Z" />
        <path d="M8 21h8" />
      </svg>
    ),
  },
  {
    title: "Cost of Living",
    desc: "Monthly expense estimate",
    href: "/about",
    tone: "bg-gradient-to-br from-sky-100 to-sky-50 text-sky-700 ring-sky-200/70",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20V10" />
        <path d="M10 20V4" />
        <path d="M16 20v-7" />
        <path d="M21 20H3" />
      </svg>
    ),
  },
];

export function FeaturedHighlightsCarousel({
  properties = [],
  locations = [],
}: FeaturedHighlightsCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activityFilter, setActivityFilter] = useState<"all" | "rent" | "buy">("all");
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [canScroll, setCanScroll] = useState({ left: false, right: true });

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScroll({
      left: el.scrollLeft > 4,
      right: el.scrollLeft < maxScroll - 4,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    window.addEventListener("resize", updateScrollState);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByCard = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-highlight-card]");
    const step = firstCard ? firstCard.offsetWidth + CARD_SCROLL_GAP : 380;
    el.scrollBy({ left: direction === "left" ? -step : step, behavior: "smooth" });
  };

  const toggleLike = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const matchingRecommendations = properties.filter((p) => {
    if (activityFilter === "rent") {
      return p.listing_type.toLowerCase().includes("rent");
    }
    if (activityFilter === "buy") {
      return p.listing_type.toLowerCase().includes("sale");
    }
    return true;
  });

  const recommendationList = matchingRecommendations.slice(0, 3);
  const trendingList = properties.slice(0, 4);

  const snapshotRows =
    locations.length > 0
      ? locations.slice(0, 5).map((loc, idx) => ({
        name: loc.name,
        price: FALLBACK_SNAPSHOT[idx % FALLBACK_SNAPSHOT.length].price,
        slug: loc.slug,
      }))
      : FALLBACK_SNAPSHOT;

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#E7E6E2] bg-gradient-to-br from-white via-[#FDFCF9] to-[#F6F5F0] p-4 shadow-[0_28px_70px_-42px_rgba(24,24,27,0.35)] sm:rounded-[30px] sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-16 h-72 w-72 rounded-full bg-emerald-200/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-amber-200/20 blur-3xl"
      />

      <div className="relative">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div className="min-w-0 max-w-2xl">
            {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-[10.5px] font-bold tracking-[0.14em] text-emerald-800 uppercase">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5l2.05 5.45L19.5 10l-5.45 2.05L12 17.5l-2.05-5.45L4.5 10l5.45-2.05L12 2.5z" />
              </svg>
              Curated highlights
            </span> */}
            <h3 className="mt-3 font-display text-[28px] leading-[1.08] font-bold tracking-[-0.035em] text-[#18181B] sm:text-[34px] lg:text-[42px]">
              Find the right space{" "}
              <span className="bg-gradient-to-r from-[#1D352B] via-[#047857] to-[#0D9488] bg-clip-text text-transparent">
                for your next chapter.
              </span>
            </h3>
            {/* <p className="mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-[#52525B] sm:text-[15px]">
              Handpicked listings, local price signals and smart tools to help you
              choose with confidence.
            </p> */}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard("left")}
              disabled={!canScroll.left}
              aria-label="Scroll highlights left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-sm transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#E4E4E7] disabled:hover:bg-white disabled:hover:text-[#18181B]"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("right")}
              disabled={!canScroll.right}
              aria-label="Scroll highlights right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-sm transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#E4E4E7] disabled:hover:bg-white disabled:hover:text-[#18181B]"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <div
            ref={scrollRef}
            onScroll={updateScrollState}
            className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pt-2 pb-4"
          >
            {/* Card 1: Property Recommendations */}
            <article
              data-highlight-card
              className={cn(cardBase, "bg-gradient-to-b from-[#FFFDF3] via-white to-white")}
            >
              <div className="flex flex-1 flex-col p-5">
                <CardHeader
                  title="Property Recommendations"
                  subtitle="Across Nepal"
                  iconClass="bg-gradient-to-br from-amber-100 to-amber-50 text-[#B45309] ring-amber-200/70"
                  icon={
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                      <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
                    </svg>
                  }
                />

                <div className="mt-4">
                  <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#A1A1AA] uppercase">
                    Based on activity
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {FILTERS.map((filter) => {
                      const isActive = activityFilter === filter.key;
                      return (
                        <button
                          key={filter.key}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setActivityFilter(filter.key)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                            isActive
                              ? "border-[#1D352B] bg-[#1D352B] text-white shadow-sm"
                              : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#1D352B]/50 hover:text-[#18181B]"
                          )}
                        >
                          {filter.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {recommendationList.length > 0 ? (
                    recommendationList.map((property) => {
                      const isLiked = !!likedIds[property.id];
                      return (
                        <div key={property.id} className={propertyRowClass}>
                          <Link
                            href={`/properties/${property.slug}`}
                            className="flex min-w-0 flex-1 items-center gap-3 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#047857]/40"
                          >
                            <PropertyThumb
                              property={property}
                              className="h-[68px] w-[78px]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] font-bold text-[#18181B] transition-colors group-hover:text-[#1D352B]">
                                {property.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#71717A]">
                                {formatPropertyLocation(property)}
                              </p>
                              <p className="mt-1.5 text-sm font-bold text-[#1D352B]">
                                {formatNprPrice(property.price, property.currency)}
                              </p>
                            </div>
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => toggleLike(e, property.id)}
                            aria-label={isLiked ? "Remove saved property" : "Save property"}
                            aria-pressed={isLiked}
                            className={cn(
                              "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300",
                              isLiked
                                ? "bg-rose-50 text-rose-500"
                                : "bg-[#FAFAF8] text-[#C4C2BA] hover:bg-rose-50 hover:text-rose-500"
                            )}
                          >
                            <HeartIcon filled={isLiked} className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })
                  ) : properties.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-[#E4E4E7] bg-white/70 p-5 text-center text-[13px] text-[#71717A]">
                      Browse verified listings across Nepal.
                    </p>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[#E4E4E7] bg-white/70 p-5 text-center">
                      <p className="text-[13px] text-[#71717A]">
                        No {activityFilter === "rent" ? "rental" : "for-sale"} listings
                        available right now.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActivityFilter("all")}
                        className="mt-2 text-[13px] font-semibold text-[#047857] underline-offset-2 hover:underline"
                      >
                        Show all properties
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4">
                  <CardFooterLink href="/properties" label="Show Recommendations" />
                </div>
              </div>
            </article>

            {/* Card 2: Compare Properties */}
            <article
              data-highlight-card
              className={cn(cardBase, "bg-gradient-to-b from-[#FFF5F2] via-white to-white")}
            >
              <div className="flex flex-1 flex-col p-5">
                <CardHeader
                  title="Compare Properties"
                  subtitle="Side-by-side evaluation"
                  iconClass="bg-gradient-to-br from-rose-100 to-rose-50 font-mono text-xs font-bold text-rose-700 ring-rose-200/70"
                  icon={<span aria-hidden="true">A|B</span>}
                />

                {/* Stylized Comparison Graphic */}
                <div className="my-auto flex flex-col justify-center py-5">
                  <div
                    aria-hidden="true"
                    className="relative flex items-center justify-center py-2"
                  >
                    <div className="relative -mr-3 h-[116px] w-[132px] -rotate-6 overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white shadow-[0_18px_30px_-20px_rgba(24,24,27,0.4)]">
                      <div className="h-11 bg-gradient-to-br from-emerald-100 to-emerald-50 p-2.5">
                        <div className="h-2 w-14 rounded-full bg-emerald-300/80" />
                        <div className="mt-1.5 h-1.5 w-9 rounded-full bg-emerald-200/80" />
                      </div>
                      <div className="space-y-2 p-3">
                        <div className="h-2 w-16 rounded-full bg-zinc-200" />
                        <div className="h-1.5 w-20 rounded-full bg-zinc-100" />
                        <div className="mt-3 flex items-center gap-1">
                          <span className="h-2 w-8 rounded-full bg-emerald-400" />
                          <span className="h-2 w-5 rounded-full bg-emerald-100" />
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 -mx-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FDE047] to-[#F59E0B] text-xs font-extrabold tracking-wide text-[#18181B] shadow-[0_10px_20px_-8px_rgba(245,158,11,0.8)] ring-4 ring-white">
                      VS
                    </div>

                    <div className="relative -ml-3 h-[116px] w-[132px] rotate-6 overflow-hidden rounded-2xl border border-[#ECEAE4] bg-white shadow-[0_18px_30px_-20px_rgba(24,24,27,0.4)]">
                      <div className="h-11 bg-gradient-to-br from-amber-100 to-amber-50 p-2.5">
                        <div className="h-2 w-14 rounded-full bg-amber-300/80" />
                        <div className="mt-1.5 h-1.5 w-9 rounded-full bg-amber-200/80" />
                      </div>
                      <div className="space-y-2 p-3">
                        <div className="h-2 w-16 rounded-full bg-zinc-200" />
                        <div className="h-1.5 w-20 rounded-full bg-zinc-100" />
                        <div className="mt-3 flex items-center gap-1">
                          <span className="h-2 w-8 rounded-full bg-amber-400" />
                          <span className="h-2 w-5 rounded-full bg-amber-100" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-center">
                    <h5 className="text-[16px] font-bold tracking-[-0.01em] text-[#18181B]">
                      Compare side by side
                    </h5>
                    <p className="mx-auto mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-[#71717A]">
                      Evaluate properties to compare prices, amenities &amp; location
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {["Price", "Amenities", "Location"].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#FDE68A] bg-[#FEFCE8] px-3 py-1 text-xs font-semibold text-[#854D0E]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4">
                  <CardFooterLink href="/properties" label="Compare Properties" />
                </div>
              </div>
            </article>

            {/* Card 3: Trending Right Now */}
            <article
              data-highlight-card
              className={cn(cardBase, "bg-gradient-to-b from-[#F0FDF4] via-white to-white")}
            >
              <div className="flex flex-1 flex-col p-5">
                <CardHeader
                  title="Trending Right Now"
                  subtitle="Popular picks across Nepal"
                  iconClass="bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700 ring-emerald-200/70"
                  icon={
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 011.925-3.545 3.75 3.75 0 013.255 3.717z"
                        clipRule="evenodd"
                      />
                    </svg>
                  }
                />

                <div className="mt-4 space-y-2.5">
                  {trendingList.length > 0 ? (
                    trendingList.map((property, index) => (
                      <Link
                        key={property.id}
                        href={`/properties/${property.slug}`}
                        className={cn(
                          propertyRowClass,
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                        )}
                      >
                        <PropertyThumb
                          property={property}
                          className="h-[68px] w-[78px]"
                          badge={`#${index + 1}`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-bold text-[#18181B] transition-colors group-hover:text-[#1D352B]">
                            {property.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#71717A]">
                            {formatPropertyLocation(property)}
                          </p>
                          <p className="mt-1.5 text-sm font-bold text-[#1D352B]">
                            {formatNprPrice(property.price, property.currency)}
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-dashed border-[#E4E4E7] bg-white/70 p-5 text-center text-[13px] text-[#71717A]">
                      Trending properties will appear here.
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-4">
                  <CardFooterLink href="/properties" label="View all properties" />
                </div>
              </div>
            </article>

            {/* Card 4: Nepal Price Snapshot */}
            <article
              data-highlight-card
              className={cn(cardBase, "bg-gradient-to-b from-[#FFF1F2] via-white to-white")}
            >
              <div className="flex flex-1 flex-col p-5">
                <CardHeader
                  title="Nepal Price Snapshot"
                  subtitle="Popular locations at a glance"
                  iconClass="bg-gradient-to-br from-rose-100 to-pink-50 text-rose-600 ring-rose-200/70"
                  icon={
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M15.22 6.268a.75.75 0 01.968-.432l5.942 2.28a.75.75 0 01.431.97l-2.28 5.941a.75.75 0 11-1.4-.537l1.63-4.251-1.086.483a11.2 11.2 0 00-5.45 5.174.75.75 0 01-1.199.19L9 12.31l-6.22 6.22a.75.75 0 11-1.06-1.06l6.75-6.75a.75.75 0 011.06 0l3.606 3.605a12.694 12.694 0 015.68-4.973l1.086-.484-4.251-1.631a.75.75 0 01-.432-.97z"
                        clipRule="evenodd"
                      />
                    </svg>
                  }
                />

                <div className="mt-4 space-y-2">
                  {snapshotRows.map((row) => (
                    <Link
                      key={row.name}
                      href={
                        row.slug
                          ? `/properties?location_slug=${encodeURIComponent(row.slug)}`
                          : "/properties"
                      }
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-[#ECEAE4] bg-white px-3.5 py-2.5 transition-all duration-200 hover:border-rose-200 hover:bg-[#FFFBFB] hover:shadow-[0_12px_24px_-20px_rgba(24,24,27,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500 transition-colors group-hover:bg-rose-100">
                          <MapPinIcon className="h-4 w-4" />
                        </span>
                        <span className="truncate text-[13.5px] font-semibold text-[#18181B]">
                          {row.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-[9.5px] font-semibold tracking-[0.08em] text-[#A1A1AA] uppercase">
                          Asking Price
                        </span>
                        <span className="mt-0.5 block text-[13px] font-bold text-[#18181B]">
                          {row.price}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="mt-auto pt-4">
                  <CardFooterLink href="/properties" label="Explore by location" />
                </div>
              </div>
            </article>

            {/* Card 5: Explore Calculators */}
            <article
              data-highlight-card
              className={cn(cardBase, "bg-gradient-to-b from-[#FEFCE8] via-white to-white")}
            >
              <div className="flex flex-1 flex-col p-5">
                <CardHeader
                  title="Explore Calculators"
                  subtitle="Plan your next move"
                  iconClass="bg-gradient-to-br from-yellow-100 to-amber-50 text-[#B45309] ring-amber-200/70"
                  icon={
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="5" y="3" width="14" height="18" rx="2" />
                      <path d="M8 7h8" />
                      <path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h7" />
                    </svg>
                  }
                />

                <div className="mt-4 space-y-2.5">
                  {CALCULATORS.map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      className={cn(
                        propertyRowClass,
                        "gap-3.5 p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1",
                          item.tone
                        )}
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px] font-bold text-[#18181B] transition-colors group-hover:text-[#1D352B]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[#71717A]">{item.desc}</p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAFAF8] text-[#71717A] transition-all duration-200 group-hover:bg-[#1D352B] group-hover:text-white">
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="mt-auto pt-4">
                  <CardFooterLink href="/properties" label="Browse all properties" />
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardHeader({
  title,
  subtitle,
  icon,
  iconClass,
}: {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ring-1",
          iconClass
        )}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h4 className="text-[17px] leading-tight font-bold tracking-[-0.015em] text-[#18181B]">
          {title}
        </h4>
        {subtitle ? (
          <p className="mt-0.5 text-[12.5px] font-medium text-[#71717A]">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

function CardFooterLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-3 rounded-xl border border-[#ECEAE4] bg-white/85 px-4 py-2.5 text-[13.5px] font-semibold text-[#18181B] transition-all duration-200 hover:border-[#1D352B]/25 hover:bg-[#F3F8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
    >
      <span>{label}</span>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D352B] text-white transition-transform duration-200 group-hover:translate-x-0.5">
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

function PropertyThumb({
  property,
  className,
  badge,
}: {
  property: PropertyOut;
  className?: string;
  badge?: string;
}) {
  const img = getPrimaryPropertyImage(property);
  return (
    <div className={cn("relative shrink-0 overflow-hidden rounded-xl bg-[#F4F4F5]", className)}>
      {img ? (
        <SafeImage
          src={img}
          alt={property.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[#A1A1AA]">
          <BuildingIcon className="h-6 w-6" />
        </div>
      )}
      {badge ? (
        <span className="absolute top-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
          {badge}
        </span>
      ) : null}
    </div>
  );
}
