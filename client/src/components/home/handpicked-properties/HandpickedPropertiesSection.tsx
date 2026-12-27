"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PropertyGridSectionContent, PropertyOut } from "@/types/api";
import { ArrowRightIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/format";
import { HandpickedPropertyCard } from "./HandpickedPropertyCard";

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
    imageHeight: "h-[240px] sm:h-[310px] lg:h-[350px]",
  },
  {
    colSpan: "lg:col-span-5",
    imageHeight: "h-[220px] sm:h-[260px] lg:h-[285px]",
  },
  {
    colSpan: "lg:col-span-5",
    imageHeight: "h-[220px] sm:h-[260px] lg:h-[285px]",
  },
  {
    colSpan: "lg:col-span-7",
    imageHeight: "h-[240px] sm:h-[310px] lg:h-[350px]",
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
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-2.5 text-[30px] leading-[1.12] font-normal tracking-[-0.03em] text-[#18181B] sm:text-[36px] lg:text-[40px]">
              {title}
            </h2>
            <p className="mt-2.5 max-w-lg text-[13px] leading-relaxed text-[#52525B] sm:text-[14px]">
              {subtitle}
            </p>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-[#18181B] transition-colors hover:text-[#1D352B]"
          >
            <span>{viewAllLabel}</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-[12px] transition-colors",
                  isActive
                    ? "border-[#1D352B]/35 bg-[#D9E5DF] font-medium text-[#1D352B]"
                    : "border-[#E4E4E7] bg-white font-normal text-[#52525B] hover:border-[#D4D4D8] hover:text-[#18181B]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Editorial Grid */}
        {filteredItems.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-10 sm:mt-8 lg:grid-cols-12 lg:items-start">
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
          <div className="mt-8 rounded-[4px] border border-dashed border-[#D4D4D8] bg-white/70 px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#18181B]">
              No properties found in this category yet.
            </p>
            <p className="mt-1 text-xs text-[#71717A]">
              Try selecting another filter or explore all verified listings.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
