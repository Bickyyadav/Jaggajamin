import { cacheLife } from "next/cache";
import Link from "next/link";
import { getPublicCategories, getPublicMenus, getSiteSettings } from "@/lib/api/public";
import { resolveMediaUrl } from "@/lib/config";
import {
  ArrowRightIcon,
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
    <footer className="relative mt-auto overflow-hidden border-t border-[#E2E0D8] bg-gradient-to-b from-[#F7F6F2] via-[#F4F2EC] to-[#EEECE4] text-[#52525B]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#1D352B]/40 to-transparent" />
      <div
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-emerald-500/[0.04] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {/* Top Brand + Popular Hubs & Social Bar */}
        <div className="flex flex-col justify-between gap-3.5 border-b border-[#E2E0D8] pb-4 sm:pb-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3.5">
            <Link href="/" className="group inline-flex items-center gap-3 text-[#18181B]">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-9.5 w-auto max-w-[155px] object-contain"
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
                <span className="font-display text-lg font-bold tracking-[-0.03em] text-[#18181B] sm:text-xl">
                  {brandName}
                </span>
                <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#047857] uppercase">
                  Verified Properties
                </span>
              </div>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/85 px-3 py-1 text-[11px] font-semibold text-[#047857] shadow-2xs md:inline-flex">
              <ShieldCheckIcon className="h-3.5 w-3.5 text-[#047857]" />
              <span>Verified Lalpurja &amp; NPR Listings</span>
            </span>
          </div>

          <div className="hidden flex-wrap items-center gap-3 sm:flex">
            <div className="hidden items-center gap-1.5 sm:flex">
              {["Kathmandu", "Pokhara", "Lalitpur", "Chitwan"].map((city) => (
                <Link
                  key={city}
                  href={`/properties?location_slug=${encodeURIComponent(city.toLowerCase())}`}
                  className="rounded-full border border-[#E2E0D8] bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#3F3F46] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                >
                  {city}
                </Link>
              ))}
            </div>

            {socialEntries.length > 0 ? (
              <div className="hidden items-center gap-2 border-l border-[#E2E0D8] pl-3 sm:flex">
                {socialEntries.map(([key, href]) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABELS[key.toLowerCase()] || key}
                    title={SOCIAL_LABELS[key.toLowerCase()] || key}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E0D8] bg-white text-[#52525B] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                  >
                    <SocialIcon network={key} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Main 4-Column Grid */}
        <div className="mt-5 grid grid-cols-2 gap-6 sm:mt-7 lg:grid-cols-12 lg:gap-8">
          {/* About & Direct Advisor Card */}
          <div className="col-span-2 lg:col-span-4">
            <p className="font-display max-w-sm text-[15px] leading-snug font-semibold tracking-[-0.015em] text-[#18181B]">
              {aboutText}
            </p>

            <div className="relative mt-3.5 max-w-sm overflow-hidden rounded-2xl border border-[#244235] bg-gradient-to-br from-[#1D352B] via-[#172B23] to-[#0F1E18] p-4 text-white shadow-[0_18px_40px_-18px_rgba(29,53,43,0.55)]">
              <div
                className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-emerald-400/15 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-emerald-200 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  Advisor Support
                </span>
                <p className="font-display mt-2 text-[15px] font-bold tracking-[-0.02em] text-white">
                  Looking for a Flat, Villa, or Land?
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/80">
                  Schedule a verified site visit with our local advisors.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    href="/properties"
                    className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#1D352B] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7F6F2]"
                  >
                    <span>Explore Listings</span>
                    <ArrowRightIcon className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-all duration-200 hover:border-white/40 hover:bg-white/20"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Explore Links */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] text-[#1D352B] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" aria-hidden="true" />
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-[13px] font-semibold">
              {quickLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <Link
                    href={link.url}
                    target={link.openInNewTab ? "_blank" : undefined}
                    rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                    className="group inline-flex items-center gap-2 text-[#18181B]/80 transition-all duration-200 hover:translate-x-1 hover:text-[#047857]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#D4D4D8] transition-all duration-200 group-hover:w-2.5 group-hover:bg-[#047857]" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] text-[#1D352B] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" aria-hidden="true" />
              Categories
            </h3>
            <ul className="mt-3 space-y-2 text-[13px] font-semibold">
              {categoryLinks.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="group inline-flex items-center gap-2 text-[#18181B]/80 transition-all duration-200 hover:translate-x-1 hover:text-[#047857]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#D4D4D8] transition-all duration-200 group-hover:w-2.5 group-hover:bg-[#047857]" />
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Card */}
          <div className="col-span-2 lg:col-span-3">
            <div className="rounded-2xl border border-[#E2E0D8] bg-white/95 p-4 shadow-[0_14px_34px_-20px_rgba(24,24,27,0.14)]">
              <div className="flex items-center justify-between border-b border-[#F0EFEA] pb-2.5">
                <h3 className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#1D352B] uppercase">
                  Contact Desk
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#047857]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" aria-hidden="true" />
                  Active
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#52525B]">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2]">
                    <MapPinIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="pt-0.5 text-xs leading-relaxed font-semibold text-[#18181B]">
                    {siteSettings?.address || "Kathmandu, Nepal"}
                  </span>
                </li>
                {siteSettings?.phone ? (
                  <li className="group flex items-center gap-2.5">
                    <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2] transition-colors group-hover:bg-[#1D352B] group-hover:text-white">
                      <PhoneIcon className="h-3.5 w-3.5" />
                    </span>
                    <a
                      href={`tel:${siteSettings.phone.replace(/\s+/g, "")}`}
                      className="text-xs font-semibold text-[#18181B] transition-colors hover:text-[#047857]"
                    >
                      {siteSettings.phone}
                    </a>
                  </li>
                ) : null}
                {siteSettings?.whatsapp ? (
                  <li className="flex items-center gap-2.5">
                    <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#047857] ring-1 ring-emerald-200/70">
                      <PhoneIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-[#3F3F46]">
                      WhatsApp: {siteSettings.whatsapp}
                    </span>
                  </li>
                ) : null}
                {siteSettings?.contact_email ? (
                  <li className="group flex items-center gap-2.5">
                    <span className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2] transition-colors group-hover:bg-[#1D352B] group-hover:text-white">
                      <MailIcon className="h-3.5 w-3.5" />
                    </span>
                    <a
                      href={`mailto:${siteSettings.contact_email}`}
                      className="truncate text-xs font-semibold text-[#3F3F46] transition-colors hover:text-[#047857]"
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
                    className="flex h-9.5 w-9.5 items-center justify-center rounded-full border border-[#E2E0D8] bg-white text-[#52525B] shadow-2xs transition-all hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                  >
                    <SocialIcon network={key} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom Copyright & Utility Links */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[#E2E0D8] pt-4 text-xs text-[#71717A] sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
            <p className="font-semibold text-[#18181B]">{copyrightText}</p>
            <span className="hidden text-[#D4D4D8] sm:inline">•</span>
            <span className="hidden rounded-full border border-[#E2E0D8] bg-white/75 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#52525B] sm:inline-block">
              NPR &amp; Ropani / Aana Marketplace
            </span>
          </div>
          <div className="flex items-center gap-5 font-semibold text-[#18181B]/80">
            <Link href="/properties" className="transition-colors hover:text-[#047857]">
              Properties
            </Link>
            <Link href="/agents" className="transition-colors hover:text-[#047857]">
              Advisors
            </Link>
            <Link href="/about" className="transition-colors hover:text-[#047857]">
              About
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#047857]">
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
    <footer className="mt-auto border-t border-[#E7E6E2] bg-[#F7F6F2] py-10 text-slate-500">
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
