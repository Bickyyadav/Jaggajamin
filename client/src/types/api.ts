export type PropertyType =
  | "House"
  | "Land"
  | "Apartment"
  | "Commercial"
  | "Office"
  | "Shop"
  | "Flat"
  | "Villa";

export type ListingType = "For Sale" | "For Rent" | "For Lease";

export type PropertySortBy =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "featured";

export type HomepageSectionType =
  | "hero_banner"
  | "search_properties"
  | "featured_properties"
  | "latest_properties"
  | "popular_locations"
  | "featured_agents"
  | "promotional_section"
  | "testimonials"
  | "about_section"
  | "cta_section"
  | "featured_categories";

export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface MessageResponse {
  message: string;
}

export interface CategoryOut {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface LocationOut {
  id: string;
  name: string;
  slug: string;
  location_type: string;
  parent_id?: string | null;
  image?: string | null;
  is_active: boolean;
  is_popular: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  property_count?: number;
}

export interface LocationTreeOut extends LocationOut {
  children: LocationTreeOut[];
}

export interface AgentOut {
  id: string;
  user_id?: string | null;
  name: string;
  slug: string;
  profile_image?: string | null;
  phone: string;
  email: string;
  bio?: string | null;
  designation?: string | null;
  social_links: Record<string, string>;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  active_listings_count?: number;
}

export interface PropertyImageOut {
  id: string;
  property_id: string;
  image_url: string;
  public_id?: string | null;
  alt_text?: string | null;
  is_primary: boolean;
  sort_order: number;
  created_at: string;
}

export interface PropertyOut {
  id: string;
  title: string;
  slug: string;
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
  published_at?: string | null;
  category_id?: string | null;
  location_id?: string | null;
  agent_id?: string | null;
  created_by?: string | null;
  category?: CategoryOut | null;
  location?: LocationOut | null;
  agent?: AgentOut | null;
  images: PropertyImageOut[];
  created_at: string;
  updated_at: string;
}

export interface BannerOut {
  id: string;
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
  created_at: string;
  updated_at: string;
}

export interface MenuItemOut {
  id: string;
  menu_id: string;
  parent_id?: string | null;
  label: string;
  url: string;
  sort_order: number;
  is_visible: boolean;
  open_in_new_tab: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuOut {
  id: string;
  name: string;
  slug: string;
  location: "header" | "footer" | "mobile" | string;
  is_active: boolean;
  items: MenuItemOut[];
  created_at: string;
  updated_at: string;
}

export interface SidebarItemOut {
  id: string;
  title: string;
  description?: string | null;
  image?: string | null;
  link?: string | null;
  widget_type: string;
  position: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSettingsOut {
  id: string;
  website_name: string;
  tagline?: string | null;
  logo?: string | null;
  favicon?: string | null;
  contact_email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  social_links: Record<string, string>;
  footer_content: {
    about_text?: string;
    copyright?: string;
    [key: string]: unknown;
  };
  seo_defaults: {
    meta_title?: string;
    meta_description?: string;
    [key: string]: unknown;
  };
  search_config: {
    show_keyword?: boolean;
    show_property_type?: boolean;
    show_listing_type?: boolean;
    show_location?: boolean;
    show_price_range?: boolean;
    [key: string]: unknown;
  };
  updated_at: string;
}

export interface HeroBannerContent {
  show_overlay?: boolean;
  autoplay_seconds?: number;
  max_slides?: number;
}

export interface SearchPropertiesContent {
  heading?: string | null;
  subheading?: string | null;
  placeholder?: string;
  show_property_type?: boolean;
  show_listing_type?: boolean;
  show_location?: boolean;
  show_price_range?: boolean;
}

export interface PropertyGridSectionContent {
  subtitle?: string | null;
  limit?: number;
  view_all_label?: string;
  view_all_link?: string;
}

export interface PopularLocationsContent {
  subtitle?: string | null;
  limit?: number;
}

export interface FeaturedAgentsContent {
  subtitle?: string | null;
  limit?: number;
}

export interface PromotionalSectionContent {
  heading: string;
  description?: string | null;
  image_url?: string | null;
  cta_text?: string | null;
  cta_link?: string | null;
  background_color?: string | null;
}

export interface PriceSnapshotItem {
  name: string;
  price: string;
  slug?: string;
}

export interface FeaturedCategoriesContent {
  subtitle?: string | null;
  price_snapshot?: PriceSnapshotItem[];
  recommended_property_ids?: string[];
  trending_property_ids?: string[];
}

export interface TestimonialItem {
  name: string;
  role?: string | null;
  quote: string;
  avatar?: string | null;
  rating: number;
}

export interface TestimonialsContent {
  subtitle?: string | null;
  items: TestimonialItem[];
}

export interface HomepageSectionOut {
  id: string;
  section_key: string;
  title: string;
  section_type: HomepageSectionType | string;
  content_json: Record<string, unknown>;
  is_enabled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PublicHomepageResponse {
  banners: BannerOut[];
  sections: HomepageSectionOut[];
  featured_properties: PropertyOut[];
  latest_properties: PropertyOut[];
  popular_locations: LocationOut[];
  categories: CategoryOut[];
  featured_agents: AgentOut[];
  menus: MenuOut[];
  site_settings?: SiteSettingsOut | null;
}

export interface PageOut {
  id: string;
  title: string;
  slug: string;
  content: string;
  meta_title?: string | null;
  meta_description?: string | null;
  status: string;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface InquiryCreatePublic {
  property_id?: string | null;
  assigned_agent_id?: string | null;
  customer_name: string;
  email: string;
  phone: string;
  message: string;
  inquiry_type:
  | "General"
  | "Property Inquiry"
  | "Schedule Visit"
  | "Callback"
  | "Agent Contact";
}

export interface InquiryOut {
  id: string;
  property_id?: string | null;
  user_id?: string | null;
  customer_name: string;
  email: string;
  phone: string;
  message: string;
  inquiry_type: string;
  status: string;
  assigned_agent_id?: string | null;
  admin_notes?: string | null;
  property?: {
    id: string;
    title: string;
    slug: string;
  } | null;
  assigned_agent?: {
    id: string;
    name: string;
    slug: string;
    phone: string;
    email: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface UserOut {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  profile_image?: string | null;
  is_active: boolean;
  is_verified: boolean;
  roles: string[];
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  message: string;
  user: UserOut;
  token_type: string;
}

export interface FavoriteOut {
  id: string;
  user_id: string;
  property_id: string;
  property: PropertyOut;
  created_at: string;
}

export interface PropertySearchFilters {
  keyword?: string;
  property_type?: string;
  listing_type?: string;
  province?: string;
  district?: string;
  municipality?: string;
  category_slug?: string;
  location_slug?: string;
  agent_id?: string;
  min_price?: string;
  max_price?: string;
  bedrooms?: string;
  bathrooms?: string;
  min_area?: string;
  max_area?: string;
  is_featured?: string;
  sort_by?: PropertySortBy;
  page?: number;
  page_size?: number;
}
