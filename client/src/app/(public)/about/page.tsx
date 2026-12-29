import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicPageBySlug, getSiteSettings } from "@/lib/api/public";
import { AboutSection, CtaBannerSection } from "@/components/home/AboutAndCtaSection";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn more about JaggaJamin Nepal and our real estate services.",
};

async function AboutContent() {
  const [cmsPage, siteSettings] = await Promise.all([
    getPublicPageBySlug("about-us"),
    getSiteSettings(),
  ]);

  return (
    <div>
      {cmsPage ? (
        <section className="bg-[#F7F6F2] pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[12px] border border-[#E7E6E2] bg-white p-6 shadow-[0_16px_40px_-18px_rgba(24,24,27,0.1)] sm:p-10 lg:p-12">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#1D352B]" aria-hidden="true" />
              <span className="inline-flex items-center gap-2 rounded-full border border-[#1D352B]/20 bg-[#1D352B] px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-white uppercase shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                About Us
              </span>
              <h1 className="font-display mt-4 max-w-3xl text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-4xl lg:text-[42px]">
                {cmsPage.title}
              </h1>
              <div
                className="mt-6 max-w-3xl space-y-4 text-[15px] leading-relaxed text-[#52525B] sm:text-base [&_h2]:mt-8 [&_h2]:border-t [&_h2]:border-[#E7E6E2] [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-[#18181B] [&_p]:leading-relaxed [&_strong]:font-semibold [&_strong]:text-[#18181B] [&_ul]:space-y-2.5 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:marker:text-[#1D352B]"
                dangerouslySetInnerHTML={{ __html: cmsPage.content }}
              />
            </div>
          </div>
        </section>
      ) : null}

      <AboutSection siteSettings={siteSettings} />
      <CtaBannerSection />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16">
          <div className="h-10 w-56 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-6 h-48 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
