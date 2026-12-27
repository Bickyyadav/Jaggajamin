import { cacheLife } from "next/cache";
import Link from "next/link";
import { getPublicCategories, getPublicMenus, getSiteSettings } from "@/lib/api/public";
import { resolveMediaUrl } from "@/lib/config";
import {
  ArrowRightIcon,
  BrandMarkIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@/components/icons/Icons";

const DEFAULT_FOOTER_LINKS = [
  { label: "Home", url: "/" },
  { label: "All Properties", url: "/properties" },
  { label: "Buy", url: "/properties?listing_type=For+Sale" },
  { label: "Rent", url: "/properties?listing_type=For+Rent" },
  { label: "Our Agents", url: "/agents" },
  { label: "About Us", url: "/about" },
  { label: "Contact Us", url: "/contact" },
];

const DEFAULT_CATEGORY_LINKS = [
  { name: "Flats & Floors", href: "/properties?property_type=Flat" },
  { name: "Residential Houses", href: "/properties?property_type=House" },
  { name: "Villas", href: "/properties?property_type=Villa" },
  { name: "Commercial Spaces", href: "/properties?property_type=Commercial" },
  { name: "Land & Plots", href: "/properties?property_type=Land" },
];

const SOCIAL_LABELS: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  twitter: "X",
  tiktok: "TikTok",
};

