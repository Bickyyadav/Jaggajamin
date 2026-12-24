import Link from "next/link";
import { getPublicMenus, getSiteSettings } from "@/lib/api/public";
import { DEFAULT_NAV_LINKS, mapMenuItemsToNavLinks } from "@/lib/navigation";
import { HeaderClient } from "@/components/layout/HeaderClient";
import { BrandMarkIcon } from "@/components/icons/Icons";

export async function Header() {
  const [siteSettings, menus] = await Promise.all([
    getSiteSettings(),
    getPublicMenus(),
  ]);

  const headerMenu = menus.find((menu) => menu.location === "header");
  const mobileMenu = menus.find((menu) => menu.location === "mobile") || headerMenu;

  const desktopLinks = mapMenuItemsToNavLinks(headerMenu?.items);
  const mobileLinks = mapMenuItemsToNavLinks(mobileMenu?.items);

  return (
    <HeaderClient
      siteSettings={siteSettings}
      desktopLinks={desktopLinks}
      mobileLinks={mobileLinks}
    />
  );
}

export function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-18 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-slate-900">
          <BrandMarkIcon className="h-9 w-9 text-emerald-700" />
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
              JaggaJamin Nepal
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-emerald-700 uppercase">
              Real Estate Nepal
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {DEFAULT_NAV_LINKS.map((item) => (
            <Link
              key={item.id}
              href={item.url}
              className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <Link
            href="/login"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
