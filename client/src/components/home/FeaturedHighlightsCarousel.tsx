"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { LocationOut, PropertyOut } from "@/types/api";
import {
  formatNprPrice,
  formatPropertyLocation,
  getPrimaryPropertyImage,
} from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import { BuildingIcon } from "@/components/icons/Icons";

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

export function FeaturedHighlightsCarousel({
  properties = [],
  locations = [],
}: FeaturedHighlightsCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activityFilter, setActivityFilter] = useState<"all" | "rent" | "buy">("all");
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const scrollByCard = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = direction === "left" ? -340 : 340;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  const toggleLike = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredRecommendations = properties.filter((p) => {
    if (activityFilter === "rent") {
      return p.listing_type.toLowerCase().includes("rent");
    }
    if (activityFilter === "buy") {
      return p.listing_type.toLowerCase().includes("sale");
    }
    return true;
  });

  const recommendationList = (
    filteredRecommendations.length > 0 ? filteredRecommendations : properties
  ).slice(0, 3);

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
    <div className="rounded-[12px] border border-[#E7E6E2] bg-white p-4 shadow-[0_6px_24px_-10px_rgba(24,24,27,0.08)] sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
        <h3 className="font-display text-[22px] leading-[1.15] font-bold tracking-[-0.03em] text-[#18181B] sm:text-[28px] lg:text-[32px]">
          Find the right space{" "}
          <span className="bg-gradient-to-r from-[#1D352B] to-[#047857] bg-clip-text text-transparent">
            for your next chapter.
          </span>
        </h3>

        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => scrollByCard("left")}
            aria-label="Scroll highlights left"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-2xs"
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard("right")}
            aria-label="Scroll highlights right"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-2xs"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1"
        >
          {/* Card 1: Property Recommendations */}
          <div className="flex w-[290px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-gradient-to-b from-[#FFFDF2] via-white to-white sm:w-[310px]">
            <div className="p-4">
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FEF3C7] text-[#B45309]">
                  <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                    <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
                  </svg>
                </span>
                <div>
                  <h4 className="text-[14px] leading-snug font-semibold text-[#18181B]">
                    Property Recommendations
                  </h4>
                  <p className="text-[12px] font-medium text-[#52525B]">Across Nepal</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] leading-tight text-[#71717A]">
                  Based on activity
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActivityFilter((prev) => (prev === "rent" ? "all" : "rent"))
                  }
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${activityFilter === "rent"
                      ? "border-[#1D352B] bg-[#1D352B] text-white"
                      : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#1D352B]"
                    }`}
                >
                  Rent a home
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivityFilter((prev) => (prev === "buy" ? "all" : "buy"))
                  }
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${activityFilter === "buy"
                      ? "border-[#1D352B] bg-[#1D352B] text-white"
                      : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#1D352B]"
                    }`}
                >
                  Buy a home
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {recommendationList.length > 0 ? (
                  recommendationList.map((property) => {
                    const img = getPrimaryPropertyImage(property);
                    const isLiked = !!likedIds[property.id];
                    return (
                      <Link
                        key={property.id}
                        href={`/properties/${property.slug}`}
                        className="flex items-center gap-2.5 rounded-[8px] border border-[#E7E6E2] bg-white p-2 transition-shadow hover:shadow-xs"
                      >
                        <div className="h-12 w-14 shrink-0 overflow-hidden rounded-[6px] bg-[#F4F4F5]">
                          {img ? (
                            <SafeImage
                              src={img}
                              alt={property.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#A1A1AA]">
                              <BuildingIcon className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] font-semibold text-[#18181B]">
                            {property.title}
                          </p>
                          <p className="truncate text-[11px] text-[#71717A]">
                            {formatPropertyLocation(property)}
                          </p>
                          <p className="mt-0.5 text-[12px] font-semibold text-[#1D352B]">
                            {formatNprPrice(property.price, property.currency)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => toggleLike(e, property.id)}
                          aria-label="Save property"
                          className="shrink-0 self-start p-0.5 text-[#D4D4D8] transition-colors hover:text-rose-500"
                        >
                          <svg
                            className={`h-4 w-4 ${isLiked ? "fill-rose-500 text-rose-500" : "fill-current"}`}
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                        </button>
                      </Link>
                    );
                  })
                ) : (
                  <p className="rounded-[8px] border border-dashed border-[#E4E4E7] p-4 text-center text-xs text-[#71717A]">
                    Browse verified listings across Nepal.
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/properties"
              className="flex items-center justify-between border-t border-[#F0EFEA] bg-[#F7F6F2]/80 px-4 py-3 text-[12.5px] font-semibold text-[#18181B] transition-colors hover:bg-[#EFECE4]"
            >
              <span>Show Recommendations</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Card 2: Compare Properties */}
          <div className="flex w-[290px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-gradient-to-b from-[#FFF5F2] via-white to-white sm:w-[310px]">
            <div className="p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FEE2E2] font-mono text-[11px] font-bold text-[#B91C1C]">
                  A|B
                </span>
                <h4 className="text-[14px] font-semibold text-[#18181B]">
                  Compare Properties
                </h4>
              </div>

              {/* Stylized Comparison Graphic */}
              <div className="relative my-6 flex items-center justify-center gap-3 py-2">
                <div className="h-20 w-24 -rotate-3 rounded-[8px] border border-[#E7E6E2] bg-white p-2.5 shadow-xs">
                  <div className="h-2 w-12 rounded-full bg-[#F4F4F5]" />
                  <div className="mt-2 h-2 w-16 rounded-full bg-[#F4F4F5]" />
                  <div className="mt-4 h-2 w-10 rounded-full bg-emerald-200" />
                </div>
                <div className="z-10 -mx-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[11px] font-bold text-[#18181B] shadow-sm">
                  VS
                </div>
                <div className="h-20 w-24 rotate-3 rounded-[8px] border border-[#E7E6E2] bg-white p-2.5 shadow-xs">
                  <div className="h-2 w-12 rounded-full bg-[#F4F4F5]" />
                  <div className="mt-2 h-2 w-16 rounded-full bg-[#F4F4F5]" />
                  <div className="mt-4 h-2 w-10 rounded-full bg-amber-200" />
                </div>
              </div>

              <div className="text-center">
                <h5 className="text-[14px] font-semibold text-[#18181B]">
                  Compare side by side
                </h5>
                <p className="mt-1 text-[12px] leading-relaxed text-[#71717A]">
                  Evaluate properties to compare prices, amenities &amp; location
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                  {["Price", "Amenities", "Location"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[4px] border border-[#FDE68A] bg-[#FEFCE8] px-2 py-0.5 text-[11px] font-medium text-[#854D0E]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/properties"
              className="flex items-center justify-between border-t border-[#F0EFEA] bg-[#F7F6F2]/80 px-4 py-3 text-[12.5px] font-semibold text-[#18181B] transition-colors hover:bg-[#EFECE4]"
            >
              <span>Compare Properties</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Card 3: Trending Right Now */}
          <div className="flex w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-gradient-to-b from-[#F0FDF4] via-white to-white p-4 sm:w-[310px]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#DCFCE7] text-[#15803D]">
                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 011.925-3.545 3.75 3.75 0 013.255 3.717z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <h4 className="text-[14px] font-semibold text-[#18181B]">
                Trending Right Now
              </h4>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {trendingList.length > 0 ? (
                trendingList.map((property) => {
                  const img = getPrimaryPropertyImage(property);
                  return (
                    <Link
                      key={property.id}
                      href={`/properties/${property.slug}`}
                      className="flex items-center gap-3 rounded-[8px] border border-[#E7E6E2] bg-white p-2.5 transition-shadow hover:shadow-xs"
                    >
                      <div className="h-12 w-14 shrink-0 overflow-hidden rounded-[6px] bg-[#F4F4F5]">
                        {img ? (
                          <SafeImage
                            src={img}
                            alt={property.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#A1A1AA]">
                            <BuildingIcon className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-semibold text-[#18181B]">
                          {property.title}
                        </p>
                        <p className="truncate text-[11px] text-[#71717A]">
                          {formatPropertyLocation(property)}
                        </p>
                        <p className="mt-0.5 text-[12px] font-semibold text-[#1D352B]">
                          {formatNprPrice(property.price, property.currency)}
                        </p>
                      </div>
                    </Link>
                  );
                })
              ) : (
                <p className="rounded-[8px] border border-dashed border-[#E4E4E7] p-4 text-center text-xs text-[#71717A]">
                  Trending properties will appear here.
                </p>
              )}
            </div>
          </div>

          {/* Card 4: Nepal Price Snapshot */}
          <div className="flex w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-gradient-to-b from-[#FFF1F2] via-white to-white p-4 sm:w-[310px]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FFE4E6] text-[#BE123C]">
                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M15.22 6.268a.75.75 0 01.968-.432l5.942 2.28a.75.75 0 01.431.97l-2.28 5.941a.75.75 0 11-1.4-.537l1.63-4.251-1.086.483a11.2 11.2 0 00-5.45 5.174.75.75 0 01-1.199.19L9 12.31l-6.22 6.22a.75.75 0 11-1.06-1.06l6.75-6.75a.75.75 0 011.06 0l3.606 3.605a12.694 12.694 0 015.68-4.973l1.086-.484-4.251-1.631a.75.75 0 01-.432-.97z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <h4 className="text-[14px] font-semibold text-[#18181B]">
                Nepal Price Snapshot
              </h4>
            </div>

            <div className="mt-3.5 space-y-2">
              {snapshotRows.map((row) => (
                <Link
                  key={row.name}
                  href={
                    row.slug
                      ? `/properties?location_slug=${encodeURIComponent(row.slug)}`
                      : "/properties"
                  }
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-[#E7E6E2] bg-white px-3 py-2.5 transition-colors hover:border-[#1D352B]/40"
                >
                  <span className="truncate text-[12.5px] font-semibold text-[#18181B]">
                    {row.name}
                  </span>
                  <div className="shrink-0 text-right">
                    <p className="text-[10.5px] text-[#71717A]">Asking Price</p>
                    <p className="text-[12px] font-semibold text-[#18181B]">
                      {row.price}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Card 5: Explore Calculators */}
          <div className="flex w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-gradient-to-b from-[#FEFCE8] via-white to-white p-4 sm:w-[310px]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#FEF3C7] text-[#B45309]">
                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <h4 className="text-[14px] font-semibold text-[#18181B]">
                Explore Calculators
              </h4>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {[
                {
                  title: "Check Affordability",
                  desc: "Know your buying budget",
                  href: "/properties?listing_type=For+Sale",
                },
                {
                  title: "Buy vs Rent",
                  desc: "Compare owning vs renting",
                  href: "/properties",
                },
                {
                  title: "Cost of Living",
                  desc: "Monthly expense estimate",
                  href: "/about",
                },
              ].map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 rounded-[8px] border border-[#E7E6E2] bg-white p-3 transition-colors hover:border-[#1D352B]/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#FEF9C3] text-[#854D0E]">
                      <svg
                        className="h-4.5 w-4.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      >
                        <rect x="4" y="3" width="16" height="18" rx="2" />
                        <line x1="8" y1="7" x2="16" y2="7" />
                        <line x1="8" y1="12" x2="10" y2="12" />
                        <line x1="14" y1="12" x2="16" y2="12" />
                        <line x1="8" y1="16" x2="10" y2="16" />
                        <line x1="14" y1="16" x2="16" y2="16" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#18181B]">
                        {item.title}
                      </p>
                      <p className="text-[11.5px] text-[#71717A]">{item.desc}</p>
                    </div>
                  </div>
                  <span className="text-sm text-[#71717A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#18181B]">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      {direction === "left" ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 5l-5 5 5 5" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 5l5 5-5 5" />
      )}
    </svg>
  );
}