function SocialIcon({ network }: { network: string }) {
  switch (network.toLowerCase()) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M6.9 8.5a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8ZM5.3 19.5V10h3.2v9.5H5.3Zm5.2 0V10h3.1v1.3h.1c.4-.8 1.5-1.6 3-1.6 3.2 0 3.8 2.1 3.8 4.8v5h-3.2v-4.4c0-1.1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.5h-3.6Z" />
        </svg>
      );
    default:
      return (
        <span className="text-[11px] font-bold uppercase">
          {network.slice(0, 2)}
        </span>
      );
  }
}

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const [siteSettings, footerMenus, categories, currentYear] = await Promise.all([
    getSiteSettings(),
    getPublicMenus("footer"),
    getPublicCategories(),
    getCurrentYear(),
  ]);

  const brandName = siteSettings?.website_name || "JaggaJamin Nepal";
  const logoUrl = resolveMediaUrl(siteSettings?.logo);
  const aboutText =
    (typeof siteSettings?.footer_content?.about_text === "string" &&
      siteSettings.footer_content.about_text) ||
    siteSettings?.tagline ||
    "Discover verified flats, houses, villas, commercial spaces, and land across Nepal with trusted advisors.";

  const copyrightText =
    (typeof siteSettings?.footer_content?.copyright === "string" &&
      siteSettings.footer_content.copyright) ||
    `© ${currentYear} ${brandName}. All rights reserved.`;

  const footerMenuItems =
    footerMenus[0]?.items
      ?.filter((item) => item.is_visible)
      .sort((a, b) => a.sort_order - b.sort_order) || [];

  const quickLinks = (
    footerMenuItems.length > 0
      ? footerMenuItems.map((item) => ({
          label: item.label,
          url: item.url,
          openInNewTab: item.open_in_new_tab,
        }))
      : DEFAULT_FOOTER_LINKS.map((item) => ({ ...item, openInNewTab: false }))
  ).slice(0, 6);

  const categoryLinks =
    categories.length > 0
      ? categories.slice(0, 6).map((cat) => ({
          name: cat.name,
          href: `/properties?category_slug=${encodeURIComponent(cat.slug)}`,
        }))
      : DEFAULT_CATEGORY_LINKS;

  const socialEntries = Object.entries(siteSettings?.social_links || {}).filter(
    ([, href]) => typeof href === "string" && href.trim().length > 0
  );

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-slate-200/90 bg-gradient-to-b from-[#eaf1ef] via-[#f3f7f6] to-[#f9fbfa] text-slate-600">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
      <div className="pointer-events-none absolute -top-24 right-1/4 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Top Brand + Popular Hubs & Social Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:pb-7 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3.5">
            <Link href="/" className="group inline-flex items-center gap-3 text-slate-950">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-9.5 w-auto max-w-[155px] object-contain"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-sm shadow-emerald-950/15 transition-transform duration-200 group-hover:scale-105">
                  <BrandMarkIcon className="h-6 w-6 text-white" />
                </div>
              )}
              <div className="flex flex-col leading-none">
                <span className="text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
                  {brandName}
                </span>
                <span className="mt-1 text-[10px] font-bold tracking-[0.16em] text-emerald-700 uppercase">
                  Verified Properties
                </span>
              </div>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white/90 px-3 py-1 text-[11px] font-semibold text-emerald-800 shadow-2xs md:inline-flex">
              <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-600" />
              <span>Verified Lalpurja &amp; NPR Listings</span>
            </span>
          </div>

          <div className="hidden flex-wrap items-center gap-3 sm:flex">
            <div className="hidden items-center gap-1.5 sm:flex">
              {["Kathmandu", "Pokhara", "Lalitpur", "Chitwan"].map((city) => (
                <Link
                  key={city}
                  href={`/properties?location_slug=${encodeURIComponent(city.toLowerCase())}`}
                  className="rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {city}
                </Link>
              ))}
            </div>

            {socialEntries.length > 0 ? (
              <div className="hidden items-center gap-2 sm:flex">
                {socialEntries.map(([key, href]) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABELS[key.toLowerCase()] || key}
                    title={SOCIAL_LABELS[key.toLowerCase()] || key}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-500 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-600 hover:text-white"
                  >
                    <SocialIcon network={key} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Main 4-Column Minimalist Grid */}
        <div className="mt-6 grid grid-cols-2 gap-7 sm:mt-9 lg:grid-cols-12 lg:gap-10">
          {/* About & Direct Advisor Card */}
          <div className="col-span-2 lg:col-span-4">
            <p className="max-w-sm text-sm leading-relaxed text-slate-500">
              {aboutText}
            </p>

            <div className="mt-5 max-w-sm rounded-2xl border border-slate-200/90 border-l-4 border-l-emerald-600 bg-white p-4.5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.1)]">
              <p className="text-xs font-extrabold text-slate-900">
                Looking for a Flat, Villa, or Land?
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Schedule a verified site visit with our local advisors.
              </p>
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <Link
                  href="/properties"
                  className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-700 to-teal-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:from-emerald-800 hover:to-teal-800"
                >
                  <span>Explore Listings</span>
                  <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>

          {/* Explore Links */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.14em] text-slate-900 uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <Link
                    href={link.url}
                    target={link.openInNewTab ? "_blank" : undefined}
                    rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                    className="group inline-flex items-center gap-2 text-slate-600 transition-all hover:translate-x-0.5 hover:text-emerald-700"
                  >
                    <span className="h-1 w-1 rounded-full bg-slate-300 transition-all group-hover:w-2 group-hover:bg-emerald-600" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-[11px] font-bold tracking-[0.14em] text-slate-900 uppercase">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categoryLinks.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="group inline-flex items-center gap-2 text-slate-600 transition-all hover:translate-x-0.5 hover:text-emerald-700"
                  >
                    <span className="h-1 w-1 rounded-full bg-slate-300 transition-all group-hover:w-2 group-hover:bg-emerald-600" />
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Card */}
          <div className="col-span-2 lg:col-span-3">
            <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.08)]">
              <h3 className="text-[11px] font-bold tracking-[0.14em] text-slate-900 uppercase">
                Contact Desk
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                    <MapPinIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="pt-0.5 text-xs leading-relaxed text-slate-600">
                    {siteSettings?.address || "Kathmandu, Nepal"}
                  </span>
                </li>
                {siteSettings?.phone ? (
                  <li className="flex items-center gap-2.5">
                    <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                      <PhoneIcon className="h-3.5 w-3.5" />
                    </span>
                    <a
                      href={`tel:${siteSettings.phone.replace(/\s+/g, "")}`}
                      className="text-xs font-semibold text-slate-700 transition-colors hover:text-emerald-700"
                    >
                      {siteSettings.phone}
                    </a>
                  </li>
                ) : null}
                {siteSettings?.whatsapp ? (
                  <li className="flex items-center gap-2.5">
                    <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                      <PhoneIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      WhatsApp: {siteSettings.whatsapp}
                    </span>
                  </li>
                ) : null}
                {siteSettings?.contact_email ? (
                  <li className="flex items-center gap-2.5">
                    <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                      <MailIcon className="h-3.5 w-3.5" />
                    </span>
                    <a
                      href={`mailto:${siteSettings.contact_email}`}
                      className="truncate text-xs font-medium text-slate-600 transition-colors hover:text-emerald-700"
                    >
                      {siteSettings.contact_email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>

            {socialEntries.length > 0 ? (
              <div className="mt-5 flex items-center justify-center gap-2.5 sm:hidden">
                {socialEntries.map(([key, href]) => (
                  <a
                    key={`mobile-${key}`}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABELS[key.toLowerCase()] || key}
                    title={SOCIAL_LABELS[key.toLowerCase()] || key}
                    className="flex h-9.5 w-9.5 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-500 shadow-2xs transition-all hover:border-emerald-300 hover:bg-emerald-600 hover:text-white"
                  >
                    <SocialIcon network={key} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom Copyright & Utility Links */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-400 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <p className="text-slate-500">{copyrightText}</p>
            <span className="hidden text-slate-300 sm:inline">•</span>
            <span className="hidden text-slate-400 sm:inline">
              NPR &amp; Ropani / Aana Marketplace
            </span>
          </div>
          <div className="flex items-center gap-5 font-medium text-slate-500">
            <Link href="/properties" className="transition-colors hover:text-emerald-700">
              Properties
            </Link>
            <Link href="/agents" className="transition-colors hover:text-emerald-700">
              Advisors
            </Link>
            <Link href="/about" className="transition-colors hover:text-emerald-700">
              About
            </Link>
            <Link href="/contact" className="transition-colors hover:text-emerald-700">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function FooterFallback() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-[#f2f6f5] py-10 text-slate-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <span className="text-sm font-bold text-slate-900">JaggaJamin Nepal</span>
          <span className="text-xs text-slate-400">
            © JaggaJamin Nepal. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
