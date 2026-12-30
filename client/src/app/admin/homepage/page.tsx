"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  createAdminHomepageSection,
  deleteAdminHomepageSection,
  fetchAdminAgents,
  fetchAdminBanners,
  fetchAdminCategories,
  fetchAdminHomepageSections,
  fetchAdminLocations,
  fetchAdminProperties,
  reorderAdminHomepageSections,
  updateAdminHomepageSection,
  updateAdminPropertyFeatured,
} from "@/lib/api/admin";
import {
  formatNprPrice,
  formatPropertyArea,
  formatPropertyLocation,
  getPrimaryPropertyImage,
} from "@/lib/format";
import type {
  AgentOut,
  BannerOut,
  CategoryOut,
  HomepageSectionOut,
  LocationOut,
  PriceSnapshotItem,
  PropertyOut,
  TestimonialItem,
} from "@/types/api";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { PropertyEditorModal } from "@/components/admin/PropertyEditorModal";
import { SafeImage } from "@/components/ui/SafeImage";
import { StarIcon } from "@/components/icons/Icons";

const SECTION_TYPES = [
  "hero_banner",
  "featured_categories",
  "search_properties",
  "featured_properties",
  "latest_properties",
  "popular_locations",
  "featured_agents",
  "promotional_section",
  "testimonials",
] as const;

type BackendSectionType = (typeof SECTION_TYPES)[number];

function defaultContentForType(type: BackendSectionType): Record<string, unknown> {
  switch (type) {
    case "hero_banner":
      return { show_overlay: true, autoplay_seconds: 6, max_slides: 5 };
    case "featured_categories":
      return {
        subtitle:
          "From modern apartments to investment-ready land, explore properties that match your lifestyle.",
        price_snapshot: [
          { name: "Bagmati Province", price: "NPR 14,500 /Sq.Ft.", slug: "bagmati-province" },
          { name: "Kathmandu", price: "NPR 12,800 /Sq.Ft.", slug: "kathmandu" },
          { name: "Gandaki Province", price: "NPR 11,400 /Sq.Ft.", slug: "gandaki-province" },
          { name: "Pokhara", price: "NPR 9,800 /Sq.Ft.", slug: "pokhara" },
          { name: "Lalitpur", price: "NPR 10,500 /Sq.Ft.", slug: "lalitpur" },
        ],
        recommended_property_ids: [],
        trending_property_ids: [],
      };
    case "search_properties":
      return {
        heading: "Find Your Ideal Home, Flat, or Land",
        subheading: "Search verified properties across Nepal",
        placeholder: "Search by location, title, or keyword...",
        show_property_type: true,
        show_listing_type: true,
        show_location: true,
        show_price_range: true,
      };
    case "featured_properties":
    case "latest_properties":
      return {
        subtitle: "Explore verified listings across Nepal",
        limit: 8,
        view_all_label: "View All Properties",
        view_all_link: "/properties",
      };
    case "popular_locations":
      return { subtitle: "Popular destinations across Nepal", limit: 8 };
    case "featured_agents":
      return { subtitle: "Connect with trusted local advisors", limit: 6 };
    case "promotional_section":
      return {
        heading: "Explore Verified Commercial & Land Plots",
        description: "Discover commercial and residential investment opportunities.",
        image_url: "",
        cta_text: "Browse Commercial",
        cta_link: "/properties?property_type=Commercial",
      };
    case "testimonials":
      return {
        subtitle: "Real stories from families and property investors across Nepal.",
        items: [
          {
            name: "Ramesh Basnet",
            role: "Property Investor, Kathmandu",
            quote: "Smooth, transparent experience from inquiry to closing.",
            avatar: null,
            rating: 5,
          },
        ],
      };
  }
}

function getStringArrayFromContent(
  content: Record<string, unknown> | undefined,
  key: string
): string[] {
  const raw = content?.[key];
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item ?? "").trim()).filter(Boolean);
}

function getPriceSnapshotFromContent(
  content: Record<string, unknown> | undefined
): PriceSnapshotItem[] {
  const raw = content?.price_snapshot;
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const rec = (item || {}) as Record<string, unknown>;
    return {
      name: String(rec.name ?? ""),
      price: String(rec.price ?? ""),
      slug: rec.slug ? String(rec.slug) : "",
    };
  });
}

function getTestimonialsFromContent(
  content: Record<string, unknown> | undefined
): TestimonialItem[] {
  const raw = content?.items;
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const rec = (item || {}) as Record<string, unknown>;
    return {
      name: String(rec.name ?? ""),
      role: rec.role ? String(rec.role) : "",
      quote: String(rec.quote ?? ""),
      avatar: rec.avatar ? String(rec.avatar) : null,
      rating: Math.min(5, Math.max(1, Number(rec.rating) || 5)),
    };
  });
}

