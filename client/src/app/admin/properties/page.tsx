"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LISTING_TYPES, PROPERTY_TYPES } from "@/lib/config";
import { formatNprPrice, getPrimaryPropertyImage } from "@/lib/format";
import {
  deleteAdminProperty,
  fetchAdminAgents,
  fetchAdminCategories,
  fetchAdminLocations,
  fetchAdminProperties,
  updateAdminPropertyFeatured,
  updateAdminPropertyStatus,
} from "@/lib/api/admin";
import type {
  AgentOut,
  CategoryOut,
  LocationOut,
  PaginatedResponse,
  PropertyOut,
} from "@/types/api";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { PropertyEditorModal } from "@/components/admin/PropertyEditorModal";
import { SafeImage } from "@/components/ui/SafeImage";

const STATUS_OPTIONS = ["Draft", "Pending", "Published", "Rejected", "Archived"];

export default function AdminPropertiesPage() {
  const { confirm, notify } = useAdminDialog();
  const [data, setData] = useState<PaginatedResponse<PropertyOut> | null>(null);
  const [categories, setCategories] = useState<CategoryOut[]>([]);
  const [locations, setLocations] = useState<LocationOut[]>([]);
  const [agents, setAgents] = useState<AgentOut[]>([]);

  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [listingType, setListingType] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editorTarget, setEditorTarget] = useState<{
    open: boolean;
    property: PropertyOut | null;
  }>({ open: false, property: null });

  const [reloadTick, setReloadTick] = useState(0);

  const loadData = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAdminCategories(),
      fetchAdminLocations(),
      fetchAdminAgents(),
    ])
      .then(([catsRes, locsRes, agentsRes]) => {
        if (!cancelled) {
          setCategories(catsRes);
          setLocations(locsRes);
          setAgents(agentsRes);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminProperties({
      keyword: debouncedKeyword || undefined,
      property_type: propertyType || undefined,
      listing_type: listingType || undefined,
      status: statusFilter || undefined,
      page,
      page_size: 20,
    })
      .then((propsRes) => {
        if (!cancelled) {
          setData(propsRes);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load properties.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedKeyword, listingType, page, propertyType, reloadTick, statusFilter]);

  const handleQuickStatus = async (propId: string, nextStatus: string) => {
    try {
      const updated = await updateAdminPropertyStatus(propId, nextStatus);
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => (item.id === propId ? updated : item)),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleQuickFeatured = async (propId: string, nextFeatured: boolean) => {
    try {
      const updated = await updateAdminPropertyFeatured(propId, nextFeatured);
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => (item.id === propId ? updated : item)),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update featured flag.");
    }
  };

  const handleDelete = async (prop: PropertyOut) => {
    const ok = await confirm({
      title: "Archive / Delete Property",
      message: `Archive/delete "${prop.title}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    try {
      await deleteAdminProperty(prop.id);
      notify(`Removed "${prop.title}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete property.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Properties Manager
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, publish, feature, and manage photos for homes, flats, land, and commercial listings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditorTarget({ open: true, property: null })}
          className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
        >
          + Add Property
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          placeholder="Search title, area, address..."
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none lg:col-span-2"
        />
        <select
          value={propertyType}
          onChange={(e) => {
            setPropertyType(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
        >
          <option value="">All Property Types</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          value={listingType}
          onChange={(e) => {
            setListingType(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
        >
          <option value="">All Listing Types</option>
          {LISTING_TYPES.map((lt) => (
            <option key={lt.value} value={lt.value}>
              {lt.value}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3.5">Property</th>
                <th className="px-4 py-3.5">Type & Listing</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Featured</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Loading properties...
                  </td>
                </tr>
              ) : !data || data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No properties found matching your filters.
                  </td>
                </tr>
              ) : (
                data.items.map((prop) => {
                  const thumb = getPrimaryPropertyImage(prop);
                  return (
                    <tr key={prop.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            <SafeImage
                              src={thumb}
                              alt={prop.title}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-xs truncate font-bold text-slate-900">
                              {prop.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {prop.area_name ? `${prop.area_name}, ` : ""}
                              {prop.district}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-800">
                          {prop.property_type}
                        </span>
                        <p className="mt-1 text-slate-500">{prop.listing_type}</p>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                        {formatNprPrice(prop.price, prop.currency, prop.listing_type)}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={prop.status}
                          onChange={(e) => handleQuickStatus(prop.id, e.target.value)}
                          className="h-8.5 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickFeatured(prop.id, !prop.is_featured)
                          }
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            prop.is_featured
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {prop.is_featured ? "Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {prop.status === "Published" ? (
                            <Link
                              href={`/properties/${prop.slug}`}
                              target="_blank"
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                              View
                            </Link>
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              setEditorTarget({ open: true, property: prop })
                            }
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(prop)}
                            className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.meta.total_pages > 1 ? (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Page {data.meta.page} of {data.meta.total_pages} ({data.meta.total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= data.meta.total_pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {editorTarget.open ? (
        <PropertyEditorModal
          property={editorTarget.property}
          categories={categories}
          locations={locations}
          agents={agents}
          onClose={() => setEditorTarget({ open: false, property: null })}
          onSaved={() => {
            setEditorTarget({ open: false, property: null });
            void loadData();
          }}
        />
      ) : null}
    </div>
  );
}
