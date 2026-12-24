"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteAdminMedia,
  fetchAdminMedia,
  uploadAdminMedia,
} from "@/lib/api/admin";
import type { MediaOut } from "@/types/admin";
import { useAdminDialog } from "@/components/admin/AdminDialogContext";
import { SafeImage } from "@/components/ui/SafeImage";

export default function AdminMediaPage() {
  const { confirm, notify } = useAdminDialog();
  const [items, setItems] = useState<MediaOut[]>([]);
  const [folder, setFolder] = useState("general");
  const [altText, setAltText] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminMedia({ page: 1, page_size: 100 })
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load media library.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      await uploadAdminMedia(file, folder.trim() || "general", altText.trim() || undefined);
      setAltText("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleCopy = async (item: MediaOut) => {
    await navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Media Library</h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload images and copy URLs for banners, hotels, properties, categories, and locations.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Folder</label>
          <input
            type="text"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="hotels"
            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Alt Text (Optional)
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Boutique Hotel Lobby"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          />
        </div>
        <label className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800">
          <span>{uploading ? "Uploading..." : "+ Upload Image"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No uploaded media files yet. Upload an image above to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
            >
              <div className="aspect-[16/10] w-full bg-slate-100">
                <SafeImage
                  src={item.url}
                  alt={item.alt_text || item.file_name}
                  className="h-full w-full"
                />
              </div>
              <div className="p-3.5">
                <p className="truncate text-xs font-bold text-slate-900">
                  {item.file_name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {item.folder} • {(item.file_size / 1024).toFixed(1)} KB
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className="flex-1 rounded-lg bg-slate-900 py-1.5 text-xs font-bold text-white"
                  >
                    {copiedId === item.id ? "Copied!" : "Copy URL"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: "Delete Media File",
                        message: `Delete "${item.file_name}" from media storage?`,
                        confirmLabel: "Delete",
                      });
                      if (!ok) return;
                      try {
                        await deleteAdminMedia(item.id);
                        notify(`Deleted "${item.file_name}".`);
                        await load();
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Failed to delete media file."
                        );
                      }
                    }}
                    className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
