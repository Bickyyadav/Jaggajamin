"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { resolveMediaUrl } from "@/lib/config";
import { cn } from "@/lib/format";
import type { SiteSettingsOut } from "@/types/api";
import type { NavLinkItem } from "@/lib/navigation";
import {
  CloseIcon,
  HeartIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
  SearchIcon,
} from "@/components/icons/Icons";

interface HeaderClientProps {
  siteSettings?: SiteSettingsOut | null;
  desktopLinks: NavLinkItem[];
  mobileLinks: NavLinkItem[];
}

export function HeaderClient({
  siteSettings,
  desktopLinks,
  mobileLinks,
}: HeaderClientProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, favoriteIds, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = siteSettings?.website_name || "JaggaJamin Nepal";
  const logoUrl = resolveMediaUrl(siteSettings?.logo);
  const phone = siteSettings?.phone;

  const isActiveLink = (url: string) => {
    if (url === "/") return pathname === "/";
    const [base, queryString] = url.split("?");
    if (queryString) {
      if (pathname !== base) return false;
      const targetParams = new URLSearchParams(queryString);
      for (const [k, v] of targetParams.entries()) {
        if (searchParams.get(k) !== v) return false;
      }
      return true;
    }
    if (base === "/properties") {
      return (
        pathname === "/properties" &&
        !searchParams.get("listing_type") &&
        !searchParams.get("property_type")
      );
    }
    return pathname === base || (base !== "/" && pathname.startsWith(`${base}/`));
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.refresh();
  };

  const userInitial = user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U";
  const isAdmin = Boolean(user?.roles?.includes("admin"));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/75 bg-white/88 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.12)] backdrop-blur-xl">
      {/* Subtle Top Accent Bar */}
      {(phone || siteSettings?.tagline || siteSettings?.contact_email) && (
        <div className="hidden border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-[11px] text-slate-300 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
            <p className="flex items-center gap-2 truncate font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span>{siteSettings?.tagline || "Trusted Real Estate & Land Marketplace"}</span>
            </p>
            <div className="flex items-center gap-5">
              {phone ? (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-200 transition-colors hover:text-emerald-300"
                >
                  <PhoneIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{phone}</span>
                </a>
              ) : null}
              {siteSettings?.contact_email ? (
                <a
                  href={`mailto:${siteSettings.contact_email}`}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-300 transition-colors hover:text-emerald-300"
                >
                  <MailIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{siteSettings.contact_email}</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Main Nav Bar */}
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 text-slate-900 focus:outline-none"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={brandName}
              className="h-9.5 w-auto max-w-[150px] object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/logo.png"
              alt={brandName}
              className="h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          )}
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-slate-950 sm:text-[17px]">
              {brandName}
            </span>
            <span className="mt-1 text-[10px] font-bold tracking-[0.16em] text-emerald-700 uppercase">
              Verified Properties
            </span>
          </div>
        </Link>

        {/* Centered Pill Navigation Rail */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 rounded-full border border-slate-200/90 bg-gradient-to-b from-white via-slate-50/95 to-slate-100/90 p-1.5 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md lg:flex"
        >
          {desktopLinks.map((item) => {
            const active = isActiveLink(item.url);
            return (
              <Link
                key={item.id}
                href={item.url}
                target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                className={cn(
                  "group relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-all duration-200 xl:px-4",
                  active
                    ? "bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white shadow-[0_6px_16px_-4px_rgba(4,120,87,0.55)] ring-1 ring-emerald-500/40"
                    : "text-slate-700 hover:-translate-y-[0.5px] hover:bg-emerald-50/90 hover:text-emerald-900 hover:shadow-[0_2px_10px_-4px_rgba(4,120,87,0.22)]"
                )}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.85)]"
                  />
                ) : null}
                <span>{item.label}</span>
                {item.openInNewTab ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "text-[10px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                      active ? "text-emerald-100" : "text-slate-400 group-hover:text-emerald-600"
                    )}
                  >
                    ↗
                  </span>
                ) : null}
                {!active ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 bottom-1 left-3 h-[2px] origin-center scale-x-0 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-transform duration-200 group-hover:scale-x-100"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/properties"
            aria-label="Explore properties"
            className="hidden h-9.5 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-600 shadow-2xs transition-all hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 sm:inline-flex"
          >
            <SearchIcon className="h-3.5 w-3.5 text-emerald-700" />
            <span className="hidden xl:inline">Search</span>
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex h-9.5 items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200/80 transition-all hover:bg-emerald-700 hover:text-white"
                >
                  Admin Panel
                </Link>
              ) : null}
              <Link
                href="/account"
                className="inline-flex h-9.5 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-700"
              >
                <HeartIcon filled={favoriteIds.size > 0} className="h-3.5 w-3.5 text-rose-500" />
                <span>{favoriteIds.size}</span>
              </Link>
              <Link
                href="/account"
                className="inline-flex h-9.5 items-center gap-2 rounded-full bg-slate-900 pr-3.5 pl-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-800"
              >
                <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-emerald-500/25 text-[11px] font-extrabold text-emerald-200 ring-1 ring-emerald-400/30">
                  {userInitial}
                </span>
                <span className="max-w-[90px] truncate">{user.full_name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full px-2.5 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="inline-flex h-9.5 items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9.5 items-center rounded-full bg-gradient-to-r from-emerald-700 to-teal-700 px-4.5 text-xs font-bold text-white shadow-md shadow-emerald-950/15 transition-all hover:from-emerald-800 hover:to-teal-800"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-t border-slate-200/80 bg-white/95 backdrop-blur-xl lg:hidden">
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {mobileLinks.map((item) => {
                const active = isActiveLink(item.url);
                return (
                  <Link
                    key={`mobile-${item.id}`}
                    href={item.url}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
                        : "bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              {user ? (
                <div className="space-y-2">
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center rounded-2xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
                    >
                      Open Admin Panel
                    </Link>
                  ) : null}
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900"
                  >
                    <span>My Account ({user.full_name})</span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {favoriteIds.size} Saved
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-2xl border border-rose-200 bg-rose-50/60 px-4 py-2.5 text-center text-sm font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-700 to-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:from-emerald-800 hover:to-teal-800"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
