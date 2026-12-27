"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/format";
import type { SiteSettingsOut } from "@/types/api";
import type { NavLinkItem } from "@/lib/navigation";
import {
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
  const hasNepalSuffix = brandName.toLowerCase().endsWith(" nepal");
  const primaryBrand = hasNepalSuffix ? brandName.slice(0, -6).trim() : brandName;
  const secondaryBrand = hasNepalSuffix ? "Nepal" : "";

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
    <header className="sticky top-0 z-40 border-b border-[#E7E6E2] bg-white">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="flex shrink-0 items-baseline gap-1.5 focus:outline-none"
        >
          <span className="text-[19px] font-medium tracking-[-0.02em] text-[#18181B]">
            {primaryBrand}
          </span>
          {secondaryBrand ? (
            <span className="text-[13px] font-normal text-[#71717A]">
              {secondaryBrand}
            </span>
          ) : null}
        </Link>

        {/* Centered Flat Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-8 lg:flex xl:gap-9"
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
                  "text-[14px] whitespace-nowrap transition-colors duration-150",
                  active
                    ? "font-semibold text-[#18181B]"
                    : "font-normal text-[#52525B] hover:text-[#18181B]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            {isAdmin ? (
              <Link
                href="/admin"
                className="inline-flex h-10 items-center rounded-[4px] border border-[#E4E4E7] bg-[#F7F6F2] px-4 text-[13px] font-medium text-[#1D352B] transition-colors hover:bg-[#EFECE4]"
              >
                Admin
              </Link>
            ) : null}

            <Link
              href="/contact"
              className="inline-flex h-10 items-center justify-center rounded-[4px] border border-[#E4E4E7] bg-white px-4.5 text-[13px] font-medium text-[#18181B] transition-colors hover:bg-neutral-50"
            >
              List Your Property
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? `Account (${user.full_name})` : "Sign in"}
              title={user ? user.full_name : "Sign in"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] transition-colors hover:bg-neutral-50"
            >
              {user ? (
                <span className="text-xs font-semibold text-[#1D352B]">
                  {userInitial}
                </span>
              ) : (
                <UserIcon className="h-4 w-4 stroke-[1.75]" />
              )}
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#E4E4E7] bg-white text-[#18181B] transition-colors hover:bg-neutral-50 lg:hidden"
          >
            {mobileOpen ? <CloseIcon className="h-4.5 w-4.5" /> : <MenuIcon className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-t border-[#E7E6E2] bg-white lg:hidden">
          <div className="mx-auto max-w-7xl space-y-2 px-4 py-4 sm:px-6">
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
                      "rounded-[4px] px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-[#F7F6F2] font-semibold text-[#18181B]"
                        : "font-normal text-[#52525B] hover:bg-neutral-50 hover:text-[#18181B]"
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
                className="flex h-10 items-center justify-center rounded-[4px] border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#18181B] hover:bg-neutral-50"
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
