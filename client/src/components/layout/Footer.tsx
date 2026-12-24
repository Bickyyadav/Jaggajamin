import Link from "next/link";
import { getPublicCategories, getPublicMenus, getSiteSettings } from "@/lib/api/public";
import { resolveMediaUrl } from "@/lib/config";
import {
  BrandMarkIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/icons/Icons";

const DEFAULT_FOOTER_LINKS = [
  { label: "Home", url: "/" },
  { label: "All Properties", url: "/properties" },
  { label: "Properties for Sale", url: "/properties?listing_type=For+Sale" },
  { label: "Properties for Rent", url: "/properties?listing_type=For+Rent" },
  { label: "Our Agents", url: "/agents" },
  { label: "About Us", url: "/about" },
  { label: "Contact Us", url: "/contact" },
];

const DEFAULT_CATEGORY_LINKS = [
  { name: "Houses", href: "/properties?property_type=House" },
  { name: "Land & Plots", href: "/properties?property_type=Land" },
  { name: "Apartments", href: "/properties?property_type=Apartment" },
  { name: "Commercial Spaces", href: "/properties?property_type=Commercial" },
  { name: "Villas", href: "/properties?property_type=Villa" },
];

const SOCIAL_LABELS: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  twitter: "X (Twitter)",
  tiktok: "TikTok",
};

export async function Footer() {
  const [siteSettings, footerMenus, categories] = await Promise.all([
    getSiteSettings(),
    getPublicMenus("footer"),
    getPublicCategories(),
  ]);

  const brandName = siteSettings?.website_name || "JaggaJamin Nepal";
  const logoUrl = resolveMediaUrl(siteSettings?.logo);
  const aboutText =
    (typeof siteSettings?.footer_content?.about_text === "string" &&
      siteSettings.footer_content.about_text) ||
    siteSettings?.tagline ||
    "Discover verified homes, land, apartments, and commercial properties across Nepal with trusted real estate advisors.";

  const copyrightText =
    (typeof siteSettings?.footer_content?.copyright === "string" &&
      siteSettings.footer_content.copyright) ||
    `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`;

  const footerMenuItems =
    footerMenus[0]?.items
      ?.filter((item) => item.is_visible)
      .sort((a, b) => a.sort_order - b.sort_order) || [];

  const quickLinks =
    footerMenuItems.length > 0
      ? footerMenuItems.map((item) => ({
          label: item.label,
          url: item.url,
          openInNewTab: item.open_in_new_tab,
        }))
      : DEFAULT_FOOTER_LINKS.map((item) => ({ ...item, openInNewTab: false }));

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
    <footer className="relative mt-auto overflow-hidden border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & About */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-9 w-auto max-w-[160px] object-contain"
                />
              ) : (
                <BrandMarkIcon className="h-9 w-9 text-emerald-600" />
              )}
              <span className="text-lg font-extrabold tracking-tight">{brandName}</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {aboutText}
            </p>

            {/* Social Media */}
            {socialEntries.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {socialEntries.map(([key, href]) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-emerald-700 hover:bg-emerald-950 hover:text-emerald-300"
                  >
                    {SOCIAL_LABELS[key.toLowerCase()] || key}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <Link
                    href={link.url}
                    target={link.openInNewTab ? "_blank" : undefined}
                    rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                    className="text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Property Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categoryLinks.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              {siteSettings?.address ? (
                <li className="flex items-start gap-2.5">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{siteSettings.address}</span>
                </li>
              ) : (
                <li className="flex items-start gap-2.5">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Kathmandu, Nepal</span>
                </li>
              )}
              {siteSettings?.phone ? (
                <li className="flex items-center gap-2.5">
                  <PhoneIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                  <a
                    href={`tel:${siteSettings.phone.replace(/\s+/g, "")}`}
                    className="transition-colors hover:text-emerald-400"
                  >
                    {siteSettings.phone}
                  </a>
                </li>
              ) : null}
              {siteSettings?.whatsapp ? (
                <li className="flex items-center gap-2.5">
                  <PhoneIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>WhatsApp: {siteSettings.whatsapp}</span>
                </li>
              ) : null}
              {siteSettings?.contact_email ? (
                <li className="flex items-center gap-2.5">
                  <MailIcon className="h-4 w-4 shrink-0 text-emerald-400" />
                  <a
                    href={`mailto:${siteSettings.contact_email}`}
                    className="transition-colors hover:text-emerald-400"
                  >
                    {siteSettings.contact_email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-slate-300">
              About
            </Link>
            <Link href="/contact" className="hover:text-slate-300">
              Support
            </Link>
            <Link href="/properties" className="hover:text-slate-300">
              Browse Listings
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function FooterFallback() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 py-12 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-sm font-bold text-white">JaggaJamin Nepal</span>
          <span className="text-xs">© JaggaJamin Nepal. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
