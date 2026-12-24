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
    <header className="sticky top-0 z-40 border-b border-slate-200/75 bg-white/88 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.12)] backdrop-blur-xl">
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3 text-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-md shadow-emerald-950/15">
            <BrandMarkIcon className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-slate-950 sm:text-[17px]">
              JaggaJamin Nepal
            </span>
            <span className="mt-1 text-[10px] font-bold tracking-[0.16em] text-emerald-700 uppercase">
              Verified Properties
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 lg:flex">
          {DEFAULT_NAV_LINKS.map((item) => (
            <Link
              key={item.id}
              href={item.url}
              className="rounded-full px-2.5 py-1.5 text-[13px] font-semibold whitespace-nowrap text-slate-600 hover:bg-white/70 xl:px-3.5"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <Link
            href="/login"
            className="inline-flex h-9.5 items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9.5 items-center rounded-full bg-gradient-to-r from-emerald-700 to-teal-700 px-4.5 text-xs font-bold text-white"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
