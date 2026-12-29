"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PropertyOut } from "@/types/api";
import { cn, getPrimaryPropertyImage } from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  ArrowRightIcon,
  BuildingIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";

interface RealEstateOptionsShowcaseProps {
  properties: PropertyOut[];
}

interface AccordionOption {
  id: "projects" | "sale" | "rent";
  title: string;
  description: string;
  viewAllHref: string;
  cards: {
    stat: string;
    label: string;
    sublabel: string;
    href: string;
    propertyType: string;
  }[];
}

const OPTIONS: AccordionOption[] = [
  {
    id: "projects",
    title: "New Projects",
    description:
      "New beginnings start with modernistic homes, and these curated properties across Nepal are your ideal first step. They offer great value, thoughtful layouts, and verified ownership.",
    viewAllHref: "/properties",
    cards: [
      {
        stat: "Ready to Move",
        label: "Verified Homes",
        sublabel: "Properties in Nepal",
        href: "/properties?property_type=House",
        propertyType: "House",
      },
      {
        stat: "New Launch",
        label: "Modern Apartments",
        sublabel: "Projects in Kathmandu & Lalitpur",
        href: "/properties?property_type=Apartment",
        propertyType: "Apartment",
      },
      {
        stat: "Prime Plots",
        label: "Investment Land",
        sublabel: "Land & Plots across Nepal",
        href: "/properties?property_type=Land",
        propertyType: "Land",
      },
      {
        stat: "Luxury Living",
        label: "Signature Villas",
        sublabel: "Curated residences",
        href: "/properties?property_type=Villa",
        propertyType: "Villa",
      },
    ],
  },
  {
    id: "sale",
    title: "Properties for Sale",
    description:
      "Explore verified houses, residential plots, apartments, and commercial buildings available for outright purchase across major cities and emerging neighborhoods in Nepal.",
    viewAllHref: "/properties?listing_type=For+Sale",
    cards: [
      {
        stat: "For Sale",
        label: "Family Houses",
        sublabel: "Kathmandu Valley & beyond",
        href: "/properties?listing_type=For+Sale&property_type=House",
        propertyType: "House",
      },
      {
        stat: "For Sale",
        label: "Residential Land",
        sublabel: "Verified plots with road access",
        href: "/properties?listing_type=For+Sale&property_type=Land",
        propertyType: "Land",
      },
      {
        stat: "For Sale",
        label: "City Apartments",
        sublabel: "Gated & modern living",
        href: "/properties?listing_type=For+Sale&property_type=Apartment",
        propertyType: "Apartment",
      },
      {
        stat: "For Sale",
        label: "Commercial Spaces",
        sublabel: "Offices & retail hubs",
        href: "/properties?listing_type=For+Sale&property_type=Commercial",
        propertyType: "Commercial",
      },
    ],
  },
  {
    id: "rent",
    title: "Properties for Rent",
    description:
      "Find move-in ready flats, furnished apartments, independent houses, and office spaces for rent with transparent monthly pricing and flexible terms.",
    viewAllHref: "/properties?listing_type=For+Rent",
    cards: [
      {
        stat: "For Rent",
        label: "Furnished Flats",
        sublabel: "Ready for immediate move-in",
        href: "/properties?listing_type=For+Rent&property_type=Flat",
        propertyType: "Flat",
      },
      {
        stat: "For Rent",
        label: "Modern Apartments",
        sublabel: "2BHK & 3BHK residences",
        href: "/properties?listing_type=For+Rent&property_type=Apartment",
        propertyType: "Apartment",
      },
      {
        stat: "For Rent",
        label: "Independent Homes",
        sublabel: "Private family bungalows",
        href: "/properties?listing_type=For+Rent&property_type=House",
        propertyType: "House",
      },
      {
        stat: "For Rent",
        label: "Office & Retail",
        sublabel: "Prime business locations",
        href: "/properties?listing_type=For+Rent&property_type=Commercial",
        propertyType: "Commercial",
      },
    ],
  },
];

