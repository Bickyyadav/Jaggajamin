import type { Metadata } from "next";
import { Suspense } from "react";
import { getSiteSettings } from "@/lib/api/public";
import { CheckCircleIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons/Icons";
import { InquiryForm } from "@/components/properties/InquiryForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with JaggaJamin Nepal for property inquiries and support.",
};

async function ContactContent() {
  const settings = await getSiteSettings();
  const brandName = settings?.website_name || "JaggaJamin Nepal";
  const phone = settings?.phone || "+977-01-5550100";
  const email = settings?.contact_email || "info@jaggajaminnepal.com";

  return (
    <div className="bg-[#F7F6F2] py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1D352B]/20 bg-[#1D352B] px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-white uppercase shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
              Contact Us
            </span>
            <h1 className="font-display mt-3.5 text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-4xl lg:text-[42px]">
              Speak with {brandName}
            </h1>
            <p className="mt-3 text-[14px] leading-relaxed text-[#52525B] sm:text-[15px]">
              Have questions about a property, valuation, or scheduling a visit? Reach out to our team directly.
            </p>

            <div className="mt-7 space-y-3.5">
              <div className="flex items-start gap-3.5 rounded-[10px] border border-[#E7E6E2] bg-white p-4.5 transition-colors hover:border-[#1D352B]/35 sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2]">
                  <MapPinIcon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[#71717A] uppercase">
                    Office Address
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#18181B]">
                    {settings?.address || "Kathmandu, Nepal"}
                  </p>
                </div>
              </div>

              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="group flex items-start gap-3.5 rounded-[10px] border border-[#E7E6E2] bg-white p-4.5 transition-colors hover:border-[#1D352B]/35 sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2] transition-colors group-hover:bg-[#1D352B] group-hover:text-white">
                  <PhoneIcon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[#71717A] uppercase">
                    Phone &amp; WhatsApp
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-[#18181B] tabular-nums transition-colors group-hover:text-[#1D352B]">
                    {phone}
                  </p>
                  {settings?.whatsapp ? (
                    <p className="mt-0.5 text-xs text-[#71717A]">
                      WhatsApp: {settings.whatsapp}
                    </p>
                  ) : null}
                </div>
              </a>

              <a
                href={`mailto:${email}`}
                className="group flex items-start gap-3.5 rounded-[10px] border border-[#E7E6E2] bg-white p-4.5 transition-colors hover:border-[#1D352B]/35 sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#F7F6F2] text-[#1D352B] ring-1 ring-[#E7E6E2] transition-colors group-hover:bg-[#1D352B] group-hover:text-white">
                  <MailIcon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[#71717A] uppercase">
                    Email
                  </h2>
                  <p className="mt-1 truncate text-sm font-semibold text-[#18181B] transition-colors group-hover:text-[#1D352B]">
                    {email}
                  </p>
                </div>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[10px] border border-[#E7E6E2] bg-white/70 px-4.5 py-3 text-xs font-medium text-[#1D352B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="h-4 w-4 shrink-0" />
                Verified Local Advisors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="h-4 w-4 shrink-0" />
                24h Response Time
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm
              defaultInquiryType="General"
              heading="Send Us a Message"
              subheading="We typically respond to all property and general inquiries within one business day."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-screen-2xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
