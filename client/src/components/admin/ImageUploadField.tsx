"use client";

import { useId, useState } from "react";
import { uploadAdminMedia } from "@/lib/api/admin";
import { SafeImage } from "@/components/ui/SafeImage";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  altText?: string;
  required?: boolean;
  accept?: string;
  helperText?: string;
  previewAspectClass?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  altText,
  required = false,
  accept = "image/*",
  helperText,
  previewAspectClass = "aspect-[16/9]",
}: ImageUploadFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const media = await uploadAdminMedia(
        file,
        folder,
        altText?.trim() || file.name
      );
      onChange(media.url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload image to Cloudinary."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
          {label}
          {required ? " *" : ""}
        </label>
        {value ? (
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              onChange("");
            }}
            className="text-[11px] font-bold text-rose-600 hover:underline"
          >
            Remove
          </button>
        ) : null}
      </div>

      {value ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <div className={`w-full bg-slate-100 ${previewAspectClass}`}>
            <SafeImage
              key={value}
              src={value}
              alt={altText || label}
              fit="contain"
              className="h-full w-full"
            />
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-[11px] text-slate-500" title={value}>
              {value}
            </span>
            <label
              htmlFor={inputId}
              className={`shrink-0 cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                uploading
                  ? "bg-slate-200 text-slate-500"
                  : "bg-slate-900 text-white hover:bg-emerald-700"
              }`}
            >
              {uploading ? "Uploading..." : "Replace"}
            </label>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
            uploading
              ? "border-emerald-400 bg-emerald-50/50 text-emerald-800"
              : "border-slate-300 bg-slate-50 text-slate-600 hover:border-emerald-500 hover:bg-emerald-50/30"
          }`}
        >
          <span className="text-xs font-bold text-slate-800">
            {uploading ? "Uploading to Cloudinary..." : "Upload Image from Computer"}
          </span>
          <span className="mt-1 text-[11px] text-slate-500">
            {helperText || "Uploads to Cloudinary and saves the public URL"}
          </span>
        </label>
      )}

      <input
        id={inputId}
        type="file"
        accept={accept}
        disabled={uploading}
        onChange={handleFileChange}
        className="hidden"
      />

      {uploadError ? (
        <p className="text-xs font-semibold text-rose-600">{uploadError}</p>
      ) : null}
    </div>
  );
}
