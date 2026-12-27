import { apiFetch } from "@/lib/api/client";

const ADMIN_CACHE_TTL_MS = 30_000;
const adminResponseCache = new Map<string, { data: unknown; ts: number }>();
const adminInFlight = new Map<string, Promise<unknown>>();

function buildCacheKey(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  if (!params) return path;
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return entries.length > 0 ? `${path}?${JSON.stringify(entries)}` : path;
}

async function cachedAdminGet<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>
): Promise<T> {
  const key = buildCacheKey(path, params);
  const now = Date.now();
  const cached = adminResponseCache.get(key);
  if (cached && now - cached.ts < ADMIN_CACHE_TTL_MS) {
    return cached.data as T;
  }

  const pending = adminInFlight.get(key);
  if (pending) {
    return pending as Promise<T>;
  }

  const req = apiFetch<T>(path, { params, retryOnUnauthorized: true })
    .then((data) => {
      adminResponseCache.set(key, { data, ts: Date.now() });
      return data;
    })
    .finally(() => {
      adminInFlight.delete(key);
    });

  adminInFlight.set(key, req);
  return req;
}

export function invalidateAdminCache(prefixes?: string[]): void {
  if (!prefixes || prefixes.length === 0) {
    adminResponseCache.clear();
    return;
  }
  for (const key of adminResponseCache.keys()) {
    if (prefixes.some((prefix) => key.startsWith(prefix))) {
      adminResponseCache.delete(key);
    }
  }
}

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
  request: Promise<T>,
  adminPrefixes?: string[]
): Promise<T> {
  const result = await request;
  invalidateAdminCache(adminPrefixes);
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
  return cachedAdminGet<DashboardStatsOut>("/admin/dashboard");
}

// Properties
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
  return cachedAdminGet<PaginatedResponse<PropertyOut>>("/admin/properties", params);
}

export async function fetchAdminProperty(id: string): Promise<PropertyOut> {
  return cachedAdminGet<PropertyOut>(`/admin/properties/${encodeURIComponent(id)}`);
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
    }),
    ["/admin/properties", "/admin/dashboard"]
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
  invalidateAdminCache(["/admin/properties", "/admin/dashboard"]);
  invalidatePublicCache(["properties", "homepage", `property:${updated.slug}`]);
  return updated;
}

export async function deleteAdminProperty(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["properties", "homepage"],
    apiFetch<MessageResponse>(`/admin/properties/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/properties", "/admin/dashboard"]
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
  invalidateAdminCache(["/admin/properties", "/admin/dashboard"]);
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
  invalidateAdminCache(["/admin/properties", "/admin/dashboard"]);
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
  return cachedAdminGet<CategoryOut[]>("/admin/categories");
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
    }),
    ["/admin/categories"]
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
    }),
    ["/admin/categories"]
  );
}

export async function deleteAdminCategory(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["categories", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/categories"]
  );
}

// Locations
export async function fetchAdminLocations(): Promise<LocationOut[]> {
  return cachedAdminGet<LocationOut[]>("/admin/locations");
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
    }),
    ["/admin/locations"]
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
    }),
    ["/admin/locations"]
  );
}

export async function deleteAdminLocation(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["locations", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/locations/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/locations"]
  );
}

// Agents
export async function fetchAdminAgents(): Promise<AgentOut[]> {
  return cachedAdminGet<AgentOut[]>("/admin/agents");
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
    }),
    ["/admin/agents", "/admin/dashboard"]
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
  invalidateAdminCache(["/admin/agents", "/admin/dashboard"]);
  invalidatePublicCache(["agents", "homepage", `agent:${updated.slug}`]);
  return updated;
}

export async function deleteAdminAgent(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["agents", "homepage"],
    apiFetch<MessageResponse>(`/admin/agents/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/agents", "/admin/dashboard"]
  );
}

