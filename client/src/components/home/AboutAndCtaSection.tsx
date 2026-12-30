import Link from "next/link";
import type { SiteSettingsOut } from "@/types/api";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/icons/Icons";

interface AboutAndCtaSectionProps {
  siteSettings?: SiteSettingsOut | null;
  showAbout?: boolean;
  showCta?: boolean;
}

const TRUST_POINTS = [
  "Verified property ownership and legal documentation checks",
  "Direct connection with experienced local real estate advisors",
  "Transparent NPR pricing across residential, land, and commercial deals",
  "Coverage across Kathmandu Valley, Pokhara, Chitwan, and major hubs",
];

export function AboutSection({ siteSettings }: { siteSettings?: SiteSettingsOut | null }) {
  const aboutSummary =
    (typeof siteSettings?.footer_content?.about_text === "string" &&
      siteSettings.footer_content.about_text) ||
    "We help buyers, renters, and investors discover verified homes, residential land, and commercial properties across Nepal with complete confidence.";

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-9 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-[22px] leading-snug font-bold tracking-tight text-slate-900 sm:text-3xl">
              Your Trusted Partner for Property Decisions in Nepal
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-slate-600 sm:mt-4 sm:text-base">{aboutSummary}</p>

            <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[13px] text-slate-700 sm:text-sm">
                  <CheckCircleIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 sm:h-5 sm:w-5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                href="/about"
                className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D352B] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#152820] sm:justify-start sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>Learn More About Us</span>
                <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
              </Link>
              <Link
                href="/agents"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:border-[#1D352B] hover:bg-[#1D352B] hover:text-white sm:justify-start sm:px-6 sm:py-3 sm:text-sm"
              >
                Meet Our Advisors
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs sm:rounded-3xl sm:bg-slate-50/90 sm:p-6">
                <p className="text-xl font-extrabold text-emerald-700 sm:text-3xl">77</p>
                <p className="mt-1 text-[13px] font-bold text-slate-900 sm:text-sm">District Coverage</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs sm:leading-relaxed">
                  Hierarchical province, district, and municipality property discovery.
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-600/30 bg-gradient-to-br from-emerald-700 to-teal-800 p-3.5 text-white shadow-lg shadow-emerald-950/15 sm:rounded-3xl sm:p-6">
                <p className="text-xl font-extrabold sm:text-3xl">100%</p>
                <p className="mt-1 text-[13px] font-bold sm:text-sm">Verified Listings</p>
                <p className="mt-1 text-[11px] leading-snug text-emerald-100 sm:text-xs sm:leading-relaxed">
                  Reviewed by our team before publishing to the public marketplace.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-3.5 text-white shadow-lg sm:rounded-3xl sm:p-6">
                <p className="text-xl font-extrabold text-emerald-400 sm:text-3xl">Direct</p>
                <p className="mt-1 text-[13px] font-bold sm:text-sm">Agent Support</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-300 sm:text-xs sm:leading-relaxed">
                  Schedule site visits and request callbacks directly on any listing.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs sm:rounded-3xl sm:bg-slate-50/90 sm:p-6">
                <p className="text-xl font-extrabold text-slate-900 sm:text-3xl">NPR</p>
                <p className="mt-1 text-[13px] font-bold text-slate-900 sm:text-sm">Local Area Units</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs sm:leading-relaxed">
                  Ropani, Aana, Paisa, Bigha, Kattha, and Sq. Ft. specifications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBannerSection() {
  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl border border-emerald-700/30 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 p-6 text-white shadow-[0_24px_50px_-18px_rgba(6,78,59,0.45)] sm:flex-row sm:items-center sm:rounded-3xl sm:p-12">
          <div className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="relative max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ready to Buy, Rent, or Invest in Nepal Real Estate?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-emerald-100 sm:text-base">
              Speak with our property advisors for personalized recommendations, site visits,
              and verified market guidance.
            </p>
          </div>
          <div className="relative flex w-full shrink-0 flex-wrap gap-3 sm:w-auto">
            <Link
              href="/properties"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-emerald-900 shadow-md transition-all hover:bg-emerald-50 sm:w-auto"
            >
              <span>Explore Listings</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:w-auto"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutAndCtaFallback({
  siteSettings,
  showAbout = true,
  showCta = true,
}: AboutAndCtaSectionProps) {
  return (
    <>
      {showAbout ? <AboutSection siteSettings={siteSettings} /> : null}
      {showCta ? <CtaBannerSection /> : null}
    </>
  );
}