function PropertyPreviewCards({
  properties,
  emptyLabel,
  onEditProperty,
  onToggleFeatured,
}: {
  properties: PropertyOut[];
  emptyLabel: string;
  onEditProperty: (prop: PropertyOut) => void;
  onToggleFeatured?: (prop: PropertyOut) => void;
}) {
  if (properties.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-3 text-center text-xs text-slate-500">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {properties.map((prop) => {
        const thumb = getPrimaryPropertyImage(prop);
        const area = formatPropertyArea(prop);
        const locationText = formatPropertyLocation(prop);
        return (
          <div
            key={prop.id}
            className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
          >
            <div className="relative aspect-[16/9] w-full bg-slate-100">
              <SafeImage src={thumb} alt={prop.title} className="h-full w-full" />
              <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                <span className="rounded-full bg-slate-900/85 px-2 py-0.5 text-[10px] font-bold text-white">
                  {prop.listing_type}
                </span>
                {prop.is_featured ? (
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-900">
                    Featured
                  </span>
                ) : null}
                {prop.is_verified ? (
                  <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    Verified
                  </span>
                ) : null}
              </div>
              <span className="absolute bottom-2 left-2 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                {prop.property_type}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-extrabold text-emerald-800 tabular-nums">
                    {formatNprPrice(prop.price, prop.currency, prop.listing_type)}
                  </p>
                  {prop.category?.name ? (
                    <span className="truncate text-[11px] text-slate-500">
                      {prop.category.name}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 line-clamp-1 text-xs font-bold text-slate-900">
                  {prop.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                  {locationText}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] text-slate-600">
                  {prop.bedrooms ? <span>{prop.bedrooms} Beds</span> : null}
                  {prop.bathrooms ? <span>{prop.bathrooms} Baths</span> : null}
                  {area ? <span>{area}</span> : null}
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                <span className="truncate text-[11px] text-slate-500">
                  {prop.agent?.name ? `By ${prop.agent.name}` : prop.status}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  {onToggleFeatured ? (
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(prop)}
                      className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
                    >
                      Unfeature
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onEditProperty(prop)}
                    className="rounded bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SectionDetailsPreview({
  section,
  banners,
  featuredProperties,
  latestProperties,
  popularLocations,
  featuredAgents,
  onEditSection,
  onAddTrustedBy,
  onDeleteTestimonialItem,
  onEditProperty,
  onAddProperty,
  onToggleFeaturedProperty,
}: {
  section: HomepageSectionOut;
  banners: BannerOut[];
  featuredProperties: PropertyOut[];
  latestProperties: PropertyOut[];
  popularLocations: LocationOut[];
  featuredAgents: AgentOut[];
  onEditSection: (sec: HomepageSectionOut, focusItemIdx?: number) => void;
  onAddTrustedBy: (sec: HomepageSectionOut) => void;
  onDeleteTestimonialItem: (sec: HomepageSectionOut, idx: number) => void;
  onEditProperty: (prop: PropertyOut) => void;
  onAddProperty: () => void;
  onToggleFeaturedProperty: (prop: PropertyOut) => void;
}) {
  const content = section.content_json || {};

  switch (section.section_type) {
    case "hero_banner": {
      const maxSlides = Number(content.max_slides ?? 5);
      const visibleBanners = banners.filter((b) => b.is_active).slice(0, maxSlides);
      return (
        <div className="mt-3 space-y-2.5 rounded-xl bg-slate-50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Autoplay: <strong>{Number(content.autoplay_seconds ?? 6)}s</strong>
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Max Slides: <strong>{maxSlides}</strong>
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                Overlay: <strong>{content.show_overlay !== false ? "On" : "Off"}</strong>
              </span>
            </div>
            <Link
              href="/admin/banners"
              className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              Manage Banners ({banners.length}) →
            </Link>
          </div>
          {visibleBanners.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {visibleBanners.map((banner) => (
                <div
                  key={banner.id}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2"
                >
                  <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <SafeImage
                      src={banner.desktop_image}
                      alt={banner.title}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{banner.title}</p>
                    {banner.subtitle ? (
                      <p className="truncate text-[11px] text-slate-500">{banner.subtitle}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-2.5 text-center text-xs text-slate-500">
              No active hero banners yet.
            </p>
          )}
        </div>
      );
    }

    case "search_properties":
      return (
        <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          {content.heading ? (
            <p className="font-semibold text-slate-800">{String(content.heading)}</p>
          ) : null}
          {content.subheading ? <p>{String(content.subheading)}</p> : null}
          {content.placeholder ? (
            <p className="text-slate-500">
              Placeholder: &ldquo;{String(content.placeholder)}&rdquo;
            </p>
          ) : null}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {content.show_property_type !== false ? (
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                Property Type
              </span>
            ) : null}
            {content.show_listing_type !== false ? (
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                Listing Type
              </span>
            ) : null}
            {content.show_location !== false ? (
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                Location
              </span>
            ) : null}
            {content.show_price_range !== false ? (
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                Price Range
              </span>
            ) : null}
          </div>
        </div>
      );

    case "featured_properties": {
      const limit = Number(content.limit ?? 8);
      const items = featuredProperties.slice(0, limit);
      return (
        <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div>
              {content.subtitle ? (
                <p className="font-medium text-slate-700">{String(content.subtitle)}</p>
              ) : null}
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                Showing {items.length} Featured Listings (Limit: {limit})
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={onAddProperty}
                className="rounded-lg bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
              >
                + Add Property
              </button>
              <Link
                href="/admin/properties"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
              >
                Manage All →
              </Link>
            </div>
          </div>
          <PropertyPreviewCards
            properties={items}
            emptyLabel="No published featured properties yet. Mark a published property as Featured to show it here."
            onEditProperty={onEditProperty}
            onToggleFeatured={onToggleFeaturedProperty}
          />
        </div>
      );
    }

    case "latest_properties": {
      const limit = Number(content.limit ?? 8);
      const items = latestProperties.slice(0, limit);
      return (
        <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div>
              {content.subtitle ? (
                <p className="font-medium text-slate-700">{String(content.subtitle)}</p>
              ) : null}
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                Showing {items.length} Latest Published Listings (Limit: {limit})
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={onAddProperty}
                className="rounded-lg bg-emerald-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
              >
                + Add Property
              </button>
              <Link
                href="/admin/properties"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
              >
                Manage All →
              </Link>
            </div>
          </div>
          <PropertyPreviewCards
            properties={items}
            emptyLabel="No published properties yet."
            onEditProperty={onEditProperty}
          />
        </div>
      );
    }

    case "popular_locations": {
      const limit = Number(content.limit ?? 8);
      const items = popularLocations.slice(0, limit);
      return (
        <div className="mt-3 space-y-2.5 rounded-xl bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div>
              {content.subtitle ? (
                <p className="font-medium text-slate-700">{String(content.subtitle)}</p>
              ) : null}
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                {items.length} Popular Locations (Limit: {limit})
              </p>
            </div>
            <Link
              href="/admin/locations"
              className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              Manage Locations →
            </Link>
          </div>
          {items.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {items.map((loc) => (
                <div
                  key={loc.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="aspect-[4/3] w-full bg-slate-100">
                    <SafeImage
                      src={loc.image}
                      alt={loc.name}
                      fallbackLabel={loc.location_type}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-bold text-slate-900">{loc.name}</p>
                    <p className="text-[10px] text-slate-500">{loc.location_type}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-2.5 text-center text-xs text-slate-500">
              No popular locations active yet.
            </p>
          )}
        </div>
      );
    }

    case "featured_agents": {
      const limit = Number(content.limit ?? 6);
      const items = featuredAgents.slice(0, limit);
      return (
        <div className="mt-3 space-y-2.5 rounded-xl bg-slate-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div>
              {content.subtitle ? (
                <p className="font-medium text-slate-700">{String(content.subtitle)}</p>
              ) : null}
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                {items.length} Featured Advisors (Limit: {limit})
              </p>
            </div>
            <Link
              href="/admin/agents"
              className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              Manage Agents →
            </Link>
          </div>
          {items.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {items.map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5"
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <SafeImage
                      src={agent.profile_image}
                      alt={agent.name}
                      fallbackLabel={agent.name.slice(0, 2).toUpperCase()}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{agent.name}</p>
                    <p className="truncate text-[11px] text-emerald-700">
                      {agent.designation || "Advisor"}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">{agent.phone}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-2.5 text-center text-xs text-slate-500">
              No featured agents active yet.
            </p>
          )}
        </div>
      );
    }

    case "promotional_section":
      return (
        <div className="mt-3 flex flex-col gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center">
          {content.image_url ? (
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
              <SafeImage
                src={String(content.image_url)}
                alt={String(content.heading ?? section.title)}
                className="h-full w-full"
              />
            </div>
          ) : null}
          <div className="min-w-0 flex-1 space-y-1 text-xs text-slate-600">
            {content.heading ? (
              <p className="font-semibold text-slate-900">{String(content.heading)}</p>
            ) : null}
            {content.description ? (
              <p className="line-clamp-2">{String(content.description)}</p>
            ) : null}
            {content.cta_text ? (
              <p className="font-semibold text-emerald-700">
                Button: {String(content.cta_text)} ({String(content.cta_link || "/properties")})
              </p>
            ) : null}
          </div>
        </div>
      );

    case "featured_categories": {
      const snapshotItems = getPriceSnapshotFromContent(content);
      const recIds = getStringArrayFromContent(content, "recommended_property_ids");
      const trendIds = getStringArrayFromContent(content, "trending_property_ids");
      return (
        <div className="mt-3 space-y-2.5 rounded-xl border border-rose-100 bg-rose-50/35 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold text-rose-800">
                Nepal Price Snapshot: {snapshotItems.length}{" "}
                {snapshotItems.length === 1 ? "Location" : "Locations"}
              </p>
              <p className="text-[11px] font-medium text-slate-600">
                Recommended: {recIds.length > 0 ? `${recIds.length} selected` : "Auto"} · Trending:{" "}
                {trendIds.length > 0 ? `${trendIds.length} selected` : "Auto"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEditSection(section)}
              className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              Edit Highlights &amp; Prices
            </button>
          </div>
          {snapshotItems.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-2.5 text-center text-xs text-slate-500">
              No price snapshot entries yet. Click &ldquo;Edit Price Snapshot&rdquo; to add locations.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {snapshotItems.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold text-slate-800">{item.name}</span>
                  <span className="shrink-0 font-bold text-emerald-700">{item.price}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    case "testimonials": {
      const items = getTestimonialsFromContent(content);
      return (
        <div className="mt-3 space-y-3 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600">
              {content.subtitle ? (
                <p className="font-medium text-slate-700">{String(content.subtitle)}</p>
              ) : null}
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                {items.length} Saved {items.length === 1 ? "Entry" : "Entries"} (Shown on Public Homepage)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAddTrustedBy(section)}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              + Add Trusted By
            </button>
          </div>

          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-3 text-center text-xs text-slate-500">
              No client stories yet. Click &ldquo;+ Add Trusted By&rdquo; to add one.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <StarIcon
                            key={starIdx}
                            filled={starIdx < (item.rating || 5)}
                            className="h-3.5 w-3.5"
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditSection(section, idx)}
                          className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTestimonialItem(section, idx)}
                          className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-700">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2">
                    <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-emerald-50">
                      <SafeImage
                        src={item.avatar}
                        alt={item.name}
                        fallbackLabel={item.name.slice(0, 2).toUpperCase()}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{item.name}</p>
                      {item.role ? (
                        <p className="truncate text-[11px] text-slate-500">{item.role}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    default:
      return null;
  }
}

export default function AdminHomepagePage() {
  const { confirm, notify } = useAdminDialog();
  const [sections, setSections] = useState<HomepageSectionOut[]>([]);
  const [banners, setBanners] = useState<BannerOut[]>([]);
  const [featuredProperties, setFeaturedProperties] = useState<PropertyOut[]>([]);
  const [latestProperties, setLatestProperties] = useState<PropertyOut[]>([]);
  const [locations, setLocations] = useState<LocationOut[]>([]);
  const [categories, setCategories] = useState<CategoryOut[]>([]);
  const [agents, setAgents] = useState<AgentOut[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editing, setEditing] = useState<HomepageSectionOut | null>(null);
  const [sectionKey, setSectionKey] = useState("");
  const [title, setTitle] = useState("");
  const [sectionType, setSectionType] =
    useState<BackendSectionType>("featured_properties");
  const [isEnabled, setIsEnabled] = useState(true);
  const [sortOrder, setSortOrder] = useState("1");
  const [contentJson, setContentJson] = useState<Record<string, unknown>>(
    defaultContentForType("featured_properties")
  );
  const [highlightedTestimonialIdx, setHighlightedTestimonialIdx] = useState<number | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const [propertyEditor, setPropertyEditor] = useState<{
    open: boolean;
    property: PropertyOut | null;
  }>({ open: false, property: null });

  const [reloadTick, setReloadTick] = useState(0);
  const formRef = useRef<HTMLFormElement | null>(null);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  const populateEditor = useCallback(
    (sec: HomepageSectionOut, focusItemIdx: number | null = null, scroll = false) => {
      setEditing(sec);
      setSectionKey(sec.section_key);
      setTitle(sec.title);
      setSectionType(sec.section_type as BackendSectionType);
      setIsEnabled(sec.is_enabled);
      setSortOrder(String(sec.sort_order));
      setContentJson(sec.content_json || {});
      setHighlightedTestimonialIdx(focusItemIdx);
      setError(null);
      if (scroll) {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAdminHomepageSections(),
      fetchAdminBanners(),
      fetchAdminProperties({
        status: "Published",
        is_featured: true,
        sort_by: "featured",
        page: 1,
        page_size: 24,
      }),
      fetchAdminProperties({
        status: "Published",
        sort_by: "newest",
        page: 1,
        page_size: 24,
      }),
      fetchAdminLocations(),
      fetchAdminCategories(),
      fetchAdminAgents(),
    ])
      .then(([secRes, bannerRes, featRes, latestRes, locRes, catRes, agentRes]) => {
        if (!cancelled) {
          setSections(secRes);
          setBanners(bannerRes);
          setFeaturedProperties(featRes.items);
          setLatestProperties(latestRes.items);
          setLocations(locRes);
          setCategories(catRes);
          setAgents(agentRes);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load homepage data.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const popularLocations = locations
    .filter((l) => l.is_popular && l.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  const featuredAgents = agents.filter((a) => a.is_featured && a.is_active);

  const startCreate = () => {
    setEditing(null);
    setSectionKey("");
    setTitle("");
    setSectionType("featured_properties");
    setIsEnabled(true);
    setSortOrder(String(sections.length + 1));
    setContentJson(defaultContentForType("featured_properties"));
    setHighlightedTestimonialIdx(null);
    setError(null);
    setSuccessMsg(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startEdit = (sec: HomepageSectionOut, focusItemIdx?: number) => {
    setSuccessMsg(null);
    populateEditor(sec, focusItemIdx ?? null, true);
  };

  const handlePriceSnapshotShortcut = () => {
    const existing = sections.find((s) => s.section_type === "featured_categories");
    if (existing) {
      populateEditor(existing);
      return;
    }
    setEditing(null);
    setSectionKey("featured_highlights");
    setTitle("Find the right space for your next chapter.");
    setSectionType("featured_categories");
    setIsEnabled(true);
    setSortOrder("2");
    setContentJson(defaultContentForType("featured_categories"));
    setError(null);
    setSuccessMsg(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleAddTrustedByShortcut = (existingSec?: HomepageSectionOut) => {
    setError(null);
    setSuccessMsg(null);
    const targetSec =
      existingSec || sections.find((s) => s.section_type === "testimonials");

    if (targetSec) {
      const existingItems = getTestimonialsFromContent(targetSec.content_json);
      const nextItems: TestimonialItem[] = [
        ...existingItems,
        { name: "", role: "", quote: "", avatar: null, rating: 5 },
      ];
      setEditing(targetSec);
      setSectionKey(targetSec.section_key);
      setTitle(targetSec.title);
      setSectionType("testimonials");
      setIsEnabled(targetSec.is_enabled);
      setSortOrder(String(targetSec.sort_order));
      setContentJson({
        ...(targetSec.content_json || {}),
        subtitle:
          targetSec.content_json?.subtitle ||
          "Real stories from families and property investors across Nepal.",
        items: nextItems,
      });
      setHighlightedTestimonialIdx(nextItems.length - 1);
    } else {
      setEditing(null);
      setSectionKey("testimonials");
      setTitle("Trusted by Buyers & Investors");
      setSectionType("testimonials");
      setIsEnabled(true);
      setSortOrder(String(sections.length + 1));
      setContentJson({
        subtitle: "Real stories from families and property investors across Nepal.",
        items: [{ name: "", role: "", quote: "", avatar: null, rating: 5 }],
      });
      setHighlightedTestimonialIdx(0);
    }

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteTestimonialFromCard = async (
    sec: HomepageSectionOut,
    removeIdx: number
  ) => {
    const currentItems = getTestimonialsFromContent(sec.content_json);
    const targetItem = currentItems[removeIdx];
    const ok = await confirm({
      title: "Remove Testimonial",
      message: `Remove testimonial from "${targetItem?.name || "this client"}"?`,
      confirmLabel: "Remove",
    });
    if (!ok) {
      return;
    }

    const updatedItems = currentItems
      .filter((_, idx) => idx !== removeIdx)
      .map((item) => ({
        name: item.name.trim(),
        role: item.role?.trim() || null,
        quote: item.quote.trim(),
        avatar: item.avatar?.trim() || null,
        rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
      }));

    const nextContent = {
      ...(sec.content_json || {}),
      items: updatedItems,
    };

    setError(null);
    setSuccessMsg(null);
    try {
      const updated = await updateAdminHomepageSection(sec.id, {
        content_json: nextContent,
      });
      if (editing?.id === sec.id) {
        populateEditor(updated, null, false);
      }
      setSuccessMsg("Testimonial removed and homepage updated.");
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete testimonial item."
      );
    }
  };

  const handleToggleFeaturedProperty = async (prop: PropertyOut) => {
    setError(null);
    try {
      await updateAdminPropertyFeatured(prop.id, !prop.is_featured);
      setSuccessMsg(`Updated featured status for "${prop.title}".`);
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update property featured status."
      );
    }
  };

  const setField = (key: string, value: unknown) => {
    setContentJson((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      let normalizedContent = { ...contentJson };
      if (sectionType === "featured_categories") {
        const snapshotItems = getPriceSnapshotFromContent(contentJson);
        for (const [idx, item] of snapshotItems.entries()) {
          if (!item.name.trim() || !item.price.trim()) {
            setError(
              `Price Snapshot #${idx + 1} requires both Location Name and Asking Price.`
            );
            setSaving(false);
            return;
          }
        }
        normalizedContent = {
          subtitle:
            typeof contentJson.subtitle === "string"
              ? contentJson.subtitle.trim() || null
              : null,
          price_snapshot: snapshotItems.map((item) => ({
            name: item.name.trim(),
            price: item.price.trim(),
            slug: item.slug?.trim() || "",
          })),
          recommended_property_ids: getStringArrayFromContent(
            contentJson,
            "recommended_property_ids"
          ),
          trending_property_ids: getStringArrayFromContent(
            contentJson,
            "trending_property_ids"
          ),
        };
      }
      if (sectionType === "testimonials") {
        const items = getTestimonialsFromContent(contentJson);
        for (const [idx, item] of items.entries()) {
          if (!item.name.trim() || !item.quote.trim()) {
            setError(
              `Testimonial #${idx + 1} requires both Client Name and Quote.`
            );
            setSaving(false);
            return;
          }
        }
        normalizedContent = {
          subtitle:
            typeof contentJson.subtitle === "string"
              ? contentJson.subtitle.trim() || null
              : null,
          items: items.map((item) => ({
            name: item.name.trim(),
            role: item.role?.trim() || null,
            quote: item.quote.trim(),
            avatar: item.avatar?.trim() || null,
            rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
          })),
        };
      }

      const payload = {
        section_key: sectionKey.trim(),
        title: title.trim(),
        section_type: sectionType,
        content_json: normalizedContent,
        is_enabled: isEnabled,
        sort_order: Number(sortOrder) || 0,
      };
      const saved = editing
        ? await updateAdminHomepageSection(editing.id, payload)
        : await createAdminHomepageSection(payload);
      populateEditor(saved, null, false);
      setSuccessMsg(
        editing
          ? `Updated "${saved.title}" successfully.`
          : `Created "${saved.title}" successfully.`
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save section.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async (sec: HomepageSectionOut) => {
    setError(null);
    try {
      const updated = await updateAdminHomepageSection(sec.id, {
        is_enabled: !sec.is_enabled,
      });
      if (editing?.id === sec.id) {
        setIsEnabled(updated.is_enabled);
        setEditing(updated);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to toggle section.");
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const reordered = [...sections];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIdx, 0, moved);
    setSections(reordered);
    try {
      await reorderAdminHomepageSections(
        reordered.map((sec, idx) => ({ id: sec.id, sort_order: idx + 1 }))
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder sections.");
    }
  };

  const handleDelete = async (sec: HomepageSectionOut) => {
    const ok = await confirm({
      title: "Delete Homepage Section",
      message: `Are you sure you want to delete section "${sec.title}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    try {
      await deleteAdminHomepageSection(sec.id);
      if (editing?.id === sec.id) {
        startCreate();
      }
      notify(`Deleted section "${sec.title}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete section.");
    }
  };

  const testimonialsItems = getTestimonialsFromContent(contentJson);
  const priceSnapshotItems = getPriceSnapshotFromContent(contentJson);
  const recommendedPropertyIds = getStringArrayFromContent(
    contentJson,
    "recommended_property_ids"
  );
  const trendingPropertyIds = getStringArrayFromContent(
    contentJson,
    "trending_property_ids"
  );
  const highlightPickerProperties = Array.from(
    new Map(
      [...featuredProperties, ...latestProperties].map((p) => [p.id, p])
    ).values()
  );

  const toggleHighlightProperty = (
    key: "recommended_property_ids" | "trending_property_ids",
    propertyId: string
  ) => {
    const current = getStringArrayFromContent(contentJson, key);
    const next = current.includes(propertyId)
      ? current.filter((id) => id !== propertyId)
      : [...current, propertyId];
    setField(key, next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Homepage CMS Sections</h1>
          <p className="mt-1 text-sm text-slate-600">
            View and edit all existing homepage sections, featured listings, banners, locations, advisors, and client stories.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePriceSnapshotShortcut}
            className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
          >
            + Price Snapshot
          </button>
          <button
            type="button"
            onClick={() => handleAddTrustedByShortcut()}
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
          >
            + Add Trusted By
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            + New Section
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}
      {successMsg ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {successMsg}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sticky Form */}
        <form
          ref={formRef}
          onSubmit={handleSave}
          className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:sticky lg:top-6 lg:col-span-5 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editing ? `Edit: ${editing.title}` : "Add Homepage Section"}
            </h2>
            {editing ? (
              <button
                type="button"
                onClick={startCreate}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                + New Section
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Section Key *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={sectionKey}
                onChange={(e) => setSectionKey(e.target.value)}
                placeholder="commercial_promo"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Section Type *
              </label>
              <select
                value={sectionType}
                onChange={(e) => {
                  const next = e.target.value as BackendSectionType;
                  setSectionType(next);
                  setContentJson(defaultContentForType(next));
                  if (next === "testimonials" && !title.trim()) {
                    setTitle("Trusted by Buyers & Investors");
                  }
                }}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm"
              >
                {SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Section Title *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>

          {/* Typed Content Fields */}
          {sectionType === "hero_banner" ? (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Autoplay (sec)</label>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={Number(contentJson.autoplay_seconds ?? 6)}
                    onChange={(e) => setField("autoplay_seconds", Number(e.target.value))}
                    className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Max Slides</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={Number(contentJson.max_slides ?? 5)}
                    onChange={(e) => setField("max_slides", Number(e.target.value))}
                    className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                  />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={contentJson.show_overlay !== false}
                  onChange={(e) => setField("show_overlay", e.target.checked)}
                />
                <span>Show Dark Hero Overlay</span>
              </label>
            </div>
          ) : null}

          {sectionType === "search_properties" ? (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Search Heading</label>
                <input
                  type="text"
                  value={String(contentJson.heading ?? "")}
                  onChange={(e) => setField("heading", e.target.value)}
                  placeholder="Search Heading"
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Search Subheading</label>
                <input
                  type="text"
                  value={String(contentJson.subheading ?? "")}
                  onChange={(e) => setField("subheading", e.target.value)}
                  placeholder="Search Subheading"
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Input Placeholder</label>
                <input
                  type="text"
                  value={String(contentJson.placeholder ?? "")}
                  onChange={(e) => setField("placeholder", e.target.value)}
                  placeholder="Search by location, title, or keyword..."
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={contentJson.show_property_type !== false}
                    onChange={(e) => setField("show_property_type", e.target.checked)}
                  />
                  <span>Property Type</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={contentJson.show_listing_type !== false}
                    onChange={(e) => setField("show_listing_type", e.target.checked)}
                  />
                  <span>Listing Type</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={contentJson.show_location !== false}
                    onChange={(e) => setField("show_location", e.target.checked)}
                  />
                  <span>Location Filter</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={contentJson.show_price_range !== false}
                    onChange={(e) => setField("show_price_range", e.target.checked)}
                  />
                  <span>Price Range</span>
                </label>
              </div>
            </div>
          ) : null}

          {(sectionType === "featured_properties" ||
            sectionType === "latest_properties" ||
            sectionType === "popular_locations" ||
            sectionType === "featured_agents") ? (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Subtitle</label>
                <input
                  type="text"
                  value={String(contentJson.subtitle ?? "")}
                  onChange={(e) => setField("subtitle", e.target.value)}
                  placeholder="Subtitle"
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Limit</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={Number(contentJson.limit ?? 8)}
                    onChange={(e) => setField("limit", Number(e.target.value))}
                    className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                  />
                </div>
                {(sectionType === "featured_properties" ||
                  sectionType === "latest_properties") ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold">View All Label</label>
                    <input
                      type="text"
                      value={String(contentJson.view_all_label ?? "View All Properties")}
                      onChange={(e) => setField("view_all_label", e.target.value)}
                      className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                    />
                  </div>
                ) : null}
              </div>
              {(sectionType === "featured_properties" ||
                sectionType === "latest_properties") ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold">View All Link</label>
                  <input
                    type="text"
                    value={String(contentJson.view_all_link ?? "/properties")}
                    onChange={(e) => setField("view_all_link", e.target.value)}
                    className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          {sectionType === "promotional_section" ? (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Promotional Heading *
                </label>
                <input
                  type="text"
                  required
                  value={String(contentJson.heading ?? "")}
                  onChange={(e) => setField("heading", e.target.value)}
                  placeholder="Promotional Heading *"
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={String(contentJson.description ?? "")}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder="Description"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                />
              </div>
              <ImageUploadField
                label="Promotional Image"
                value={String(contentJson.image_url ?? "")}
                onChange={(url) => setField("image_url", url)}
                folder="homepage"
                altText={String(contentJson.heading ?? title ?? "Promotional image")}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">CTA Text</label>
                  <input
                    type="text"
                    value={String(contentJson.cta_text ?? "")}
                    onChange={(e) => setField("cta_text", e.target.value)}
                    placeholder="CTA Text"
                    className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">CTA Link</label>
                  <input
                    type="text"
                    value={String(contentJson.cta_link ?? "")}
                    onChange={(e) => setField("cta_link", e.target.value)}
                    placeholder="CTA Link"
                    className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {sectionType === "featured_categories" ? (
            <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/40 p-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Section Subtitle
                </label>
                <input
                  type="text"
                  value={String(contentJson.subtitle ?? "")}
                  onChange={(e) => setField("subtitle", e.target.value)}
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-slate-700">
                  Nepal Price Snapshot ({priceSnapshotItems.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setField("price_snapshot", [
                      ...priceSnapshotItems,
                      { name: "", price: "NPR ", slug: "" },
                    ]);
                  }}
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  + Add Location Price
                </button>
              </div>

              {priceSnapshotItems.map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">
                      Location #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setField(
                          "price_snapshot",
                          priceSnapshotItems.filter((_, i) => i !== idx)
                        );
                      }}
                      className="rounded border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Location Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => {
                          const next = [...priceSnapshotItems];
                          next[idx] = { ...item, name: e.target.value };
                          setField("price_snapshot", next);
                        }}
                        placeholder="e.g. Kathmandu"
                        className="h-8.5 w-full rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Asking Price *
                      </label>
                      <input
                        type="text"
                        required
                        value={item.price}
                        onChange={(e) => {
                          const next = [...priceSnapshotItems];
                          next[idx] = { ...item, price: e.target.value };
                          setField("price_snapshot", next);
                        }}
                        placeholder="e.g. NPR 14,500 /Sq.Ft."
                        className="h-8.5 w-full rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Link Location Slug (Optional)
                    </label>
                    <select
                      value={item.slug || ""}
                      onChange={(e) => {
                        const selected = locations.find((l) => l.slug === e.target.value);
                        const next = [...priceSnapshotItems];
                        next[idx] = {
                          ...item,
                          slug: e.target.value,
                          name: item.name || selected?.name || "",
                        };
                        setField("price_snapshot", next);
                      }}
                      className="h-8.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                    >
                      <option value="">All Properties (/properties)</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.slug}>
                          {loc.name} ({loc.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}

              {/* Recommended Properties Picker */}
              <div className="space-y-2 border-t border-rose-200 pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-800">
                      Property Recommendations ({recommendedPropertyIds.length} selected)
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Click properties to show in the Recommendations card (leave empty for auto).
                    </p>
                  </div>
                  {recommendedPropertyIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setField("recommended_property_ids", [])}
                      className="text-[11px] font-semibold text-rose-700 hover:underline"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2">
                  {highlightPickerProperties.map((prop) => {
                    const selected = recommendedPropertyIds.includes(prop.id);
                    return (
                      <button
                        key={`rec-${prop.id}`}
                        type="button"
                        onClick={() =>
                          toggleHighlightProperty("recommended_property_ids", prop.id)
                        }
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selected
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                            : "border-slate-100 bg-slate-50/60 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="min-w-0 truncate font-semibold">{prop.title}</span>
                        <span className="shrink-0 font-mono text-[10px] uppercase">
                          {selected ? "Selected" : prop.listing_type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trending Right Now Picker */}
              <div className="space-y-2 border-t border-rose-200 pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-800">
                      Trending Right Now ({trendingPropertyIds.length} selected)
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Click up to 4 properties to show in Trending Right Now (leave empty for auto).
                    </p>
                  </div>
                  {trendingPropertyIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setField("trending_property_ids", [])}
                      className="text-[11px] font-semibold text-rose-700 hover:underline"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2">
                  {highlightPickerProperties.map((prop) => {
                    const selected = trendingPropertyIds.includes(prop.id);
                    return (
                      <button
                        key={`trend-${prop.id}`}
                        type="button"
                        onClick={() =>
                          toggleHighlightProperty("trending_property_ids", prop.id)
                        }
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selected
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                            : "border-slate-100 bg-slate-50/60 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="min-w-0 truncate font-semibold">{prop.title}</span>
                        <span className="shrink-0 font-mono text-[10px] uppercase">
                          {selected ? "Selected" : prop.listing_type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {sectionType === "testimonials" ? (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Section Subtitle
                </label>
                <input
                  type="text"
                  value={String(contentJson.subtitle ?? "")}
                  onChange={(e) => setField("subtitle", e.target.value)}
                  placeholder="Real stories from families and property investors across Nepal."
                  className="h-9.5 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-slate-700">
                  Client Stories ({testimonialsItems.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = [
                      ...testimonialsItems,
                      { name: "", role: "", quote: "", avatar: null, rating: 5 },
                    ];
                    setField("items", next);
                    setHighlightedTestimonialIdx(next.length - 1);
                  }}
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  + Add Trusted By
                </button>
              </div>

              {testimonialsItems.map((item, idx) => (
                <div
                  key={idx}
                  className={`space-y-2.5 rounded-xl border bg-white p-3 ${highlightedTestimonialIdx === idx
                    ? "border-emerald-500 ring-2 ring-emerald-200"
                    : "border-slate-200"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">
                      Story #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setField(
                          "items",
                          testimonialsItems.filter((_, i) => i !== idx)
                        );
                        setHighlightedTestimonialIdx(null);
                      }}
                      className="text-[11px] font-bold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Client Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => {
                          const next = [...testimonialsItems];
                          next[idx] = { ...item, name: e.target.value };
                          setField("items", next);
                        }}
                        placeholder="e.g. Ramesh Basnet"
                        className="h-8.5 w-full rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Role / City
                      </label>
                      <input
                        type="text"
                        value={item.role || ""}
                        onChange={(e) => {
                          const next = [...testimonialsItems];
                          next[idx] = { ...item, role: e.target.value };
                          setField("items", next);
                        }}
                        placeholder="e.g. Homeowner, Kathmandu"
                        className="h-8.5 w-full rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Rating
                    </label>
                    <select
                      value={item.rating || 5}
                      onChange={(e) => {
                        const next = [...testimonialsItems];
                        next[idx] = { ...item, rating: Number(e.target.value) };
                        setField("items", next);
                      }}
                      className="h-8.5 w-full rounded-lg border border-slate-200 px-2.5 text-xs"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} {r === 1 ? "Star" : "Stars"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Quote *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={item.quote}
                      onChange={(e) => {
                        const next = [...testimonialsItems];
                        next[idx] = { ...item, quote: e.target.value };
                        setField("items", next);
                      }}
                      placeholder="Client feedback quote..."
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs"
                    />
                  </div>

                  <ImageUploadField
                    label="Client Photo (Optional)"
                    value={item.avatar || ""}
                    onChange={(url) => {
                      const next = [...testimonialsItems];
                      next[idx] = { ...item, avatar: url || null };
                      setField("items", next);
                    }}
                    folder="testimonials"
                    altText={item.name || `Client ${idx + 1}`}
                    previewAspectClass="aspect-[16/7]"
                  />
                </div>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
              />
              <span>Enabled</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : editing ? "Update Section" : "Create Section"}
          </button>
        </form>

        {/* Sections List with Full Live UI Data Previews */}
        <div className="space-y-4 lg:col-span-7">
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl bg-white" />
          ) : sections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No homepage sections found yet. Use &ldquo;+ New Section&rdquo; or &ldquo;+ Add Trusted By&rdquo; to create one.
            </div>
          ) : (
            sections.map((sec, idx) => (
              <div
                key={sec.id}
                className={`rounded-2xl border bg-white p-4 shadow-2xs transition-colors ${editing?.id === sec.id
                  ? "border-emerald-500 ring-1 ring-emerald-200"
                  : "border-slate-200"
                  }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        #{sec.sort_order}
                      </span>
                      <h3 className="font-bold text-slate-900">{sec.title}</h3>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                        {sec.section_type}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">Key: {sec.section_key}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(sec)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${sec.is_enabled
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-slate-100 text-slate-500"
                        }`}
                    >
                      {sec.is_enabled ? "Visible" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        editing?.id === sec.id ? startCreate() : startEdit(sec)
                      }
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${editing?.id === sec.id
                        ? "bg-emerald-700 text-white hover:bg-emerald-800"
                        : "bg-slate-900 text-white hover:bg-emerald-700"
                        }`}
                    >
                      {editing?.id === sec.id ? "Editing" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(sec)}
                      className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {editing?.id === sec.id ? (
                  <SectionDetailsPreview
                    section={sec}
                    banners={banners}
                    featuredProperties={featuredProperties}
                    latestProperties={latestProperties}
                    popularLocations={popularLocations}
                    featuredAgents={featuredAgents}
                    onEditSection={startEdit}
                    onAddTrustedBy={handleAddTrustedByShortcut}
                    onDeleteTestimonialItem={handleDeleteTestimonialFromCard}
                    onEditProperty={(prop) =>
                      setPropertyEditor({ open: true, property: prop })
                    }
                    onAddProperty={() =>
                      setPropertyEditor({ open: true, property: null })
                    }
                    onToggleFeaturedProperty={handleToggleFeaturedProperty}
                  />
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>

      {propertyEditor.open ? (
        <PropertyEditorModal
          property={propertyEditor.property}
          categories={categories}
          locations={locations}
          agents={agents}
          onClose={() => setPropertyEditor({ open: false, property: null })}
          onSaved={() => {
            setPropertyEditor({ open: false, property: null });
            setSuccessMsg("Property saved and homepage preview updated.");
            void load();
          }}
        />
      ) : null}
    </div>
  );
}
