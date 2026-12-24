import { apiFetch } from "@/lib/api/client";
import type {
  AgentOut,
  BannerOut,
  CategoryOut,
  InquiryCreatePublic,
  InquiryOut,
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

export async function getPublicHomepage(): Promise<PublicHomepageResponse | null> {
  try {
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
  } catch {
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettingsOut | null> {
  try {
    return await apiFetch<SiteSettingsOut>("/public/site-settings");
  } catch {
    return null;
  }
}

export async function getPublicMenus(location?: string): Promise<MenuOut[]> {
  try {
    return await apiFetch<MenuOut[]>("/public/menus", {
      params: location ? { location } : undefined,
    });
  } catch {
    return [];
  }
}

export async function getPublicBanners(): Promise<BannerOut[]> {
  try {
    return await apiFetch<BannerOut[]>("/public/banners");
  } catch {
    return [];
  }
}

export async function getPublicSidebar(position?: string): Promise<SidebarItemOut[]> {
  try {
    return await apiFetch<SidebarItemOut[]>("/public/sidebar", {
      params: position ? { position } : undefined,
    });
  } catch {
    return [];
  }
}

export async function getProperties(
  filters: PropertySearchFilters = {}
): Promise<PaginatedResponse<PropertyOut>> {
  try {
    return await apiFetch<PaginatedResponse<PropertyOut>>("/public/properties/search", {
      params: {
        keyword: filters.keyword,
        property_type: filters.property_type,
        listing_type: filters.listing_type,
        province: filters.province,
        district: filters.district,
        municipality: filters.municipality,
        category_slug: filters.category_slug,
        location_slug: filters.location_slug,
        agent_id: filters.agent_id,
        min_price: filters.min_price,
        max_price: filters.max_price,
        bedrooms: filters.bedrooms,
        bathrooms: filters.bathrooms,
        min_area: filters.min_area,
        max_area: filters.max_area,
        is_featured: filters.is_featured,
        sort_by: filters.sort_by || "newest",
        page: filters.page || 1,
        page_size: filters.page_size || 12,
      },
    });
  } catch {
    return {
      items: [],
      meta: {
        page: filters.page || 1,
        page_size: filters.page_size || 12,
        total: 0,
        total_pages: 0,
      },
    };
  }
}

export async function getPropertyBySlug(slug: string): Promise<PropertyOut | null> {
  try {
    return await apiFetch<PropertyOut>(`/public/properties/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export async function getPublicCategories(): Promise<CategoryOut[]> {
  try {
    return await apiFetch<CategoryOut[]>("/public/categories");
  } catch {
    return [];
  }
}

export async function getPublicLocations(params?: {
  location_type?: string;
  popular_only?: boolean;
}): Promise<LocationOut[]> {
  try {
    return await apiFetch<LocationOut[]>("/public/locations", { params });
  } catch {
    return [];
  }
}

export async function getPublicLocationTree(): Promise<LocationTreeOut[]> {
  try {
    return await apiFetch<LocationTreeOut[]>("/public/locations/tree");
  } catch {
    return [];
  }
}

export async function getPublicAgents(featuredOnly = false): Promise<AgentOut[]> {
  try {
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
  } catch {
    return [];
  }
}

export async function getPublicAgentBySlug(slug: string): Promise<AgentOut | null> {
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
  } catch {
    return null;
  }
}

export async function getPublicPageBySlug(slug: string): Promise<PageOut | null> {
  try {
    return await apiFetch<PageOut>(`/public/pages/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export async function submitPublicInquiry(payload: InquiryCreatePublic): Promise<InquiryOut> {
  return apiFetch<InquiryOut>("/public/inquiries", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}
