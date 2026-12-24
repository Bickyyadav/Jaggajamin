"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createAdminLocation,
  deleteAdminLocation,
  fetchAdminLocations,
  updateAdminLocation,
} from "@/lib/api/admin";
import type { LocationOut } from "@/types/api";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

const LOCATION_TYPES = ["Province", "District", "Municipality", "Area"] as const;

export default function AdminLocationsPage() {
  const { confirm, notify } = useAdminDialog();
  const [items, setItems] = useState<LocationOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<LocationOut | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [locationType, setLocationType] =
    useState<(typeof LOCATION_TYPES)[number]>("District");
  const [parentId, setParentId] = useState("");
  const [image, setImage] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [isPopular, setIsPopular] = useState(true);
  const [saving, setSaving] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminLocations()
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load locations.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const resetForm = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setLocationType("District");
    setParentId("");
    setImage("");
    setSortOrder("0");
    setIsActive(true);
    setIsPopular(true);
  };

  const startEdit = (loc: LocationOut) => {
    setEditing(loc);
    setName(loc.name);
    setSlug(loc.slug);
    setLocationType(loc.location_type as (typeof LOCATION_TYPES)[number]);
    setParentId(loc.parent_id || "");
    setImage(loc.image || "");
    setSortOrder(String(loc.sort_order));
    setIsActive(loc.is_active);
    setIsPopular(loc.is_popular);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || null,
        location_type: locationType,
        parent_id: parentId || null,
        image: image.trim() || null,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
        is_popular: isPopular,
      };
      if (editing) {
        await updateAdminLocation(editing.id, payload);
      } else {
        await createAdminLocation(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save location.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (loc: LocationOut) => {
    const ok = await confirm({
      title: "Delete Location",
      message: `Delete location "${loc.name}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    try {
      await deleteAdminLocation(loc.id);
      notify(`Deleted location "${loc.name}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete location.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Locations Manager</h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure hierarchical Provinces, Districts, Municipalities, Areas, and Popular Locations.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-slate-900">
            {editing ? `Edit Location: ${editing.name}` : "Add New Location"}
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Name *</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Type</label>
              <select
                value={locationType}
                onChange={(e) =>
                  setLocationType(e.target.value as (typeof LOCATION_TYPES)[number])
                }
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm"
              >
                {LOCATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Parent</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm"
              >
                <option value="">None (Root)</option>
                {items
                  .filter((l) => l.id !== editing?.id)
                  .map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated if empty"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>
          <ImageUploadField
            label="Location Image"
            value={image}
            onChange={setImage}
            folder="locations"
            altText={name || "Location image"}
          />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Order</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 self-end rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
              />
              <span>Popular</span>
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 self-end rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Active</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Update" : "Create"}
            </button>
            {editing ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:col-span-8">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Popular</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : (
                items.map((loc) => (
                  <tr key={loc.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{loc.name}</p>
                      <p className="text-xs text-slate-500">{loc.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                      {loc.location_type}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          loc.is_popular
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {loc.is_popular ? "Popular" : "Standard"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          loc.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {loc.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(loc)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(loc)}
                          className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
