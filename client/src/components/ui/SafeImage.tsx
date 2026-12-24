"use client";

import { useState } from "react";
import { resolveMediaUrl } from "@/lib/config";
import { cn } from "@/lib/format";
import { BuildingIcon } from "@/components/icons/Icons";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackLabel,
  priority = false,
  fit = "cover",
}: SafeImageProps) {
  const resolved = resolveMediaUrl(src);
  const [hasError, setHasError] = useState(false);

  if (!resolved || hasError) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-emerald-50/60 to-slate-200 text-slate-400",
          className
        )}
        role="img"
        aria-label={alt}
      >
        <BuildingIcon className="h-10 w-10 text-emerald-700/40" />
        {fallbackLabel ? (
          <span className="mt-2 px-3 text-center text-xs font-medium text-slate-500">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      onError={() => setHasError(true)}
      className={cn(fit === "contain" ? "object-contain" : "object-cover", className)}
    />
  );
}
