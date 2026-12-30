"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/format";
import { resolveMediaUrl } from "@/lib/config";
import type { SiteSettingsOut } from "@/types/api";
import type { NavLinkItem } from "@/lib/navigation";
import {
  ArrowRightIcon,
  CloseIcon,
  MenuIcon,
  UserIcon,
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

  const brandName = (siteSettings?.website_name || "JaggaJamin Nepal").trim();
  const logoUrl = resolveMediaUrl(siteSettings?.logo);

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
    <header className="sticky top-0 z-40 border-b border-[#E7E6E2] bg-[#F7F6F2]/88 backdrop-blur-md">
      <div className="h-[2px] w-full bg-gradient-to-r from-[#072872] via-[#9C5834] to-[#DB1C30]" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-18 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="group inline-flex min-w-0 flex-1 items-center gap-2.5 text-[#18181B] focus:outline-none sm:flex-initial sm:shrink-0"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={brandName}
              className="h-9 w-auto max-w-[145px] shrink-0 object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/logo.png"
              alt={brandName}
              className="h-9 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
            />
          )}
          <div className="flex min-w-0 flex-col leading-none">
            <span className="font-display truncate text-base font-bold tracking-[-0.03em] text-[#18181B] sm:text-lg">
              {brandName}
            </span>
            <span className="mt-0.5 truncate font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#9C5834] uppercase">
              Verified Properties
            </span>
          </div>
        </Link>

        {/* Centered Pill Dock Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 rounded-full border border-[#E7E6E2] bg-white p-1 shadow-[0_6px_22px_-10px_rgba(24,24,27,0.1)] lg:flex"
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
                  "rounded-full px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-all duration-150",
                  active
                    ? "bg-[#072872] font-semibold text-white shadow-2xs"
                    : "font-medium text-[#52525B] hover:bg-[#F7F6F2] hover:text-[#18181B]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-2.5 sm:flex">
            {isAdmin ? (
              <Link
                href="/admin"
                className="inline-flex h-9.5 items-center rounded-full border border-[#E4E4E7] bg-white px-3.5 text-[12px] font-semibold text-[#072872] shadow-2xs transition-colors hover:border-[#072872]"
              >
                Admin
              </Link>
            ) : null}

            <Link
              href="/contact"
              className="group inline-flex h-9.5 items-center justify-center gap-1.5 rounded-full bg-[#DB1C30] px-5 text-[12.5px] font-semibold text-white shadow-xs transition-all hover:bg-[#B81426]"
            >
              <span>List Your Property</span>
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? `Account (${user.full_name})` : "Sign in"}
              title={user ? user.full_name : "Sign in"}
              className={cn(
                "relative inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border shadow-2xs transition-all",
                user
                  ? "border-[#072872] bg-[#072872]/10 text-[#072872] hover:bg-[#072872] hover:text-white"
                  : "border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#072872] hover:text-[#072872]"
              )}
            >
              {user ? (
                <span className="text-xs font-bold">{userInitial}</span>
              ) : (
                <UserIcon className="h-4 w-4 stroke-[1.75]" />
              )}
              {user && favoriteIds.size > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DB1C30] px-1 font-mono text-[9px] font-bold text-white ring-2 ring-[#F7F6F2]">
                  {favoriteIds.size}
                </span>
              ) : null}
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] transition-colors hover:border-[#072872] hover:bg-[#F7F6F2] lg:hidden"
          >
            {mobileOpen ? <CloseIcon className="h-4.5 w-4.5" /> : <MenuIcon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 top-[66px] z-30 bg-black/30 backdrop-blur-[1px] sm:top-[74px] lg:hidden"
          />
          <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4.5rem)] overflow-y-auto rounded-b-3xl border-t border-[#E7E6E2] bg-[#FDFCF9]/98 shadow-[0_24px_50px_-14px_rgba(24,24,27,0.28)] backdrop-blur-xl lg:hidden">
          <div className="mx-auto max-w-7xl space-y-3.5 px-4 py-4.5 sm:px-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                      "rounded-xl border px-3.5 py-2.5 text-center text-[13px] transition-all",
                      active
                        ? "border-[#072872]/25 bg-[#072872]/8 font-semibold text-[#072872]"
                        : "border-[#ECEAE4] bg-white font-medium text-[#3F3F46] shadow-2xs hover:border-[#072872]/30 hover:bg-[#F7F6F2] hover:text-[#18181B]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="space-y-2.5 border-t border-[#E7E6E2] pt-3.5">
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DB1C30] to-[#B81426] px-4 text-[13px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(219,28,48,0.45)] transition-all hover:opacity-95"
              >
                <span>List Your Property</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>

              {user ? (
                <div className="space-y-2">
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#E7E6E2] bg-[#F7F6F2] px-3.5 py-2.5 transition-colors hover:border-[#072872]/30"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#072872] text-xs font-bold text-white">
                        {userInitial}
                      </span>
                      <span className="truncate text-[13px] font-semibold text-[#18181B]">
                        {user.full_name}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#52525B]">
                      {favoriteIds.size} Saved
                    </span>
                  </Link>

                  <div className={cn("grid gap-2", isAdmin ? "grid-cols-2" : "grid-cols-1")}>
                    {isAdmin ? (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex h-10 items-center justify-center rounded-xl border border-[#072872]/20 bg-[#072872]/8 px-3 text-xs font-semibold text-[#072872] transition-colors hover:bg-[#072872] hover:text-white"
                      >
                        Admin Panel
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex h-10 w-full items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10.5 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F7F6F2]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10.5 items-center justify-center rounded-xl bg-[#072872] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#051D54]"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
        </>
      ) : null}
    </header>
  );
}
