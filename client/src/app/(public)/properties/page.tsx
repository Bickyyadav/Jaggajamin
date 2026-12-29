import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getProperties,
  getPublicCategories,
  getPublicLocations,
} from "@/lib/api/public";
import type { PropertySearchFilters, PropertySortBy } from "@/types/api";
import { PropertiesExplorer } from "@/components/properties/PropertiesExplorer";
import { PropertyCardSkeleton } from "@/components/ui/PropertyCardSkeleton";

export const metadata: Metadata = {
  title: "Properties",
  description:
    "Search verified houses, land, apartments, and commercial properties across Nepal.",
};

function readParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value && value.trim() ? value.trim() : undefined;
}

function PropertiesLoadingSkeleton() {
  return (
    <div className="bg-slate-50/70 py-10 sm:py-12">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="h-32 animate-pulse rounded-2xl bg-white" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="hidden h-[560px] animate-pulse rounded-2xl bg-white lg:col-span-3 lg:block" />
          <div className="lg:col-span-9">
            <div className="h-14 animate-pulse rounded-2xl bg-white" />
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <PropertyCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

async function PropertiesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;

  const pageNum = Number(readParam(sp.page) || "1");
  const sortRaw = readParam(sp.sort_by);
  const validSorts: PropertySortBy[] = [
    "newest",
    "oldest",
    "price_asc",
    "price_desc",
    "featured",
  ];
  const sortBy: PropertySortBy = validSorts.includes(sortRaw as PropertySortBy)
    ? (sortRaw as PropertySortBy)
    : "newest";

  const filters: PropertySearchFilters = {
    keyword: readParam(sp.keyword),
    property_type: readParam(sp.property_type),
    listing_type: readParam(sp.listing_type),
    province: readParam(sp.province),
    district: readParam(sp.district),
    municipality: readParam(sp.municipality),
    category_slug: readParam(sp.category_slug),
    location_slug: readParam(sp.location_slug),
    agent_id: readParam(sp.agent_id),
    min_price: readParam(sp.min_price),
    max_price: readParam(sp.max_price),
    bedrooms: readParam(sp.bedrooms),
    bathrooms: readParam(sp.bathrooms),
    min_area: readParam(sp.min_area),
    max_area: readParam(sp.max_area),
    is_featured: readParam(sp.is_featured),
    sort_by: sortBy,
    page: Number.isFinite(pageNum) && pageNum >= 1 ? pageNum : 1,
    page_size: 12,
  };

  const [data, categories, locations] = await Promise.all([
    getProperties(filters),
    getPublicCategories(),
    getPublicLocations(),
  ]);

  return (
    <PropertiesExplorer
      initialData={data}
      initialFilters={filters}
      categories={categories}
      locations={locations}
    />
  );
}

export default function PropertiesPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PropertiesLoadingSkeleton />}>
      <PropertiesContent searchParams={props.searchParams} />
    </Suspense>
  );
}
