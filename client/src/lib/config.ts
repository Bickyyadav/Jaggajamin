export const API_V1_PREFIX = "/api/v1";

export function getServerApiOrigin(): string {
  return (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_ORIGIN ||
    "http://127.0.0.1:8000"
  ).replace(/\/$/, "");
}

export function getClientApiBase(): string {
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN?.trim();
  if (origin) {
    return `${origin.replace(/\/$/, "")}${API_V1_PREFIX}`;
  }
  return API_V1_PREFIX;
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
}

export const PROPERTY_TYPES = [
  "House",
  "Land",
  "Hotel",
  "Apartment",
  "Commercial",
  "Office",
  "Shop",
  "Flat",
  "Villa",
] as const;

export const LISTING_TYPES = [
  { label: "Buy", value: "For Sale" },
  { label: "Rent", value: "For Rent" },
  { label: "Lease", value: "For Lease" },
] as const;

export const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Oldest First", value: "oldest" },
] as const;

export const PRICE_RANGE_PRESETS = [
  { label: "Any Price", min: "", max: "" },
  { label: "Under NPR 50 Lakh", min: "", max: "5000000" },
  { label: "NPR 50 Lakh – 1.5 Cr", min: "5000000", max: "15000000" },
  { label: "NPR 1.5 Cr – 3 Cr", min: "15000000", max: "30000000" },
  { label: "NPR 3 Cr – 6 Cr", min: "30000000", max: "60000000" },
  { label: "Above NPR 6 Cr", min: "60000000", max: "" },
] as const;
