"use client";

import Link from "next/link";
import { useState } from "react";
import type { PropertyOut } from "@/types/api";
import { getPrimaryPropertyImage } from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import { BuildingIcon } from "@/components/icons/Icons";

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
  const [activeId, setActiveId] = useState<AccordionOption["id"]>("projects");

  const activeOption =
    OPTIONS.find((opt) => opt.id === activeId) ?? OPTIONS[0];

  return (
    <div className="rounded-[12px] border border-[#E7E6E2] bg-white p-4 shadow-[0_6px_24px_-10px_rgba(24,24,27,0.08)] sm:p-6">
      <h3 className="font-display mb-5 text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] sm:text-[24px]">
        Discover More Real Estate Options in Nepal
      </h3>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left Accordion Panel */}
        <div className="flex flex-col justify-between gap-2.5 rounded-[10px] border border-[#E7E6E2] bg-[#FAF9F6] p-3 lg:col-span-4">
          {OPTIONS.map((option) => {
            const isOpen = option.id === activeId;
            return (
              <div
                key={option.id}
                className={`rounded-[8px] border transition-colors ${
                  isOpen
                    ? "border-[#E4E4E7] bg-white shadow-2xs"
                    : "border-[#E7E6E2] bg-white/70 hover:bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(option.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <span className="text-[14px] font-semibold text-[#18181B]">
                    {option.title}
                  </span>
                  <svg
                    className={`h-4 w-4 text-[#52525B] transition-transform duration-200 ${
                      isOpen ? "rotate-0" : "rotate-90"
                    }`}
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7.5 5l5 5-5 5"
                    />
                  </svg>
                </button>

                {isOpen ? (
                  <div className="px-4 pb-4">
                    <p className="text-[12.5px] leading-relaxed text-[#52525B]">
                      {option.description}
                    </p>
                    <Link
                      href={option.viewAllHref}
                      className="mt-3.5 inline-flex items-center justify-center rounded-[6px] border border-[#18181B]/30 bg-white px-4 py-1.5 text-[12px] font-semibold text-[#18181B] transition-colors hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                    >
                      View All
                    </Link>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Right Showcase Cards */}
        <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 lg:col-span-8">
          {(() => {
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
            const tabOffset =
              activeId === "projects" ? 0 : activeId === "sale" ? 1 : 2;

            return activeOption.cards.map((card, index) => {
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
              const img = matchedProperty
                ? getPrimaryPropertyImage(matchedProperty)
                : null;

              return (
                <Link
                  key={`${activeOption.id}-${card.label}`}
                  href={card.href}
                  className="group relative h-[280px] w-[220px] shrink-0 snap-start overflow-hidden rounded-[10px] bg-[#1D352B] sm:h-[310px] sm:w-[240px]"
                >
                  {img ? (
                    <SafeImage
                      src={img}
                      alt={card.label}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1D352B] to-[#0F241C] text-white/30">
                      <BuildingIcon className="h-12 w-12" />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-mono text-[11px] font-medium text-white/85">
                      {card.stat}
                    </p>
                    <h4 className="mt-0.5 text-[16px] leading-snug font-semibold text-white">
                      {card.label}
                    </h4>
                    <p className="mt-0.5 text-[12px] text-white/80">
                      {card.sublabel}
                    </p>
                  </div>
                </Link>
              );
            });
          })()}
        </div>
      </div>
    </div>
  );
}
