"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/config";
import { cn } from "@/lib/format";
import type {
  CategoryOut,
  LocationOut,
  PaginatedResponse,
  PropertyOut,
  PropertySearchFilters,
  PropertySortBy,
} from "@/types/api";
import {
  BuildingIcon,
  CloseIcon,
  GridIcon,
  ListIcon,
  SearchIcon,
  SlidersIcon,
} from "@/components/icons/Icons";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { PropertyCardSkeleton } from "@/components/ui/PropertyCardSkeleton";
import { PropertyFilterSidebar } from "@/components/properties/PropertyFilterSidebar";
import { Pagination } from "@/components/properties/Pagination";

interface PropertiesExplorerProps {
  initialData: PaginatedResponse<PropertyOut>;
  initialFilters: PropertySearchFilters;
  categories: CategoryOut[];
  locations: LocationOut[];
}

export function PropertiesExplorer({
  initialData,
  initialFilters,
  categories,
  locations,
}: PropertiesExplorerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const navigateWithFilters = (next: PropertySearchFilters) => {
    const params = new URLSearchParams();
    const entries: Array<[keyof PropertySearchFilters, string | number | undefined]> = [
      ["keyword", next.keyword],
      ["property_type", next.property_type],
      ["listing_type", next.listing_type],
      ["province", next.province],
      ["district", next.district],
      ["municipality", next.municipality],
      ["category_slug", next.category_slug],
      ["location_slug", next.location_slug],
      ["agent_id", next.agent_id],
      ["min_price", next.min_price],
      ["max_price", next.max_price],
      ["bedrooms", next.bedrooms],
      ["bathrooms", next.bathrooms],
      ["min_area", next.min_area],
      ["max_area", next.max_area],
      ["is_featured", next.is_featured],
      ["sort_by", next.sort_by && next.sort_by !== "newest" ? next.sort_by : undefined],
      ["page", next.page && next.page > 1 ? next.page : undefined],
    ];

    for (const [key, val] of entries) {
      if (val !== undefined && String(val).trim() !== "") {
        params.set(key, String(val).trim());
      }
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/properties?${qs}` : "/properties");
    });
  };

  const handleFilterChange = (patch: Partial<PropertySearchFilters>) => {
    navigateWithFilters({
      ...initialFilters,
      ...patch,
      page: 1,
    });
  };

  const handleResetFilters = () => {
    setMobileFiltersOpen(false);
    startTransition(() => {
      router.push("/properties");
    });
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const raw = String(formData.get("keyword") ?? "").trim();
    handleFilterChange({ keyword: raw || undefined });
  };

  const activeFilterChips: Array<{ key: keyof PropertySearchFilters; label: string }> = [];
  if (initialFilters.keyword) {
    activeFilterChips.push({ key: "keyword", label: `Search: "${initialFilters.keyword}"` });
  }
  if (initialFilters.listing_type) {
    activeFilterChips.push({ key: "listing_type", label: initialFilters.listing_type });
  }
  if (initialFilters.property_type) {
    activeFilterChips.push({ key: "property_type", label: initialFilters.property_type });
  }
  if (initialFilters.category_slug) {
    const catName =
      categories.find((c) => c.slug === initialFilters.category_slug)?.name ||
      initialFilters.category_slug;
    activeFilterChips.push({ key: "category_slug", label: `Category: ${catName}` });
  }
  if (initialFilters.location_slug) {
    const locName =
      locations.find((l) => l.slug === initialFilters.location_slug)?.name ||
      initialFilters.location_slug;
    activeFilterChips.push({ key: "location_slug", label: `Location: ${locName}` });
  }
  if (initialFilters.district) {
    activeFilterChips.push({ key: "district", label: `District: ${initialFilters.district}` });
  }
  if (initialFilters.bedrooms) {
    activeFilterChips.push({ key: "bedrooms", label: `${initialFilters.bedrooms}+ Beds` });
  }
  if (initialFilters.bathrooms) {
    activeFilterChips.push({ key: "bathrooms", label: `${initialFilters.bathrooms}+ Baths` });
  }
  if (initialFilters.is_featured === "true") {
    activeFilterChips.push({ key: "is_featured", label: "Featured Only" });
  }

  return (
    <div className="bg-[#F7F6F2] py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Heading + Search Bar */}
        <div className="rounded-[10px] border border-[#E7E6E2] bg-white p-4 shadow-[0_14px_36px_-14px_rgba(24,24,27,0.08)] sm:px-6 sm:py-4.5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h1 className="font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[26px]">
                Explore Properties in Nepal
              </h1>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-lg"
            >
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                <input
                  key={initialFilters.keyword ?? ""}
                  name="keyword"
                  type="text"
                  defaultValue={initialFilters.keyword || ""}
                  placeholder="Search by title, area, municipality, or district..."
                  className="h-10 w-full rounded-[6px] border border-[#E7E6E2] bg-[#F7F6F2] pr-3 pl-10 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1D352B] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-[6px] bg-[#1D352B] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#152820]"
              >
                Search
              </button>
            </form>
          </div>
        </div>

        {/* Main Content Grid: Sidebar + Results */}
        <div className="mt-5 grid grid-cols-1 gap-6 sm:mt-6 lg:grid-cols-12">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <PropertyFilterSidebar
                filters={initialFilters}
                categories={categories}
                locations={locations}
                onChangeFilter={handleFilterChange}
                onResetFilters={handleResetFilters}
              />
            </div>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9">
            {/* Toolbar */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-2.5">
              <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-emerald-300 hover:bg-emerald-50 lg:hidden"
                >
                  <SlidersIcon className="h-4 w-4 text-emerald-700" />
                  <span>Filters</span>
                  {activeFilterChips.length > 0 ? (
                    <span className="rounded-full bg-emerald-700 px-1.5 py-0.5 text-[10px] text-white">
                      {activeFilterChips.length}
                    </span>
                  ) : null}
                </button>

                <p className="text-xs font-medium text-slate-600 sm:text-sm">
                  Showing{" "}
                  <span className="font-bold text-slate-900">{initialData.items.length}</span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">{initialData.meta.total}</span>{" "}
                  {initialData.meta.total === 1 ? "property" : "properties"}
                </p>
              </div>

              <div className="flex w-full items-center gap-2.5 sm:w-auto">
                {/* Sort Dropdown */}
                <label htmlFor="sort-properties" className="sr-only">
                  Sort properties
                </label>
                <select
                  id="sort-properties"
                  value={initialFilters.sort_by || "newest"}
                  onChange={(e) =>
                    handleFilterChange({ sort_by: e.target.value as PropertySortBy })
                  }
                  className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none sm:w-auto sm:text-sm"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                {/* Grid / List View Switcher */}
                <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={cn(
                      "flex h-7.5 w-8 items-center justify-center rounded-lg transition-colors",
                      viewMode === "grid"
                        ? "bg-white text-emerald-700 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <GridIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={cn(
                      "flex h-7.5 w-8 items-center justify-center rounded-lg transition-colors",
                      viewMode === "list"
                        ? "bg-white text-emerald-700 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <ListIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterChips.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => handleFilterChange({ [chip.key]: undefined })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    <span>{chip.label}</span>
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-slate-500 underline hover:text-slate-900"
                >
                  Clear all
                </button>
              </div>
            ) : null}

            {/* Results Area: Loading Skeleton / Grid / List / Empty State */}
            {isPending ? (
              <div
                className={cn(
                  "mt-6 grid",
                  viewMode === "list"
                    ? "grid-cols-1 gap-6"
                    : "grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3"
                )}
              >
                {Array.from({ length: 6 }).map((_, idx) => (
                  <PropertyCardSkeleton key={idx} variant={viewMode} />
                ))}
              </div>
            ) : initialData.items.length > 0 ? (
              <>
                <div
                  className={cn(
                    "mt-5 grid",
                    viewMode === "list"
                      ? "grid-cols-1 gap-5"
                      : "grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3"
                  )}
                >
                  {initialData.items.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      variant={viewMode}
                    />
                  ))}
                </div>

                <Pagination
                  page={initialData.meta.page}
                  totalPages={initialData.meta.total_pages}
                  onPageChange={(nextPage) =>
                    navigateWithFilters({ ...initialFilters, page: nextPage })
                  }
                />
              </>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-2xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <BuildingIcon className="h-7 w-7" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  No matching properties found
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
                  Try widening your price range, clearing some filters, or searching another
                  district or municipality.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 inline-flex items-center rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-800"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Mobile Filter Popup */}
      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-[#FDFCF9] shadow-2xl ring-1 ring-black/10">
            <div className="flex shrink-0 items-center justify-between border-b border-[#E7E6E2] bg-white px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1D352B]/10 text-[#1D352B]">
                  <SlidersIcon className="h-4 w-4" />
                </span>
                <span className="font-display text-base font-bold tracking-[-0.02em] text-[#18181B]">
                  Refine Search
                </span>
                {activeFilterChips.length > 0 ? (
                  <span className="rounded-full bg-[#1D352B] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    {activeFilterChips.length}
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:border-[#1D352B] hover:text-[#18181B]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5">
              <PropertyFilterSidebar
                filters={initialFilters}
                categories={categories}
                locations={locations}
                onChangeFilter={(patch) => {
                  handleFilterChange(patch);
                }}
                onResetFilters={handleResetFilters}
              />
            </div>

            <div className="flex shrink-0 items-center gap-2.5 border-t border-[#E7E6E2] bg-white px-4 py-3">
              {activeFilterChips.length > 0 ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex h-11 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#52525B] transition-colors hover:bg-[#F7F6F2] hover:text-[#18181B]"
                >
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#1D352B] to-[#14271F] px-5 text-sm font-bold text-white shadow-[0_12px_24px_-10px_rgba(29,53,43,0.55)] transition-all hover:opacity-95"
              >
                Show Results ({initialData.meta.total})
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
