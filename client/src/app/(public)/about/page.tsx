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
        <section className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 uppercase">
              About Us
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {cmsPage.title}
            </h1>
            <div
              className="mt-6 space-y-4 text-base leading-relaxed text-slate-700 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: cmsPage.content }}
            />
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
