import { Suspense } from "react";
import { getPublicHomepage, getPublicLocations } from "@/lib/api/public";
import type { PublicHomepageResponse } from "@/types/api";
import { DynamicHomepageRenderer } from "@/components/home/DynamicHomepageRenderer";
import { PropertyCardSkeleton } from "@/components/ui/PropertyCardSkeleton";

const EMPTY_HOMEPAGE_FALLBACK: PublicHomepageResponse = {
  banners: [],
  sections: [],
  featured_properties: [],
  latest_properties: [],
  popular_locations: [],
  categories: [],
  featured_agents: [],
  menus: [],
  site_settings: null,
};

async function HomepageContent() {
  const [payload, allLocations] = await Promise.all([
    getPublicHomepage(),
    getPublicLocations(),
  ]);

  return (
    <DynamicHomepageRenderer
      data={payload || EMPTY_HOMEPAGE_FALLBACK}
      allLocations={allLocations}
    />
  );
}

function HomepageSkeleton() {
  return (
    <div>
      <div className="h-[460px] animate-pulse bg-slate-900/90" />
      <div className="mx-auto max-w-screen-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <PropertyCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomepageSkeleton />}>
      <HomepageContent />
    </Suspense>
  );
}
