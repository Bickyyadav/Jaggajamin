import Link from "next/link";
import { getPublicMenus, getSiteSettings } from "@/lib/api/public";
import { DEFAULT_NAV_LINKS, mapMenuItemsToNavLinks } from "@/lib/navigation";
import { HeaderClient } from "@/components/layout/HeaderClient";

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
    <header className="sticky top-0 z-40 border-b border-[#E7E6E2] bg-white">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-baseline gap-1.5">
          <span className="text-[19px] font-medium tracking-[-0.02em] text-[#18181B]">
            JaggaJamin
          </span>
          <span className="text-[13px] font-normal text-[#71717A]">Nepal</span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex xl:gap-9">
          {DEFAULT_NAV_LINKS.map((item) => (
            <Link
              key={item.id}
              href={item.url}
              className="text-[14px] font-normal whitespace-nowrap text-[#52525B] hover:text-[#18181B]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href="/contact"
            className="inline-flex h-10 items-center justify-center rounded-[4px] border border-[#E4E4E7] bg-white px-4.5 text-[13px] font-medium text-[#18181B]"
          >
            List Your Property
          </Link>
          <Link
            href="/login"
            aria-label="Sign in"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B]"
          />
        </div>
      </div>
    </header>
  );
}
