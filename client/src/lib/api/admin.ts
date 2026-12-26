import { apiFetch } from "@/lib/api/client";

function invalidatePublicCache(tags: string[]): void {
  if (typeof window === "undefined" || tags.length === 0) return;
  void fetch("/api/revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ tags }),
  }).catch(() => undefined);
}

async function mutateAndRevalidate<T>(
  tags: string[],
  request: Promise<T>
): Promise<T> {
  const result = await request;
  invalidatePublicCache(tags);
  return result;
}
import type {
  AgentMutationPayload,
  BannerMutationPayload,
  CategoryMutationPayload,
  DashboardStatsOut,
  HomepageSectionMutationPayload,
  LocationMutationPayload,
  MediaOut,
  MenuMutationPayload,
  PageMutationPayload,
  PropertyImageInput,
  PropertyMutationPayload,
  SidebarItemMutationPayload,
  SiteSettingsUpdatePayload,
  UserCreateAdminPayload,
  UserUpdateAdminPayload,
} from "@/types/admin";
import type {
  AgentOut,
  AuthResponse,
  BannerOut,
  CategoryOut,
  HomepageSectionOut,
  InquiryOut,
  LocationOut,
  MenuOut,
  MessageResponse,
  PageOut,
  PaginatedResponse,
  PropertyImageOut,
  PropertyOut,
  SidebarItemOut,
  SiteSettingsOut,
  UserOut,
} from "@/types/api";

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminDashboard(): Promise<DashboardStatsOut> {
  return apiFetch<DashboardStatsOut>("/admin/dashboard", {
    retryOnUnauthorized: true,
  });
}

