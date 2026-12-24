import type { MenuItemOut } from "@/types/api";

export interface NavLinkItem {
  id: string;
  label: string;
  url: string;
  openInNewTab?: boolean;
}

export const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { id: "home", label: "Home", url: "/" },
  { id: "properties", label: "Properties", url: "/properties" },
  { id: "buy", label: "Buy", url: "/properties?listing_type=For+Sale" },
  { id: "rent", label: "Rent", url: "/properties?listing_type=For+Rent" },
  { id: "land", label: "Land", url: "/properties?property_type=Land" },
  { id: "agents", label: "Agents", url: "/agents" },
  { id: "about", label: "About Us", url: "/about" },
  { id: "contact", label: "Contact Us", url: "/contact" },
];

export function mapMenuItemsToNavLinks(items?: MenuItemOut[]): NavLinkItem[] {
  if (!items || items.length === 0) return DEFAULT_NAV_LINKS;
  const visible = items
    .filter((item) => item.is_visible && !item.parent_id)
    .sort((a, b) => a.sort_order - b.sort_order);
  if (visible.length === 0) return DEFAULT_NAV_LINKS;
  return visible.map((item) => ({
    id: item.id,
    label: item.label,
    url: item.url,
    openInNewTab: item.open_in_new_tab,
  }));
}
