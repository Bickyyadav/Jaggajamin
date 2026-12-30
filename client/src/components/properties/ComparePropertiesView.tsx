"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCompare } from "@/context/CompareContext";
import {
  cn,
  formatNprPrice,
  formatPropertyArea,
  formatPropertyLocation,
  getPrimaryPropertyImage,
} from "@/lib/format";
import type { PropertyOut } from "@/types/api";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

interface ComparePropertiesViewProps {
  properties: PropertyOut[];
  initialSlugA?: string;
  initialSlugB?: string;
}

export function ComparePropertiesView({
  properties,
  initialSlugA = "",
  initialSlugB = "",
}: ComparePropertiesViewProps) {
  const router = useRouter();
  const { items: contextItems } = useCompare();

  const [slugA, setSlugA] = useState(
    initialSlugA || contextItems[0]?.slug || properties[0]?.slug || ""
  );
  const [slugB, setSlugB] = useState(
    initialSlugB || contextItems[1]?.slug || properties[1]?.slug || ""
  );

  useEffect(() => {
    if (!initialSlugA && !initialSlugB && contextItems.length > 0) {
      if (contextItems[0]?.slug) setSlugA(contextItems[0].slug);
      if (contextItems[1]?.slug) setSlugB(contextItems[1].slug);
    }
  }, [initialSlugA, initialSlugB, contextItems]);

  const updateSelection = (nextA: string, nextB: string) => {
    setSlugA(nextA);
    setSlugB(nextB);
    const params = new URLSearchParams();
    if (nextA) params.set("a", nextA);
    if (nextB) params.set("b", nextB);
    const qs = params.toString();
    router.replace(qs ? `/compare?${qs}` : "/compare", { scroll: false });
  };

  const propA = properties.find((p) => p.slug === slugA) || null;
  const propB = properties.find((p) => p.slug === slugB) || null;

  const numPriceA = propA ? Number(propA.price) : NaN;
  const numPriceB = propB ? Number(propB.price) : NaN;
  const canComparePrice =
    propA &&
    propB &&
    propA.listing_type === propB.listing_type &&
    Number.isFinite(numPriceA) &&
    Number.isFinite(numPriceB) &&
    numPriceA !== numPriceB;
  const lowerPriceSide = canComparePrice
    ? numPriceA < numPriceB
      ? "A"
      : "B"
    : null;

  const specRows: Array<{
    label: string;
    valueA: string;
    valueB: string;
    highlight?: "A" | "B" | null;
  }> = [
    {
      label: "Asking Price",
      valueA: propA
        ? formatNprPrice(propA.price, propA.currency, propA.listing_type)
        : "—",
      valueB: propB
        ? formatNprPrice(propB.price, propB.currency, propB.listing_type)
        : "—",
      highlight: lowerPriceSide,
    },
    {
      label: "Listing Type",
      valueA: propA?.listing_type || "—",
      valueB: propB?.listing_type || "—",
    },
    {
      label: "Property Type",
      valueA: propA?.property_type || "—",
      valueB: propB?.property_type || "—",
    },
    {
      label: "Location",
      valueA: propA ? formatPropertyLocation(propA) : "—",
      valueB: propB ? formatPropertyLocation(propB) : "—",
    },
    {
      label: "Province / District",
      valueA: propA ? `${propA.province}, ${propA.district}` : "—",
      valueB: propB ? `${propB.province}, ${propB.district}` : "—",
    },
    {
      label: "Area",
      valueA: propA ? formatPropertyArea(propA) || "—" : "—",
      valueB: propB ? formatPropertyArea(propB) || "—" : "—",
    },
    {
      label: "Bedrooms",
      valueA: propA?.bedrooms != null ? String(propA.bedrooms) : "—",
      valueB: propB?.bedrooms != null ? String(propB.bedrooms) : "—",
    },
    {
      label: "Bathrooms",
      valueA: propA?.bathrooms != null ? String(propA.bathrooms) : "—",
      valueB: propB?.bathrooms != null ? String(propB.bathrooms) : "—",
    },
    {
      label: "Kitchens",
      valueA: propA?.kitchens != null ? String(propA.kitchens) : "—",
      valueB: propB?.kitchens != null ? String(propB.kitchens) : "—",
    },
    {
      label: "Parking Spaces",
      valueA: propA?.parking_spaces != null ? String(propA.parking_spaces) : "—",
      valueB: propB?.parking_spaces != null ? String(propB.parking_spaces) : "—",
    },
    {
      label: "Facing Direction",
      valueA: propA?.facing_direction || "—",
      valueB: propB?.facing_direction || "—",
    },
    {
      label: "Condition",
      valueA: propA?.property_condition || "—",
      valueB: propB?.property_condition || "—",
    },
    {
      label: "Furnishing",
      valueA: propA?.furnishing_status || "—",
      valueB: propB?.furnishing_status || "—",
    },
    {
      label: "Ownership Type",
      valueA: propA?.ownership_type || "—",
      valueB: propB?.ownership_type || "—",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E7E6E2] pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-mono text-[10.5px] font-bold tracking-[0.12em] text-rose-700 uppercase">
              A | B Side-by-Side Evaluation
            </span>
            <h1 className="font-display mt-2.5 text-2xl font-bold tracking-[-0.03em] text-[#18181B] sm:text-3xl">
              Compare Properties
            </h1>
            <p className="mt-1 text-sm text-[#52525B]">
              Select any two listings to evaluate price, location, area, and specifications side by side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateSelection(slugB, slugA)}
              disabled={!slugA && !slugB}
              className="rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] shadow-2xs transition-colors hover:border-[#1D352B] hover:bg-[#F7F6F2] disabled:opacity-40"
            >
              Swap A ↔ B
            </button>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D352B] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#152820]"
            >
              <span>Browse Listings</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Property A & B Selectors + Preview Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {[
            { label: "Property A", slug: slugA, prop: propA, side: "A" as const },
            { label: "Property B", slug: slugB, prop: propB, side: "B" as const },
          ].map(({ label, slug, prop, side }) => (
            <div
              key={side}
              className="flex flex-col rounded-2xl border border-[#E7E6E2] bg-white p-4 shadow-[0_14px_34px_-24px_rgba(24,24,27,0.22)]"
            >
              <label
                htmlFor={`compare-select-${side}`}
                className="mb-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#71717A] uppercase"
              >
                {label}
              </label>
              <select
                id={`compare-select-${side}`}
                value={slug}
                onChange={(e) =>
                  side === "A"
                    ? updateSelection(e.target.value, slugB)
                    : updateSelection(slugA, e.target.value)
                }
                className="h-10.5 w-full rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-xs font-semibold text-[#18181B] focus:border-[#1D352B] focus:bg-white focus:outline-none sm:text-sm"
              >
                <option value="">Choose a property...</option>
                {properties.map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.title} — {formatNprPrice(item.price, item.currency, item.listing_type)}
                  </option>
                ))}
              </select>

              {prop ? (
                <div className="mt-4 flex flex-1 flex-col">
                  <Link
                    href={`/properties/${prop.slug}`}
                    className="group relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#E7E5DF]"
                  >
                    <SafeImage
                      src={getPrimaryPropertyImage(prop)}
                      alt={prop.title}
                      fallbackLabel={prop.property_type}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#1D352B]/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white uppercase">
                      {prop.listing_type}
                    </span>
                    {prop.is_verified ? (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1D352B] uppercase shadow-xs">
                        <ShieldCheckIcon className="h-3 w-3" />
                        Verified
                      </span>
                    ) : null}
                  </Link>

                  <div className="mt-3 flex flex-1 flex-col justify-between">
                    <div>
                      <p className="font-display text-lg font-bold text-[#1D352B]">
                        {formatNprPrice(prop.price, prop.currency, prop.listing_type)}
                      </p>
                      <Link
                        href={`/properties/${prop.slug}`}
                        className="mt-0.5 block text-sm font-bold text-[#18181B] hover:text-[#047857]"
                      >
                        {prop.title}
                      </Link>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#71717A]">
                        <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{formatPropertyLocation(prop)}</span>
                      </p>
                    </div>

                    <Link
                      href={`/properties/${prop.slug}`}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                    >
                      <span>View Full Property</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#D4D4D8] bg-[#F7F6F2]/60 p-8 text-center text-xs text-[#71717A]">
                  Select a listing above to preview and compare.
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        {propA || propB ? (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#E7E6E2] bg-white shadow-[0_18px_40px_-28px_rgba(24,24,27,0.22)]">
            <div className="border-b border-[#ECEAE4] bg-[#FDFCF9] px-4 py-3.5 sm:px-6">
              <h2 className="font-display text-base font-bold text-[#18181B] sm:text-lg">
                Specifications &amp; Details Comparison
              </h2>
            </div>

            <div className="divide-y divide-[#F0EFEA]">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-2 gap-2 px-4 py-3 sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-6"
                >
                  <div className="col-span-2 text-[11px] font-bold tracking-[0.06em] text-[#71717A] uppercase sm:col-span-4">
                    {row.label}
                  </div>
                  <div
                    className={cn(
                      "col-span-1 text-xs font-semibold sm:col-span-4 sm:text-sm",
                      row.highlight === "A" ? "text-[#047857]" : "text-[#18181B]"
                    )}
                  >
                    <span>{row.valueA}</span>
                    {row.highlight === "A" ? (
                      <span className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircleIcon className="h-3 w-3" />
                        Lower
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={cn(
                      "col-span-1 text-xs font-semibold sm:col-span-4 sm:text-sm",
                      row.highlight === "B" ? "text-[#047857]" : "text-[#18181B]"
                    )}
                  >
                    <span>{row.valueB}</span>
                    {row.highlight === "B" ? (
                      <span className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircleIcon className="h-3 w-3" />
                        Lower
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