export function RealEstateOptionsShowcase({
  properties,
}: RealEstateOptionsShowcaseProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<AccordionOption["id"]>("projects");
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

  useEffect(() => {
    scrollRef.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [activeId]);

  const scrollCards = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-option-card]");
    const step = firstCard ? firstCard.offsetWidth + 16 : 316;
    el.scrollBy({ left: direction === "left" ? -step : step, behavior: "smooth" });
  };

  const activeOption =
    OPTIONS.find((opt) => opt.id === activeId) ?? OPTIONS[0];

  const tabPool = properties.filter((p) => {
    if (activeId === "sale") {
      return p.listing_type.toLowerCase().includes("sale");
    }
    if (activeId === "rent") {
      return p.listing_type.toLowerCase().includes("rent");
    }
    return true;
  });
  const effectivePool = tabPool.length > 0 ? tabPool : properties;
  const tabOffset = activeId === "projects" ? 0 : activeId === "sale" ? 1 : 2;

  const showcaseCards = activeOption.cards.map((card, index) => {
    const typeMatch = effectivePool.find(
      (p) =>
        (p.property_type || "").toLowerCase() ===
          card.propertyType.toLowerCase() &&
        Boolean(getPrimaryPropertyImage(p))
    );
    const fallbackProperty =
      effectivePool.length > 0
        ? effectivePool[(index + tabOffset) % effectivePool.length]
        : null;
    const matchedProperty = typeMatch ?? fallbackProperty;
    return {
      ...card,
      img: matchedProperty ? getPrimaryPropertyImage(matchedProperty) : null,
    };
  });

  return (
    <div className="rounded-[24px] border border-[#E7E6E2] bg-white p-4 shadow-[0_28px_70px_-42px_rgba(24,24,27,0.35)] sm:rounded-[30px] sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-7 sm:gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#1D352B]"
              aria-hidden="true"
            />
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Browse by category
            </p>
          </div>
          <h3 className="font-display mt-2 text-[24px] leading-[1.15] font-bold tracking-[-0.03em] text-[#18181B] sm:text-[30px] lg:text-[36px]">
            Discover More Real Estate Options in Nepal
          </h3>
        </div>

        <Link
          href="/properties"
          className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-4.5 py-2.5 text-[13px] font-medium text-[#18181B] shadow-2xs transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
        >
          <span>Browse all properties</span>
          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
        {/* Left Accordion Panel */}
        <div className="flex flex-col gap-2.5 rounded-[20px] border border-[#ECEAE4] bg-[#F8F7F3] p-3 lg:col-span-4">
          {OPTIONS.map((option, index) => {
            const isOpen = option.id === activeId;
            return (
              <div
                key={option.id}
                className={cn(
                  "rounded-[14px] border transition-all duration-300",
                  isOpen
                    ? "border-[#E7E6E2] bg-white shadow-[0_16px_32px_-24px_rgba(24,24,27,0.32)]"
                    : "border-transparent hover:bg-white/70"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(option.id)}
                  aria-expanded={isOpen}
                  aria-controls={`option-panel-${option.id}`}
                  className="flex w-full items-center justify-between gap-3 rounded-[14px] px-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tabular-nums transition-colors",
                        isOpen ? "text-[#047857]" : "text-[#A1A1AA]"
                      )}
                    >
                      0{index + 1}
                    </span>
                    <span
                      className={cn(
                        "truncate text-[15.5px] font-semibold transition-colors sm:text-[16px]",
                        isOpen ? "text-[#18181B]" : "text-[#3F3F46]"
                      )}
                    >
                      {option.title}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-300",
                      isOpen
                        ? "bg-[#1D352B] text-white"
                        : "bg-[#EFEDE7] text-[#52525B]"
                    )}
                  >
                    <svg
                      className={cn(
                        "h-4 w-4 transition-transform duration-300",
                        isOpen && "rotate-180"
                      )}
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 7.5l5 5 5-5"
                      />
                    </svg>
                  </span>
                </button>

                {isOpen ? (
                  <div id={`option-panel-${option.id}`} className="px-4 pb-4">
                    <p className="text-[13.5px] leading-relaxed text-[#52525B]">
                      {option.description}
                    </p>
                    <Link
                      href={option.viewAllHref}
                      className="group/cta mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#1D352B] px-4.5 py-2 text-[12.5px] font-semibold text-white transition-colors duration-200 hover:bg-[#152820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                    >
                      <span>View All</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                    </Link>
                  </div>
                ) : null}
              </div>
            );
          })}

          <div className="mt-auto flex items-center gap-2 px-2 pt-2 text-xs font-medium text-[#71717A]">
            <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#047857]" />
            <span>Verified listings across Nepal</span>
          </div>
        </div>

        {/* Right Showcase Cards — horizontal scroll */}
        <div className="relative min-w-0 lg:col-span-8">
          <div
            ref={scrollRef}
            onScroll={updateScrollState}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth px-4 pb-2 sm:mx-0 sm:gap-4 sm:px-0"
          >
            {showcaseCards.map((card) => (
              <Link
                key={`${activeOption.id}-${card.label}`}
                data-option-card
                href={card.href}
                className="group relative h-[330px] w-[260px] shrink-0 snap-start overflow-hidden rounded-[18px] bg-[#1D352B] ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-[0_26px_50px_-26px_rgba(24,24,27,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/50 sm:h-[380px] sm:w-[300px] lg:h-[400px] xl:w-[318px]"
              >
                {card.img ? (
                  <SafeImage
                    src={card.img}
                    alt={card.label}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1D352B] to-[#0F241C] text-white/30">
                    <BuildingIcon className="h-14 w-14" />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1712]/90 via-[#0B1712]/35 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium tracking-[0.12em] text-white/80 uppercase">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-emerald-300"
                        aria-hidden="true"
                      />
                      {card.stat}
                    </p>
                    <h4 className="font-display mt-1.5 text-[21px] leading-tight font-semibold tracking-[-0.02em] text-white sm:text-[23px]">
                      {card.label}
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-snug text-white/80">
                      {card.sublabel}
                    </p>
                  </div>
                  <span className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md transition-all duration-300 group-hover:bg-white group-hover:text-[#1D352B]">
                    <ArrowRightIcon className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Scroll Controls */}
          <button
            type="button"
            onClick={() => scrollCards("left")}
            disabled={!canScroll.left}
            aria-label="Scroll categories left"
            className={cn(
              "absolute top-1/2 left-2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E7E6E2] bg-white/95 text-[#18181B] shadow-[0_12px_26px_-14px_rgba(24,24,27,0.45)] backdrop-blur-sm transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 sm:flex",
              !canScroll.left && "pointer-events-none opacity-0"
            )}
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollCards("right")}
            disabled={!canScroll.right}
            aria-label="Scroll categories right"
            className={cn(
              "absolute top-1/2 right-2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E7E6E2] bg-white/95 text-[#18181B] shadow-[0_12px_26px_-14px_rgba(24,24,27,0.45)] backdrop-blur-sm transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 sm:flex",
              !canScroll.right && "pointer-events-none opacity-0"
            )}
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
