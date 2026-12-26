import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api/client";
import type {
  AgentOut,
  BannerOut,
  CategoryOut,
  LocationOut,
  LocationTreeOut,
  MenuOut,
  PageOut,
  PaginatedResponse,
  PropertyOut,
  PropertySearchFilters,
  PublicHomepageResponse,
  SidebarItemOut,
  SiteSettingsOut,
} from "@/types/api";

function isNotFoundError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 404;
}

function normalizePropertyFilters(filters: PropertySearchFilters) {
  return {
    keyword: filters.keyword || undefined,
    property_type: filters.property_type || undefined,
    listing_type: filters.listing_type || undefined,
    province: filters.province || undefined,
    district: filters.district || undefined,
    municipality: filters.municipality || undefined,
    category_slug: filters.category_slug || undefined,
    location_slug: filters.location_slug || undefined,
    agent_id: filters.agent_id || undefined,
    min_price: filters.min_price || undefined,
    max_price: filters.max_price || undefined,
    bedrooms: filters.bedrooms || undefined,
    bathrooms: filters.bathrooms || undefined,
    min_area: filters.min_area || undefined,
    max_area: filters.max_area || undefined,
    is_featured: filters.is_featured || undefined,
    sort_by: filters.sort_by || "newest",
    page: filters.page || 1,
    page_size: filters.page_size || 12,
  };
}

async function fetchCachedHomepage(): Promise<PublicHomepageResponse> {
  "use cache";
  cacheLife("minutes");
  cacheTag("homepage", "properties", "locations", "agents", "cms");

  const data = await apiFetch<PublicHomepageResponse>("/public/homepage");

  // Enrich popular locations with live property counts via existing paginated public properties endpoint
  const locationsPromise = Promise.all(
    data.popular_locations.map(async (loc) => {
      try {
        const res = await apiFetch<PaginatedResponse<PropertyOut>>("/public/properties", {
          params: { location_slug: loc.slug, page: 1, page_size: 1 },
        });
        return { ...loc, property_count: res.meta.total };
      } catch {
        return { ...loc, property_count: 0 };
      }
    })
  );

  // Enrich featured agents with live active listings count via existing public properties endpoint
  const agentsPromise = Promise.all(
    data.featured_agents.map(async (agent) => {
      try {
        const res = await apiFetch<PaginatedResponse<PropertyOut>>("/public/properties", {
          params: { agent_id: agent.id, page: 1, page_size: 1 },
        });
        return { ...agent, active_listings_count: res.meta.total };
      } catch {
        return { ...agent, active_listings_count: 0 };
      }
    })
  );

  const [enrichedLocations, enrichedAgents] = await Promise.all([
    locationsPromise,
    agentsPromise,
  ]);

  return {
    ...data,
    popular_locations: enrichedLocations,
    featured_agents: enrichedAgents,
  };
}

export async function getPublicHomepage(): Promise<PublicHomepageResponse | null> {
  try {
    return await fetchCachedHomepage();
  } catch {
    return null;
  }
}

async function fetchCachedSiteSettings(): Promise<SiteSettingsOut> {
  "use cache";
  cacheLife("minutes");
  cacheTag("site-settings", "cms");
  return apiFetch<SiteSettingsOut>("/public/site-settings");
}

export async function getSiteSettings(): Promise<SiteSettingsOut | null> {
  try {
    return await fetchCachedSiteSettings();
  } catch {
    return null;
  }
}

async function fetchCachedMenus(): Promise<MenuOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menus", "cms");
  return apiFetch<MenuOut[]>("/public/menus");
}

export async function getPublicMenus(location?: string): Promise<MenuOut[]> {
  try {
    const menus = await fetchCachedMenus();
    if (!location) return menus;
    return menus.filter((menu) => menu.location === location);
  } catch {
    return [];
  }
}

async function fetchCachedBanners(): Promise<BannerOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("banners", "cms");
  return apiFetch<BannerOut[]>("/public/banners");
}

export async function getPublicBanners(): Promise<BannerOut[]> {
  try {
    return await fetchCachedBanners();
  } catch {
    return [];
  }
}

async function fetchCachedSidebar(): Promise<SidebarItemOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sidebar", "cms");
  return apiFetch<SidebarItemOut[]>("/public/sidebar");
}

export async function getPublicSidebar(position?: string): Promise<SidebarItemOut[]> {
  try {
    const items = await fetchCachedSidebar();
    if (!position) return items;
    return items.filter((item) => item.position === position);
  } catch {
    return [];
  }
}

