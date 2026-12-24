import type { Metadata } from "next";
import { Suspense } from "react";
import { getSiteSettings } from "@/lib/api/public";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons/Icons";
import { InquiryForm } from "@/components/properties/InquiryForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with JaggaJamin Nepal for property inquiries and support.",
};

async function ContactContent() {
  const settings = await getSiteSettings();
  const brandName = settings?.website_name || "JaggaJamin Nepal";

  return (
    <div className="bg-slate-50/70 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 uppercase">
              Contact Us
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Speak with {brandName}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Have questions about a property, valuation, or scheduling a visit? Reach out to our team directly.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
                <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Office Address</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {settings?.address || "Kathmandu, Nepal"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
                <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Phone & WhatsApp</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {settings?.phone || "+977-01-5550100"}
                  </p>
                  {settings?.whatsapp ? (
                    <p className="mt-0.5 text-xs text-slate-500">
                      WhatsApp: {settings.whatsapp}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
                <MailIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Email</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {settings?.contact_email || "info@jaggajaminnepal.com"}
                  </p>
                </div>
              </div>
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
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
