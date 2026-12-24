import type { InquiryOut, PropertyOut } from "@/types/api";

export interface PropertyStatItem {
  label: string;
  count: number;
}

export interface DashboardStatsOut {
  total_properties: number;
  published_properties: number;
  draft_properties: number;
  pending_properties: number;
  total_users: number;
  total_agents: number;
  total_inquiries: number;
  new_inquiries: number;
  recent_properties: PropertyOut[];
  recent_inquiries: InquiryOut[];
  property_stats_by_type: PropertyStatItem[];
  property_stats_by_listing_type: PropertyStatItem[];
}

export interface MediaOut {
  id: string;
  file_name: string;
  url: string;
  public_id?: string | null;
  mime_type: string;
  file_size: number;
  folder: string;
  alt_text?: string | null;
  uploaded_by?: string | null;
  created_at: string;
}

export interface PropertyImageInput {
  image_url: string;
  public_id?: string | null;
  alt_text?: string | null;
  is_primary?: boolean;
  sort_order?: number;
}

export interface PropertyMutationPayload {
  title: string;
  slug?: string | null;
  description: string;
  property_type: string;
  listing_type: string;
  price: string | number;
  currency: string;
  province: string;
  district: string;
  municipality: string;
  area_name?: string | null;
  address: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  kitchens?: number | null;
  parking_spaces?: number | null;
  land_area?: string | number | null;
  built_area?: string | number | null;
  land_area_unit?: string | null;
  built_area_unit?: string | null;
  property_condition?: string | null;
  furnishing_status?: string | null;
  facing_direction?: string | null;
  ownership_type?: string | null;
  is_featured: boolean;
  is_verified: boolean;
  status: string;
  category_id?: string | null;
  location_id?: string | null;
  agent_id?: string | null;
  images?: PropertyImageInput[];
}

export interface CategoryMutationPayload {
  name: string;
  slug?: string | null;
  description?: string | null;
  image?: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface LocationMutationPayload {
  name: string;
  slug?: string | null;
  location_type: "Province" | "District" | "Municipality" | "Area";
  parent_id?: string | null;
  image?: string | null;
  is_active: boolean;
  is_popular: boolean;
  sort_order: number;
}

export interface AgentMutationPayload {
  name: string;
  slug?: string | null;
  profile_image?: string | null;
  phone: string;
  email: string;
  bio?: string | null;
  designation?: string | null;
  social_links?: Record<string, string>;
  is_active: boolean;
  is_featured: boolean;
}

export interface BannerMutationPayload {
  title: string;
  subtitle?: string | null;
  description?: string | null;
  desktop_image: string;
  mobile_image?: string | null;
  button_text?: string | null;
  button_link?: string | null;
  is_active: boolean;
  sort_order: number;
  start_date?: string | null;
  end_date?: string | null;
}

export interface HomepageSectionMutationPayload {
  section_key: string;
  title: string;
  section_type: string;
  content_json: Record<string, unknown>;
  is_enabled: boolean;
  sort_order: number;
}

export interface MenuItemInput {
  id?: string;
  parent_id?: string | null;
  label: string;
  url: string;
  sort_order: number;
  is_visible: boolean;
  open_in_new_tab: boolean;
}

export interface MenuMutationPayload {
  name: string;
  slug?: string | null;
  location: "header" | "footer" | "mobile";
  is_active: boolean;
  items: MenuItemInput[];
}

export interface SidebarItemMutationPayload {
  title: string;
  description?: string | null;
  image?: string | null;
  link?: string | null;
  widget_type: string;
  position: "left" | "right";
  sort_order: number;
  is_visible: boolean;
}

export interface PageMutationPayload {
  title: string;
  slug?: string | null;
  content: string;
  meta_title?: string | null;
  meta_description?: string | null;
  status: "Draft" | "Published" | "Archived";
}

export interface SiteSettingsUpdatePayload {
  website_name?: string;
  tagline?: string | null;
  logo?: string | null;
  favicon?: string | null;
  contact_email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  social_links?: Record<string, string>;
  footer_content?: Record<string, unknown>;
  seo_defaults?: Record<string, unknown>;
  search_config?: Record<string, unknown>;
}

export interface UserCreateAdminPayload {
  full_name: string;
  email: string;
  phone?: string | null;
  password: string;
  is_active: boolean;
  is_verified: boolean;
  roles: string[];
}

export interface UserUpdateAdminPayload {
  full_name?: string;
  phone?: string | null;
  is_active?: boolean;
  is_verified?: boolean;
}
