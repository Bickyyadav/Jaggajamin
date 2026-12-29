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
      <div className="h-[2px] w-full bg-[#1D352B]" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between gap-3 px-4 sm:h-18 sm:gap-4 sm:px-6 lg:px-8">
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
            <span className="mt-0.5 truncate font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#1D352B] uppercase">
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
                    ? "bg-[#1D352B] font-semibold text-white shadow-2xs"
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
                className="inline-flex h-9.5 items-center rounded-full border border-[#E4E4E7] bg-white px-3.5 text-[12px] font-semibold text-[#1D352B] shadow-2xs transition-colors hover:border-[#1D352B]"
              >
                Admin
              </Link>
            ) : null}

            <Link
              href="/contact"
              className="group inline-flex h-9.5 items-center justify-center gap-1.5 rounded-full bg-[#1D352B] px-5 text-[12.5px] font-semibold text-white shadow-xs transition-all hover:bg-[#152820]"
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
                  ? "border-[#1D352B] bg-[#1D352B]/10 text-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                  : "border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#1D352B] hover:text-[#1D352B]"
              )}
            >
              {user ? (
                <span className="text-xs font-bold">{userInitial}</span>
              ) : (
                <UserIcon className="h-4 w-4 stroke-[1.75]" />
              )}
              {user && favoriteIds.size > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1D352B] px-1 font-mono text-[9px] font-bold text-white ring-2 ring-[#F7F6F2]">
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
            className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] transition-colors hover:border-[#1D352B] hover:bg-[#F7F6F2] lg:hidden"
          >
            {mobileOpen ? <CloseIcon className="h-4.5 w-4.5" /> : <MenuIcon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-t border-[#E7E6E2] bg-white lg:hidden">
          <div className="mx-auto max-w-screen-2xl space-y-2 px-4 py-4 sm:px-6">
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
                      "rounded-full px-3.5 py-2 text-center text-xs transition-colors",
                      active
                        ? "bg-[#F7F6F2] font-semibold text-[#1D352B] ring-1 ring-[#E7E6E2]"
                        : "font-medium text-[#52525B] hover:bg-[#F7F6F2]/75 hover:text-[#18181B]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 space-y-2 border-t border-[#E7E6E2] pt-3">
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 items-center justify-center rounded-full bg-[#1D352B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#152820]"
              >
                List Your Property
              </Link>

              {user ? (
                <div className="space-y-2">
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-10 items-center justify-center rounded-[4px] bg-[#1D352B] px-4 text-xs font-medium text-white hover:bg-[#152820]"
                    >
                      Open Admin Panel
                    </Link>
                  ) : null}
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-[4px] bg-[#F7F6F2] px-4 py-2.5 text-sm font-medium text-[#18181B]"
                  >
                    <span>My Account ({user.full_name})</span>
                    <span className="text-xs text-[#52525B]">
                      {favoriteIds.size} Saved
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-[4px] border border-rose-200 bg-rose-50/60 px-4 py-2 text-center text-xs font-medium text-rose-700 hover:bg-rose-100"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center rounded-[4px] border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#18181B] hover:bg-neutral-50"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center rounded-[4px] bg-[#1D352B] px-4 text-xs font-medium text-white hover:bg-[#152820]"
                  >
                    Create Account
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
