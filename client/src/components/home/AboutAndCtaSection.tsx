import Link from "next/link";
import type { SiteSettingsOut } from "@/types/api";
import { ArrowRightIcon, CheckCircleIcon, ShieldCheckIcon } from "@/components/icons/Icons";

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
  const brandName = siteSettings?.website_name || "JaggaJamin Nepal";
  const aboutSummary =
    (typeof siteSettings?.footer_content?.about_text === "string" &&
      siteSettings.footer_content.about_text) ||
    "We help buyers, renters, and investors discover verified homes, residential land, and commercial properties across Nepal with complete confidence.";

  return (
    <section className="border-t border-slate-200/70 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 uppercase">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              About {brandName}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Your Trusted Partner for Property Decisions in Nepal
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{aboutSummary}</p>

            <ul className="mt-6 space-y-3">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <span>Learn More About Us</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/agents"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-800"
              >
                Meet Our Advisors
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <p className="text-3xl font-extrabold text-emerald-700">77</p>
                <p className="mt-1 text-sm font-bold text-slate-900">District Coverage</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Hierarchical province, district, and municipality property discovery.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-emerald-700 p-6 text-white">
                <p className="text-3xl font-extrabold">100%</p>
                <p className="mt-1 text-sm font-bold">Verified Listings</p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-100">
                  Reviewed by our team before publishing to the public marketplace.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white">
                <p className="text-3xl font-extrabold text-emerald-400">Direct</p>
                <p className="mt-1 text-sm font-bold">Agent Support</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Schedule site visits and request callbacks directly on any listing.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <p className="text-3xl font-extrabold text-slate-900">NPR</p>
                <p className="mt-1 text-sm font-bold text-slate-900">Local Area Units</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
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
    <section className="bg-slate-50 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-teal-800 p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ready to Buy, Rent, or Invest in Nepal Real Estate?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100 sm:text-base">
              Speak with our property advisors for personalized recommendations, site visits,
              and verified market guidance.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 shadow-sm transition-colors hover:bg-emerald-50"
            >
              <span>Explore Listings</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20"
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
