"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PropertyGridSectionContent, PropertyOut } from "@/types/api";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/format";
import { HandpickedPropertyCard } from "./HandpickedPropertyCard";
import { RealEstateOptionsShowcase } from "./RealEstateOptionsShowcase";

interface HandpickedPropertiesSectionProps {
  eyebrow?: string;
  title?: string;
  properties: PropertyOut[];
  config?: PropertyGridSectionContent;
  defaultViewAllHref?: string;
}

const FILTER_TABS = [
  { id: "all", label: "All", types: [] as string[] },
  { id: "apartments", label: "Apartments", types: ["Apartment", "Flat"] },
  { id: "houses", label: "Houses", types: ["House"] },
  { id: "villas", label: "Villas", types: ["Villa"] },
  { id: "land", label: "Land & Plots", types: ["Land"] },
] as const;

const EDITORIAL_GRID_SLOTS = [
  {
    colSpan: "lg:col-span-7",
    imageHeight: "h-[210px] sm:h-[310px] lg:h-[350px]",
  },
  {
    colSpan: "lg:col-span-5",
    imageHeight: "h-[210px] sm:h-[260px] lg:h-[285px]",
  },
  {
    colSpan: "lg:col-span-5",
    imageHeight: "h-[210px] sm:h-[260px] lg:h-[285px]",
  },
  {
    colSpan: "lg:col-span-7",
    imageHeight: "h-[210px] sm:h-[310px] lg:h-[350px]",
  },
] as const;

export function HandpickedPropertiesSection({
  eyebrow = "Handpicked Properties",
  title = "Exceptional properties worth exploring.",
  properties,
  config,
  defaultViewAllHref = "/properties",
}: HandpickedPropertiesSectionProps) {
  const [activeTab, setActiveTab] = useState<string>("all");

  const limit = config?.limit ?? 4;
  const subtitle =
    config?.subtitle ||
    "Discover selected homes, land and commercial spaces from verified property owners and trusted advisors.";
  const viewAllLabel = config?.view_all_label || "Explore All Properties";
  const viewAllHref = config?.view_all_link || defaultViewAllHref;

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: properties.length };
    for (const tab of FILTER_TABS) {
      if (tab.id === "all") continue;
      counts[tab.id] = properties.filter((p) =>
        tab.types.some(
          (t) => t.toLowerCase() === (p.property_type || "").toLowerCase()
        )
      ).length;
    }
    return counts;
  }, [properties]);

  const filteredItems = useMemo(() => {
    const tab = FILTER_TABS.find((t) => t.id === activeTab);
    if (!tab || tab.types.length === 0) {
      return properties.slice(0, limit);
    }
    return properties
      .filter((p) =>
        tab.types.some(
          (t) => t.toLowerCase() === (p.property_type || "").toLowerCase()
        )
      )
      .slice(0, limit);
  }, [activeTab, limit, properties]);

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-4 sm:py-6 lg:py-8">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <RealEstateOptionsShowcase properties={properties} />

        {/* Editorial Header */}
        {/* <div className="flex flex-col gap-5 border-b border-[#E7E6E2] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1D352B]" aria-hidden="true" />
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
                {eyebrow}
              </p>
            </div>
            <h2 className="font-display mt-2.5 text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[36px] sm:leading-[1.12] lg:text-[42px]">
              {title}
            </h2>
            <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-[#52525B] sm:text-[14px]">
              {subtitle}
            </p>
          </div>

          <Link
            href={viewAllHref}
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#E4E4E7] bg-white px-4.5 py-2 text-[12px] font-medium text-[#18181B] shadow-2xs transition-all duration-200 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white lg:self-end"
          >
            <span>{viewAllLabel}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div> */}

        {/* Filter Bar + Live Count */}
        {/* <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-1.5 text-[12px] transition-all duration-200",
                    isActive
                      ? "border-[#1D352B] bg-[#1D352B] font-medium text-white shadow-xs"
                      : "border-[#E4E4E7] bg-white font-normal text-[#52525B] hover:border-[#1D352B]/40 hover:text-[#18181B]"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-[11px] text-[#71717A]">
            Showing {filteredItems.length} of {tabCounts[activeTab] ?? 0} curated
          </p>
        </div> */}

        {/* Editorial Grid (Horizontal scroll on mobile only) */}
        {/* {filteredItems.length > 0 ? (
          <div className="no-scrollbar -mx-4 mt-7 flex flex-nowrap snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-1 sm:gap-x-7 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-12 lg:items-start">
            {filteredItems.map((property, index) => {
              const slot =
                EDITORIAL_GRID_SLOTS[index % EDITORIAL_GRID_SLOTS.length];
              return (
                <HandpickedPropertyCard
                  key={property.id}
                  property={property}
                  colSpanClass={slot.colSpan}
                  imageHeightClass={slot.imageHeight}
                />
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-[6px] border border-dashed border-[#D4D4D8] bg-white/70 px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#18181B]">
              No properties found in this category yet.
            </p>
            <p className="mt-1 text-xs text-[#71717A]">
              Try selecting another filter or explore all verified listings.
            </p>
          </div>
        )} */}
      </div>
    </section>
  );
}
