"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createAdminBanner,
  deleteAdminBanner,
  fetchAdminBanners,
  updateAdminBanner,
} from "@/lib/api/admin";
import type { BannerOut } from "@/types/api";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { SafeImage } from "@/components/ui/SafeImage";

export default function AdminBannersPage() {
  const { confirm, notify } = useAdminDialog();
  const [items, setItems] = useState<BannerOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<BannerOut | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [desktopImage, setDesktopImage] = useState("");
  const [mobileImage, setMobileImage] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonLink, setButtonLink] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminBanners()
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load banners.");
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
    setTitle("");
    setSubtitle("");
    setDescription("");
    setDesktopImage("");
    setMobileImage("");
    setButtonText("");
    setButtonLink("");
    setSortOrder("1");
    setIsActive(true);
  };

  const startEdit = (banner: BannerOut) => {
    setEditing(banner);
    setTitle(banner.title);
    setSubtitle(banner.subtitle || "");
    setDescription(banner.description || "");
    setDesktopImage(banner.desktop_image);
    setMobileImage(banner.mobile_image || "");
    setButtonText(banner.button_text || "");
    setButtonLink(banner.button_link || "");
    setSortOrder(String(banner.sort_order));
    setIsActive(banner.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!desktopImage.trim()) {
      setError("Please upload a desktop banner image.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim() || null,
        desktop_image: desktopImage.trim(),
        mobile_image: mobileImage.trim() || null,
        button_text: buttonText.trim() || null,
        button_link: buttonLink.trim() || null,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
      };
      if (editing) {
        await updateAdminBanner(editing.id, payload);
      } else {
        await createAdminBanner(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save banner.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (banner: BannerOut) => {
    const ok = await confirm({
      title: "Delete Banner",
      message: `Are you sure you want to delete banner "${banner.title}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    try {
      await deleteAdminBanner(banner.id);
      notify(`Deleted banner "${banner.title}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete banner.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Hero Banners</h1>
        <p className="mt-1 text-sm text-slate-600">
          Edit homepage hero background images, headings, subtitles, and CTA buttons.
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
          className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5"
        >
          <h2 className="text-base font-bold text-slate-900">
            {editing ? `Edit Banner` : "Create Hero Banner"}
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
            <input
              type="text"
              required
              minLength={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
            />
          </div>
          <ImageUploadField
            label="Desktop Image"
            value={desktopImage}
            onChange={setDesktopImage}
            folder="banners"
            altText={title || "Desktop banner"}
            required
          />
          <ImageUploadField
            label="Mobile Image"
            value={mobileImage}
            onChange={setMobileImage}
            folder="banners"
            altText={title || "Mobile banner"}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Button Text
              </label>
              <input
                type="text"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                placeholder="Explore Properties"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Button Link
              </label>
              <input
                type="text"
                value={buttonLink}
                onChange={(e) => setButtonLink(e.target.value)}
                placeholder="/properties?property_type=Land"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Sort Order</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold">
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
              {saving ? "Saving..." : editing ? "Update Banner" : "Create Banner"}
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

        <div className="space-y-4 lg:col-span-7">
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl bg-white" />
          ) : (
            items.map((banner) => (
              <div
                key={banner.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
              >
                <div className="aspect-[16/7] w-full bg-slate-950/90">
                  <SafeImage
                    src={banner.desktop_image}
                    alt={banner.title}
                    fit="contain"
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">{banner.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          banner.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {banner.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    {banner.subtitle ? (
                      <p className="mt-0.5 text-xs text-slate-500">{banner.subtitle}</p>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(banner)}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(banner)}
                      className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