// Properties & Hotels
export async function fetchAdminProperties(params?: {
  keyword?: string;
  status?: string;
  property_type?: string;
  listing_type?: string;
  is_featured?: boolean;
  sort_by?: string;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<PropertyOut>> {
  return apiFetch<PaginatedResponse<PropertyOut>>("/admin/properties", {
    params,
    retryOnUnauthorized: true,
  });
}

export async function fetchAdminProperty(id: string): Promise<PropertyOut> {
  return apiFetch<PropertyOut>(`/admin/properties/${encodeURIComponent(id)}`, {
    retryOnUnauthorized: true,
  });
}

export async function createAdminProperty(
  payload: PropertyMutationPayload
): Promise<PropertyOut> {
  return mutateAndRevalidate(
    ["properties", "homepage"],
    apiFetch<PropertyOut>("/admin/properties", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminProperty(
  id: string,
  payload: Partial<PropertyMutationPayload>
): Promise<PropertyOut> {
  const updated = await apiFetch<PropertyOut>(
    `/admin/properties/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    }
  );
  invalidatePublicCache(["properties", "homepage", `property:${updated.slug}`]);
  return updated;
}

export async function deleteAdminProperty(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["properties", "homepage"],
    apiFetch<MessageResponse>(`/admin/properties/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminPropertyStatus(
  id: string,
  status: string
): Promise<PropertyOut> {
  const updated = await apiFetch<PropertyOut>(
    `/admin/properties/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
      retryOnUnauthorized: true,
    }
  );
  invalidatePublicCache(["properties", "homepage", `property:${updated.slug}`]);
  return updated;
}

export async function updateAdminPropertyFeatured(
  id: string,
  is_featured: boolean
): Promise<PropertyOut> {
  const updated = await apiFetch<PropertyOut>(
    `/admin/properties/${encodeURIComponent(id)}/featured`,
    {
      method: "PATCH",
      body: JSON.stringify({ is_featured }),
      retryOnUnauthorized: true,
    }
  );
  invalidatePublicCache(["properties", "homepage", `property:${updated.slug}`]);
  return updated;
}

export async function uploadAdminPropertyImages(
  propertyId: string,
  files: File[],
  altText?: string
): Promise<PropertyImageOut[]> {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  if (altText) {
    form.append("alt_text", altText);
  }
  return apiFetch<PropertyImageOut[]>(
    `/admin/properties/${encodeURIComponent(propertyId)}/images/upload`,
    {
      method: "POST",
      body: form,
      retryOnUnauthorized: true,
    }
  );
}

export async function addAdminPropertyImageUrl(
  propertyId: string,
  payload: PropertyImageInput
): Promise<PropertyImageOut> {
  return apiFetch<PropertyImageOut>(
    `/admin/properties/${encodeURIComponent(propertyId)}/images`,
    {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    }
  );
}

export async function updateAdminPropertyImage(
  propertyId: string,
  imageId: string,
  payload: { alt_text?: string; is_primary?: boolean; sort_order?: number }
): Promise<PropertyImageOut> {
  return apiFetch<PropertyImageOut>(
    `/admin/properties/${encodeURIComponent(propertyId)}/images/${encodeURIComponent(imageId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    }
  );
}

export async function reorderAdminPropertyImages(
  propertyId: string,
  imageIds: string[]
): Promise<PropertyImageOut[]> {
  return apiFetch<PropertyImageOut[]>(
    `/admin/properties/${encodeURIComponent(propertyId)}/images/reorder`,
    {
      method: "PATCH",
      body: JSON.stringify({ image_ids: imageIds }),
      retryOnUnauthorized: true,
    }
  );
}

export async function deleteAdminPropertyImage(
  propertyId: string,
  imageId: string
): Promise<MessageResponse> {
  return apiFetch<MessageResponse>(
    `/admin/properties/${encodeURIComponent(propertyId)}/images/${encodeURIComponent(imageId)}`,
    {
      method: "DELETE",
      retryOnUnauthorized: true,
    }
  );
}

// Categories
export async function fetchAdminCategories(): Promise<CategoryOut[]> {
  return apiFetch<CategoryOut[]>("/admin/categories", { retryOnUnauthorized: true });
}

export async function createAdminCategory(
  payload: CategoryMutationPayload
): Promise<CategoryOut> {
  return mutateAndRevalidate(
    ["categories", "homepage", "cms"],
    apiFetch<CategoryOut>("/admin/categories", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminCategory(
  id: string,
  payload: Partial<CategoryMutationPayload>
): Promise<CategoryOut> {
  return mutateAndRevalidate(
    ["categories", "homepage", "cms"],
    apiFetch<CategoryOut>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function deleteAdminCategory(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["categories", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

// Locations
export async function fetchAdminLocations(): Promise<LocationOut[]> {
  return apiFetch<LocationOut[]>("/admin/locations", { retryOnUnauthorized: true });
}

export async function createAdminLocation(
  payload: LocationMutationPayload
): Promise<LocationOut> {
  return mutateAndRevalidate(
    ["locations", "homepage", "cms"],
    apiFetch<LocationOut>("/admin/locations", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminLocation(
  id: string,
  payload: Partial<LocationMutationPayload>
): Promise<LocationOut> {
  return mutateAndRevalidate(
    ["locations", "homepage", "cms"],
    apiFetch<LocationOut>(`/admin/locations/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function deleteAdminLocation(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["locations", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/locations/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

// Agents
export async function fetchAdminAgents(): Promise<AgentOut[]> {
  return apiFetch<AgentOut[]>("/admin/agents", { retryOnUnauthorized: true });
}

export async function createAdminAgent(
  payload: AgentMutationPayload
): Promise<AgentOut> {
  return mutateAndRevalidate(
    ["agents", "homepage"],
    apiFetch<AgentOut>("/admin/agents", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminAgent(
  id: string,
  payload: Partial<AgentMutationPayload>
): Promise<AgentOut> {
  const updated = await apiFetch<AgentOut>(
    `/admin/agents/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    }
  );
  invalidatePublicCache(["agents", "homepage", `agent:${updated.slug}`]);
  return updated;
}

export async function deleteAdminAgent(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["agents", "homepage"],
    apiFetch<MessageResponse>(`/admin/agents/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

// Inquiries
export async function fetchAdminInquiries(params?: {
  status?: string;
  assigned_agent_id?: string;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<InquiryOut>> {
  return apiFetch<PaginatedResponse<InquiryOut>>("/admin/inquiries", {
    params,
    retryOnUnauthorized: true,
  });
}

export async function updateAdminInquiryStatus(
  id: string,
  payload: { status: string; admin_notes?: string | null }
): Promise<InquiryOut> {
  return apiFetch<InquiryOut>(`/admin/inquiries/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}

export async function assignAdminInquiryAgent(
  id: string,
  assigned_agent_id: string | null
): Promise<InquiryOut> {
  return apiFetch<InquiryOut>(`/admin/inquiries/${encodeURIComponent(id)}/assign`, {
    method: "PATCH",
    body: JSON.stringify({ assigned_agent_id }),
    retryOnUnauthorized: true,
  });
}

// Banners
export async function fetchAdminBanners(): Promise<BannerOut[]> {
  return apiFetch<BannerOut[]>("/admin/banners", { retryOnUnauthorized: true });
}

export async function createAdminBanner(
  payload: BannerMutationPayload
): Promise<BannerOut> {
  return mutateAndRevalidate(
    ["banners", "homepage", "cms"],
    apiFetch<BannerOut>("/admin/banners", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminBanner(
  id: string,
  payload: Partial<BannerMutationPayload>
): Promise<BannerOut> {
  return mutateAndRevalidate(
    ["banners", "homepage", "cms"],
    apiFetch<BannerOut>(`/admin/banners/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function deleteAdminBanner(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["banners", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/banners/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

// Homepage Sections
export async function fetchAdminHomepageSections(): Promise<HomepageSectionOut[]> {
  return apiFetch<HomepageSectionOut[]>("/admin/homepage/sections", {
    retryOnUnauthorized: true,
  });
}

export async function createAdminHomepageSection(
  payload: HomepageSectionMutationPayload
): Promise<HomepageSectionOut> {
  return mutateAndRevalidate(
    ["homepage", "cms"],
    apiFetch<HomepageSectionOut>("/admin/homepage/sections", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminHomepageSection(
  id: string,
  payload: Partial<HomepageSectionMutationPayload>
): Promise<HomepageSectionOut> {
  return mutateAndRevalidate(
    ["homepage", "cms"],
    apiFetch<HomepageSectionOut>(
      `/admin/homepage/sections/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
        retryOnUnauthorized: true,
      }
    )
  );
}

export async function deleteAdminHomepageSection(
  id: string
): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["homepage", "cms"],
    apiFetch<MessageResponse>(
      `/admin/homepage/sections/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        retryOnUnauthorized: true,
      }
    )
  );
}

export async function reorderAdminHomepageSections(
  sections: Array<{ id: string; sort_order: number }>
): Promise<HomepageSectionOut[]> {
  return mutateAndRevalidate(
    ["homepage", "cms"],
    apiFetch<HomepageSectionOut[]>("/admin/homepage/sections/reorder", {
      method: "PATCH",
      body: JSON.stringify({ sections }),
      retryOnUnauthorized: true,
    })
  );
}

// Menus & Sidebar
export async function fetchAdminMenus(): Promise<MenuOut[]> {
  return apiFetch<MenuOut[]>("/admin/menus", { retryOnUnauthorized: true });
}

export async function createAdminMenu(
  payload: MenuMutationPayload
): Promise<MenuOut> {
  return mutateAndRevalidate(
    ["menus", "homepage", "cms"],
    apiFetch<MenuOut>("/admin/menus", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminMenu(
  id: string,
  payload: Partial<MenuMutationPayload>
): Promise<MenuOut> {
  return mutateAndRevalidate(
    ["menus", "homepage", "cms"],
    apiFetch<MenuOut>(`/admin/menus/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function deleteAdminMenu(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["menus", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/menus/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

export async function fetchAdminSidebarItems(): Promise<SidebarItemOut[]> {
  return apiFetch<SidebarItemOut[]>("/admin/sidebar", { retryOnUnauthorized: true });
}

export async function createAdminSidebarItem(
  payload: SidebarItemMutationPayload
): Promise<SidebarItemOut> {
  return mutateAndRevalidate(
    ["sidebar", "cms"],
    apiFetch<SidebarItemOut>("/admin/sidebar", {
      method: "POST",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function updateAdminSidebarItem(
  id: string,
  payload: Partial<SidebarItemMutationPayload>
): Promise<SidebarItemOut> {
  return mutateAndRevalidate(
    ["sidebar", "cms"],
    apiFetch<SidebarItemOut>(`/admin/sidebar/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

export async function deleteAdminSidebarItem(
  id: string
): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["sidebar", "cms"],
    apiFetch<MessageResponse>(`/admin/sidebar/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

// Pages
export async function fetchAdminPages(): Promise<PageOut[]> {
  return apiFetch<PageOut[]>("/admin/pages", { retryOnUnauthorized: true });
}

export async function createAdminPage(
  payload: PageMutationPayload
): Promise<PageOut> {
  const created = await apiFetch<PageOut>("/admin/pages", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
  invalidatePublicCache(["pages", "cms", `page:${created.slug}`]);
  return created;
}

export async function updateAdminPage(
  id: string,
  payload: Partial<PageMutationPayload>
): Promise<PageOut> {
  const updated = await apiFetch<PageOut>(
    `/admin/pages/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    }
  );
  invalidatePublicCache(["pages", "cms", `page:${updated.slug}`]);
  return updated;
}

export async function deleteAdminPage(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["pages", "cms"],
    apiFetch<MessageResponse>(`/admin/pages/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    })
  );
}

// Media
export async function fetchAdminMedia(params?: {
  folder?: string;
  page?: number;
  page_size?: number;
}): Promise<MediaOut[]> {
  return apiFetch<MediaOut[]>("/admin/media", {
    params,
    retryOnUnauthorized: true,
  });
}

export async function uploadAdminMedia(
  file: File,
  folder = "general",
  altText?: string
): Promise<MediaOut> {
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  if (altText) form.append("alt_text", altText);
  return apiFetch<MediaOut>("/admin/media/upload", {
    method: "POST",
    body: form,
    retryOnUnauthorized: true,
  });
}

export async function deleteAdminMedia(id: string): Promise<MessageResponse> {
  return apiFetch<MessageResponse>(`/admin/media/${encodeURIComponent(id)}`, {
    method: "DELETE",
    retryOnUnauthorized: true,
  });
}

// Site Settings
export async function fetchAdminSettings(): Promise<SiteSettingsOut> {
  return apiFetch<SiteSettingsOut>("/admin/settings", { retryOnUnauthorized: true });
}

export async function updateAdminSettings(
  payload: SiteSettingsUpdatePayload
): Promise<SiteSettingsOut> {
  return mutateAndRevalidate(
    ["site-settings", "homepage", "cms"],
    apiFetch<SiteSettingsOut>("/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    })
  );
}

// Users
export async function fetchAdminUsers(params?: {
  search?: string;
  role?: string;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<UserOut>> {
  return apiFetch<PaginatedResponse<UserOut>>("/admin/users", {
    params,
    retryOnUnauthorized: true,
  });
}

export async function createAdminUser(
  payload: UserCreateAdminPayload
): Promise<UserOut> {
  return apiFetch<UserOut>("/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}

export async function updateAdminUser(
  id: string,
  payload: UserUpdateAdminPayload
): Promise<UserOut> {
  return apiFetch<UserOut>(`/admin/users/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}
