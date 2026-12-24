import type { PropertyOut } from "@/types/api";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatNprPrice(
  rawPrice: string | number,
  currency = "NPR",
  listingType?: string
): string {
  const num = typeof rawPrice === "string" ? Number.parseFloat(rawPrice) : rawPrice;
  if (!Number.isFinite(num)) {
    return `${currency} ${rawPrice}`;
  }

  let formatted = "";
  if (currency.toUpperCase() === "NPR") {
    if (num >= 10_000_000) {
      const crore = num / 10_000_000;
      formatted = `NPR ${crore.toFixed(crore % 1 === 0 ? 0 : 2)} Cr`;
    } else if (num >= 100_000) {
      const lakh = num / 100_000;
      formatted = `NPR ${lakh.toFixed(lakh % 1 === 0 ? 0 : 2)} Lakh`;
    } else {
      formatted = `NPR ${new Intl.NumberFormat("en-NP", {
        maximumFractionDigits: 0,
      }).format(num)}`;
    }
  } else {
    formatted = `${currency} ${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(num)}`;
  }

  if (listingType === "For Rent") {
    return `${formatted}/mo`;
  }
  if (listingType === "For Lease") {
    return `${formatted}/yr`;
  }
  return formatted;
}

export function formatExactPrice(rawPrice: string | number, currency = "NPR"): string {
  const num = typeof rawPrice === "string" ? Number.parseFloat(rawPrice) : rawPrice;
  if (!Number.isFinite(num)) return `${currency} ${rawPrice}`;
  return `${currency} ${new Intl.NumberFormat("en-NP", {
    maximumFractionDigits: 0,
  }).format(num)}`;
}

export function formatPropertyArea(property: Pick<PropertyOut, "land_area" | "land_area_unit" | "built_area" | "built_area_unit">): string | null {
  if (property.land_area !== null && property.land_area !== undefined && Number(property.land_area) > 0) {
    const val = Number(property.land_area);
    const clean = Number.isInteger(val) ? String(val) : val.toFixed(2).replace(/\.?0+$/, "");
    return `${clean} ${property.land_area_unit || "Aana"}`.trim();
  }
  if (property.built_area !== null && property.built_area !== undefined && Number(property.built_area) > 0) {
    const val = Number(property.built_area);
    const clean = Number.isInteger(val) ? String(val) : val.toFixed(2).replace(/\.?0+$/, "");
    return `${clean} ${property.built_area_unit || "Sq. Ft."}`.trim();
  }
  return null;
}

export function formatPropertyLocation(
  property: Pick<PropertyOut, "area_name" | "municipality" | "district" | "province" | "address">
): string {
  const parts = [property.area_name, property.municipality, property.district].filter(
    (part): part is string => Boolean(part && part.trim())
  );
  if (parts.length > 0) {
    return Array.from(new Set(parts)).join(", ");
  }
  return property.address || property.province;
}

export function getPrimaryPropertyImage(property: Pick<PropertyOut, "images">): string | null {
  if (!property.images || property.images.length === 0) return null;
  const sorted = [...property.images].sort((a, b) => a.sort_order - b.sort_order);
  const primary = sorted.find((img) => img.is_primary) || sorted[0];
  return primary?.image_url || null;
}
