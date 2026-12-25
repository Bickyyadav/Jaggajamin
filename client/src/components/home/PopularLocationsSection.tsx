"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LocationOut, PopularLocationsContent } from "@/types/api";
import { ArrowRightIcon, MapPinIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface PopularLocationsSectionProps {
  title?: string;
  locations: LocationOut[];
  config?: PopularLocationsContent;
}

const MOBILE_STICKY_TOP_PX = 68;

export function PopularLocationsSection({
  title = "Popular Locations",
  locations,
  config,
}: PopularLocationsSectionProps) {
  const limit = config?.limit ?? 8;
  const items = locations.slice(0, limit);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [mobileState, setMobileState] = useState<{
    isMobile: boolean;
    wrapperHeight: number | null;
    translateX: number;
    progress: number;
  }>({
    isMobile: false,
    wrapperHeight: null,
    translateX: 0,
    progress: 0,
  });

  useEffect(() => {
    if (items.length === 0) return;

    const desktopMedia = window.matchMedia("(min-width: 640px)");
    let rafId = 0;

    const measureAndSync = () => {
      if (desktopMedia.matches) {
        setMobileState((prev) =>
          prev.isMobile || prev.wrapperHeight !== null || prev.translateX !== 0
            ? { isMobile: false, wrapperHeight: null, translateX: 0, progress: 0 }
            : prev
        );
        return;
      }

      const wrapper = wrapperRef.current;
      const sticky = stickyRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!wrapper || !sticky || !viewport || !track) return;

      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);
      const stickyHeight = sticky.offsetHeight;
      const runway = maxShift > 0 ? Math.max(240, Math.round(maxShift * 0.75)) : 0;
      const nextWrapperHeight = runway > 0 ? stickyHeight + runway : null;

      let nextTranslateX = 0;
      let nextProgress = 0;
      if (maxShift > 0 && nextWrapperHeight !== null) {
        const rect = wrapper.getBoundingClientRect();
        const scrollableDistance = Math.max(1, nextWrapperHeight - stickyHeight);
        const scrolledIntoSection = MOBILE_STICKY_TOP_PX - rect.top;
        nextProgress = Math.min(1, Math.max(0, scrolledIntoSection / scrollableDistance));
        nextTranslateX = nextProgress * maxShift;
      }

      setMobileState({
        isMobile: true,
        wrapperHeight: nextWrapperHeight,
        translateX: nextTranslateX,
        progress: nextProgress,
      });
    };

    const scheduleSync = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measureAndSync);
    };

    measureAndSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    desktopMedia.addEventListener("change", scheduleSync);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      desktopMedia.removeEventListener("change", scheduleSync);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  const activeIdx = Math.min(
    items.length - 1,
    Math.floor(mobileState.progress * items.length)
  );

  return (
    <div
      ref={wrapperRef}
      style={
        mobileState.isMobile && mobileState.wrapperHeight !== null
          ? { height: `${mobileState.wrapperHeight}px` }
          : undefined
      }
      className="relative bg-slate-50 sm:!h-auto"
    >
      <section
        ref={stickyRef}
        className="sticky top-17 bg-slate-50 py-6 sm:static sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Explore Neighborhoods"
            title={title}
            subtitle={
              config?.subtitle ||
              "Discover high-demand residential and commercial hubs across Nepal."
            }
            actionLabel="Explore All Locations"
            actionHref="/properties"
          />

          <div
            ref={viewportRef}
            className="mt-5 overflow-hidden sm:mt-10 sm:overflow-visible"
          >
            <div
              ref={trackRef}
              style={
                mobileState.isMobile
                  ? { transform: `translate3d(-${mobileState.translateX}px, 0, 0)` }
                  : undefined
              }
              className="flex w-max gap-4 will-change-transform sm:grid sm:w-auto sm:grid-cols-2 sm:gap-5 sm:!transform-none sm:will-change-auto lg:grid-cols-4"
            >
              {items.map((loc) => {
                const count = loc.property_count ?? 0;
                return (
                  <Link
                    key={loc.id}
                    href={`/properties?location_slug=${encodeURIComponent(loc.slug)}`}
                    className="group relative w-[78vw] max-w-[300px] shrink-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_6px_24px_-8px_rgba(15,23,42,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/70 hover:shadow-[0_22px_44px_-14px_rgba(6,78,59,0.2)] sm:w-auto sm:max-w-none sm:shrink"
                  >
                    <div className="relative aspect-[5/4] w-full overflow-hidden bg-slate-200 sm:aspect-[4/3]">
                      <SafeImage
                        src={loc.image}
                        alt={loc.name}
                        fallbackLabel={loc.location_type}
                        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                      <span className="absolute top-3.5 left-3.5 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold tracking-wide text-slate-800 shadow-sm backdrop-blur-md">
                        {loc.location_type}
                      </span>

                      <div className="absolute inset-x-0 bottom-0 p-4.5 text-white">
                        <div className="flex items-end justify-between gap-2">
                          <div>
                            <h3 className="flex items-center gap-1.5 text-lg font-extrabold tracking-tight">
                              <MapPinIcon className="h-4 w-4 text-emerald-400" />
                              <span>{loc.name}</span>
                            </h3>
                            <p className="mt-0.5 text-xs font-medium text-slate-200/95">
                              {count} {count === 1 ? "Property" : "Properties"} Available
                            </p>
                          </div>
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-all group-hover:border-emerald-500 group-hover:bg-emerald-600">
                            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {mobileState.isMobile && mobileState.wrapperHeight !== null ? (
            <div className="mt-5 space-y-3 sm:hidden">
              <div className="flex flex-wrap items-center gap-1.5">
                {items.map((loc, idx) => (
                  <Link
                    key={`pill-${loc.id}`}
                    href={`/properties?location_slug=${encodeURIComponent(loc.slug)}`}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      idx === activeIdx
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {loc.name}
                  </Link>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    style={{ width: `${Math.max(15, mobileState.progress * 100)}%` }}
                    className="h-full rounded-full bg-emerald-600 transition-[width] duration-75"
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  {activeIdx + 1} / {items.length}
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
