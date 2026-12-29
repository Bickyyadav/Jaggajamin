"use client";

import { LISTING_TYPES, PRICE_RANGE_PRESETS, PROPERTY_TYPES } from "@/lib/config";
import type { CategoryOut, LocationOut, PropertySearchFilters } from "@/types/api";

interface PropertyFilterSidebarProps {
  filters: PropertySearchFilters;
  categories: CategoryOut[];
  locations: LocationOut[];
  onChangeFilter: (patch: Partial<PropertySearchFilters>) => void;
  onResetFilters: () => void;
}

export function PropertyFilterSidebar({
  filters,
  categories,
  locations,
  onChangeFilter,
  onResetFilters,
}: PropertyFilterSidebarProps) {
  const activePresetIdx = PRICE_RANGE_PRESETS.findIndex(
    (preset) =>
      preset.min === (filters.min_price || "") && preset.max === (filters.max_price || "")
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <h2 className="text-[13px] font-bold text-slate-900">Filter Properties</h2>
        <button
          type="button"
          onClick={onResetFilters}
          className="text-[11px] font-semibold text-[#1D352B] hover:text-[#152820]"
        >
          Reset All
        </button>
      </div>

      {/* Listing Type */}
      <div>
        <label className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase">
          Listing Type
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onChangeFilter({ listing_type: undefined })}
            className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              !filters.listing_type
                ? "border-[#1D352B] bg-[#1D352B] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-[#1D352B]"
            }`}
          >
            All
          </button>
          {LISTING_TYPES.map((item) => {
            const active = filters.listing_type === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() =>
                  onChangeFilter({
                    listing_type: active ? undefined : item.value,
                  })
                }
                className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
                  active
                    ? "border-[#1D352B] bg-[#1D352B] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#1D352B]"
                }`}
              >
                {item.value}
              </button>
            );
          })}
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label
          htmlFor="filter-property-type"
          className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase"
        >
          Property Type
        </label>
        <select
          id="filter-property-type"
          value={filters.property_type || ""}
          onChange={(e) =>
            onChangeFilter({ property_type: e.target.value || undefined })
          }
          className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
        >
          <option value="">All Property Types</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Category */}
      {categories.length > 0 ? (
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category_slug || ""}
            onChange={(e) =>
              onChangeFilter({ category_slug: e.target.value || undefined })
            }
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Location */}
      <div>
        <label
          htmlFor="filter-location"
          className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase"
        >
          Location
        </label>
        <select
          id="filter-location"
          value={filters.location_slug || ""}
          onChange={(e) =>
            onChangeFilter({ location_slug: e.target.value || undefined })
          }
          className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
        >
          <option value="">All Locations</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.slug}>
              {loc.name} ({loc.location_type})
            </option>
          ))}
        </select>

        <input
          type="text"
          value={filters.district || ""}
          onChange={(e) => onChangeFilter({ district: e.target.value || undefined })}
          placeholder="Or type district (e.g. Kathmandu)"
          className="mt-1.5 h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Price Range */}
      <div>
        <label className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase">
          Price Range (NPR)
        </label>
        <select
          value={activePresetIdx >= 0 ? String(activePresetIdx) : ""}
          onChange={(e) => {
            const idx = Number(e.target.value);
            const preset = PRICE_RANGE_PRESETS[idx];
            if (preset) {
              onChangeFilter({
                min_price: preset.min || undefined,
                max_price: preset.max || undefined,
              });
            }
          }}
          className="mb-1.5 h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
        >
          <option value="">Custom / Select Range</option>
          {PRICE_RANGE_PRESETS.map((preset, idx) => (
            <option key={preset.label} value={String(idx)}>
              {preset.label}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="number"
            min={0}
            value={filters.min_price || ""}
            onChange={(e) =>
              onChangeFilter({ min_price: e.target.value || undefined })
            }
            placeholder="Min NPR"
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={filters.max_price || ""}
            onChange={(e) =>
              onChangeFilter({ max_price: e.target.value || undefined })
            }
            placeholder="Max NPR"
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Bedrooms & Bathrooms */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="filter-bedrooms"
            className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase"
          >
            Min Beds
          </label>
          <select
            id="filter-bedrooms"
            value={filters.bedrooms || ""}
            onChange={(e) =>
              onChangeFilter({ bedrooms: e.target.value || undefined })
            }
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">Any</option>
            <option value="1">1+ Beds</option>
            <option value="2">2+ Beds</option>
            <option value="3">3+ Beds</option>
            <option value="4">4+ Beds</option>
            <option value="5">5+ Beds</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-bathrooms"
            className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase"
          >
            Min Baths
          </label>
          <select
            id="filter-bathrooms"
            value={filters.bathrooms || ""}
            onChange={(e) =>
              onChangeFilter({ bathrooms: e.target.value || undefined })
            }
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          >
            <option value="">Any</option>
            <option value="1">1+ Baths</option>
            <option value="2">2+ Baths</option>
            <option value="3">3+ Baths</option>
            <option value="4">4+ Baths</option>
          </select>
        </div>
      </div>

      {/* Area Range */}
      <div>
        <label className="mb-1 block text-[11px] font-bold tracking-wide text-slate-700 uppercase">
          Area Range
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="number"
            min={0}
            step="0.5"
            value={filters.min_area || ""}
            onChange={(e) =>
              onChangeFilter({ min_area: e.target.value || undefined })
            }
            placeholder="Min Area"
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min={0}
            step="0.5"
            value={filters.max_area || ""}
            onChange={(e) =>
              onChangeFilter({ max_area: e.target.value || undefined })
            }
            placeholder="Max Area"
            className="h-8.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Featured Toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="text-[11.5px] font-semibold text-slate-800">Featured Listings Only</span>
        <input
          type="checkbox"
          checked={filters.is_featured === "true"}
          onChange={(e) =>
            onChangeFilter({ is_featured: e.target.checked ? "true" : undefined })
          }
          className="h-4 w-4 rounded border-slate-300 accent-[#1D352B] focus:ring-[#1D352B]"
        />
      </label>
    </div>
  );
}