async function fetchCachedProperties(
  normalized: ReturnType<typeof normalizePropertyFilters>
): Promise<PaginatedResponse<PropertyOut>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  return apiFetch<PaginatedResponse<PropertyOut>>("/public/properties/search", {
    params: normalized,
  });
}

export async function getProperties(
  filters: PropertySearchFilters = {}
): Promise<PaginatedResponse<PropertyOut>> {
  const normalized = normalizePropertyFilters(filters);
  try {
    return await fetchCachedProperties(normalized);
  } catch {
    return {
      items: [],
      meta: {
        page: normalized.page,
        page_size: normalized.page_size,
        total: 0,
        total_pages: 0,
      },
    };
  }
}

async function fetchCachedPropertyBySlug(slug: string): Promise<PropertyOut | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties", `property:${slug}`);
  try {
    return await apiFetch<PropertyOut>(`/public/properties/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (isNotFoundError(err)) return null;
    throw err;
  }
}

export async function getPropertyBySlug(slug: string): Promise<PropertyOut | null> {
  try {
    return await fetchCachedPropertyBySlug(slug);
  } catch {
    return null;
  }
}

async function fetchCachedCategories(): Promise<CategoryOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories", "cms");
  return apiFetch<CategoryOut[]>("/public/categories");
}

export async function getPublicCategories(): Promise<CategoryOut[]> {
  try {
    return await fetchCachedCategories();
  } catch {
    return [];
  }
}

async function fetchCachedLocations(
  locationType?: string,
  popularOnly?: boolean
): Promise<LocationOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("locations", "cms");
  return apiFetch<LocationOut[]>("/public/locations", {
    params: {
      location_type: locationType,
      popular_only: popularOnly,
    },
  });
}

export async function getPublicLocations(params?: {
  location_type?: string;
  popular_only?: boolean;
}): Promise<LocationOut[]> {
  try {
    return await fetchCachedLocations(params?.location_type, params?.popular_only);
  } catch {
    return [];
  }
}

async function fetchCachedLocationTree(): Promise<LocationTreeOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("locations", "cms");
  return apiFetch<LocationTreeOut[]>("/public/locations/tree");
}

export async function getPublicLocationTree(): Promise<LocationTreeOut[]> {
  try {
    return await fetchCachedLocationTree();
  } catch {
    return [];
  }
}

async function fetchCachedAgents(featuredOnly: boolean): Promise<AgentOut[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("agents");
  const agents = await apiFetch<AgentOut[]>("/public/agents", {
    params: featuredOnly ? { featured_only: true } : undefined,
  });
  return Promise.all(
    agents.map(async (agent) => {
      try {
        const res = await apiFetch<PaginatedResponse<PropertyOut>>("/public/properties", {
          params: { agent_id: agent.id, page: 1, page_size: 1 },
        });
        return { ...agent, active_listings_count: res.meta.total };
      } catch {
        return { ...agent, active_listings_count: 0 };
      }
    })
  );
}

export async function getPublicAgents(featuredOnly = false): Promise<AgentOut[]> {
  try {
    return await fetchCachedAgents(featuredOnly);
  } catch {
    return [];
  }
}

async function fetchCachedAgentBySlug(slug: string): Promise<AgentOut | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("agents", `agent:${slug}`);
  try {
    const agent = await apiFetch<AgentOut>(`/public/agents/${encodeURIComponent(slug)}`);
    try {
      const res = await apiFetch<PaginatedResponse<PropertyOut>>("/public/properties", {
        params: { agent_id: agent.id, page: 1, page_size: 1 },
      });
      return { ...agent, active_listings_count: res.meta.total };
    } catch {
      return { ...agent, active_listings_count: 0 };
    }
  } catch (err) {
    if (isNotFoundError(err)) return null;
    throw err;
  }
}

export async function getPublicAgentBySlug(slug: string): Promise<AgentOut | null> {
  try {
    return await fetchCachedAgentBySlug(slug);
  } catch {
    return null;
  }
}

async function fetchCachedPageBySlug(slug: string): Promise<PageOut | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pages", "cms", `page:${slug}`);
  try {
    return await apiFetch<PageOut>(`/public/pages/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (isNotFoundError(err)) return null;
    throw err;
  }
}

export async function getPublicPageBySlug(slug: string): Promise<PageOut | null> {
  try {
    return await fetchCachedPageBySlug(slug);
  } catch {
    return null;
  }
}
