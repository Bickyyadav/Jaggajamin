import { cacheLife } from "next/cache";
import Link from "next/link";
import { getPublicCategories, getPublicMenus, getSiteSettings } from "@/lib/api/public";
import { resolveMediaUrl } from "@/lib/config";
import {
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
  ).slice(0, 5);

  const categoryLinks =
    categories.length > 0
      ? categories.slice(0, 5).map((cat) => ({
          name: cat.name,
          href: `/properties?category_slug=${encodeURIComponent(cat.slug)}`,
        }))
      : DEFAULT_CATEGORY_LINKS;

  const socialEntries = Object.entries(siteSettings?.social_links || {}).filter(
    ([, href]) => typeof href === "string" && href.trim().length > 0
  );

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-slate-200/90 bg-gradient-to-b from-[#eaf1ef] via-[#f3f7f6] to-[#f9fbfa] text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Compact 4-Column Grid */}
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Brand, Summary & Socials */}
          <div className="col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#18181B]">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-8 w-auto max-w-[140px] object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/logo.png"
                  alt={brandName}
                  className="h-8 w-auto object-contain"
                />
              )}
              <div className="flex flex-col leading-none">
                <span className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  {brandName}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium tracking-[0.12em] text-[#1D352B] uppercase">
                  <ShieldCheckIcon className="h-3 w-3" />
                  Verified Properties
                </span>
              </div>
            </Link>

            <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-[#71717A] line-clamp-2">
              {aboutText}
            </p>

            {socialEntries.length > 0 ? (
              <div className="mt-3 flex items-center gap-2">
                {socialEntries.map(([key, href]) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABELS[key.toLowerCase()] || key}
                    title={SOCIAL_LABELS[key.toLowerCase()] || key}
                    className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white"
                  >
                    <SocialIcon network={key} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Explore Links */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#18181B] uppercase">
              Explore
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              {quickLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <Link
                    href={link.url}
                    target={link.openInNewTab ? "_blank" : undefined}
                    rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                    className="text-[#52525B] transition-colors hover:text-[#1D352B]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#18181B] uppercase">
              Categories
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              {categoryLinks.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="text-[#52525B] transition-colors hover:text-[#1D352B]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="font-mono text-[10px] font-medium tracking-[0.14em] text-[#18181B] uppercase">
              Contact Desk
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#52525B]">
              <li className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D352B]" />
                <span>{siteSettings?.address || "Kathmandu, Nepal"}</span>
              </li>
              {siteSettings?.phone ? (
                <li className="flex items-center gap-2">
                  <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-[#1D352B]" />
                  <a
                    href={`tel:${siteSettings.phone.replace(/\s+/g, "")}`}
                    className="font-medium text-[#18181B] transition-colors hover:text-[#1D352B]"
                  >
                    {siteSettings.phone}
                  </a>
                </li>
              ) : null}
              {siteSettings?.whatsapp ? (
                <li className="flex items-center gap-2">
                  <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-[#1D352B]" />
                  <span>WhatsApp: {siteSettings.whatsapp}</span>
                </li>
              ) : null}
              {siteSettings?.contact_email ? (
                <li className="flex items-center gap-2">
                  <MailIcon className="h-3.5 w-3.5 shrink-0 text-[#1D352B]" />
                  <a
                    href={`mailto:${siteSettings.contact_email}`}
                    className="truncate transition-colors hover:text-[#1D352B]"
                  >
                    {siteSettings.contact_email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Utility Links */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#E7E6E2] pt-4 text-[11px] text-[#71717A] sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <p>{copyrightText}</p>
            <span className="hidden text-[#D4D4D8] sm:inline">•</span>
            <span className="hidden sm:inline">
              NPR &amp; Ropani / Aana Marketplace
            </span>
          </div>
          <div className="flex items-center gap-4 font-medium text-[#52525B]">
            <Link href="/properties" className="transition-colors hover:text-[#1D352B]">
              Properties
            </Link>
            <Link href="/agents" className="transition-colors hover:text-[#1D352B]">
              Advisors
            </Link>
            <Link href="/about" className="transition-colors hover:text-[#1D352B]">
              About
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#1D352B]">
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
    <footer className="mt-auto border-t border-slate-200 bg-[#f2f6f5] py-6 text-slate-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <span className="text-xs font-semibold text-[#18181B]">JaggaJamin Nepal</span>
          <span className="text-[11px]">
            © JaggaJamin Nepal. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