// Inquiries
export async function fetchAdminInquiries(params?: {
  status?: string;
  assigned_agent_id?: string;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<InquiryOut>> {
  return cachedAdminGet<PaginatedResponse<InquiryOut>>("/admin/inquiries", params);
}

export async function updateAdminInquiryStatus(
  id: string,
  payload: { status: string; admin_notes?: string | null }
): Promise<InquiryOut> {
  const res = await apiFetch<InquiryOut>(
    `/admin/inquiries/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
      retryOnUnauthorized: true,
    }
  );
  invalidateAdminCache(["/admin/inquiries", "/admin/dashboard"]);
  return res;
}

export async function assignAdminInquiryAgent(
  id: string,
  assigned_agent_id: string | null
): Promise<InquiryOut> {
  const res = await apiFetch<InquiryOut>(
    `/admin/inquiries/${encodeURIComponent(id)}/assign`,
    {
      method: "PATCH",
      body: JSON.stringify({ assigned_agent_id }),
      retryOnUnauthorized: true,
    }
  );
  invalidateAdminCache(["/admin/inquiries", "/admin/dashboard"]);
  return res;
}

// Banners
export async function fetchAdminBanners(): Promise<BannerOut[]> {
  return cachedAdminGet<BannerOut[]>("/admin/banners");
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
    }),
    ["/admin/banners"]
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
    }),
    ["/admin/banners"]
  );
}

export async function deleteAdminBanner(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["banners", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/banners/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/banners"]
  );
}

// Homepage Sections
export async function fetchAdminHomepageSections(): Promise<HomepageSectionOut[]> {
  return cachedAdminGet<HomepageSectionOut[]>("/admin/homepage/sections");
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
    }),
    ["/admin/homepage"]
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
    ),
    ["/admin/homepage"]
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
    ),
    ["/admin/homepage"]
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
    }),
    ["/admin/homepage"]
  );
}

// Menus & Sidebar
export async function fetchAdminMenus(): Promise<MenuOut[]> {
  return cachedAdminGet<MenuOut[]>("/admin/menus");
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
    }),
    ["/admin/menus"]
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
    }),
    ["/admin/menus"]
  );
}

export async function deleteAdminMenu(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["menus", "homepage", "cms"],
    apiFetch<MessageResponse>(`/admin/menus/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/menus"]
  );
}

export async function fetchAdminSidebarItems(): Promise<SidebarItemOut[]> {
  return cachedAdminGet<SidebarItemOut[]>("/admin/sidebar");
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
    }),
    ["/admin/sidebar"]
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
    }),
    ["/admin/sidebar"]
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
    }),
    ["/admin/sidebar"]
  );
}

// Pages
export async function fetchAdminPages(): Promise<PageOut[]> {
  return cachedAdminGet<PageOut[]>("/admin/pages");
}

export async function createAdminPage(
  payload: PageMutationPayload
): Promise<PageOut> {
  const created = await apiFetch<PageOut>("/admin/pages", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
  invalidateAdminCache(["/admin/pages"]);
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
  invalidateAdminCache(["/admin/pages"]);
  invalidatePublicCache(["pages", "cms", `page:${updated.slug}`]);
  return updated;
}

export async function deleteAdminPage(id: string): Promise<MessageResponse> {
  return mutateAndRevalidate(
    ["pages", "cms"],
    apiFetch<MessageResponse>(`/admin/pages/${encodeURIComponent(id)}`, {
      method: "DELETE",
      retryOnUnauthorized: true,
    }),
    ["/admin/pages"]
  );
}

// Media
export async function fetchAdminMedia(params?: {
  folder?: string;
  page?: number;
  page_size?: number;
}): Promise<MediaOut[]> {
  return cachedAdminGet<MediaOut[]>("/admin/media", params);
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
  const res = await apiFetch<MediaOut>("/admin/media/upload", {
    method: "POST",
    body: form,
    retryOnUnauthorized: true,
  });
  invalidateAdminCache(["/admin/media"]);
  return res;
}

export async function deleteAdminMedia(id: string): Promise<MessageResponse> {
  const res = await apiFetch<MessageResponse>(`/admin/media/${encodeURIComponent(id)}`, {
    method: "DELETE",
    retryOnUnauthorized: true,
  });
  invalidateAdminCache(["/admin/media"]);
  return res;
}

// Site Settings
export async function fetchAdminSettings(): Promise<SiteSettingsOut> {
  return cachedAdminGet<SiteSettingsOut>("/admin/settings");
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
    }),
    ["/admin/settings"]
  );
}

// Users
export async function fetchAdminUsers(params?: {
  search?: string;
  role?: string;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<UserOut>> {
  return cachedAdminGet<PaginatedResponse<UserOut>>("/admin/users", params);
}

export async function createAdminUser(
  payload: UserCreateAdminPayload
): Promise<UserOut> {
  const res = await apiFetch<UserOut>("/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
  invalidateAdminCache(["/admin/users", "/admin/dashboard"]);
  return res;
}

export async function updateAdminUser(
  id: string,
  payload: UserUpdateAdminPayload
): Promise<UserOut> {
  const res = await apiFetch<UserOut>(`/admin/users/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
  invalidateAdminCache(["/admin/users", "/admin/dashboard"]);
  return res;
}
