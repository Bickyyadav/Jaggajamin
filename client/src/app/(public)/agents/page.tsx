import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPublicAgents } from "@/lib/api/public";
import {
  ArrowRightIcon,
  BuildingIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

export const metadata: Metadata = {
  title: "Real Estate Agents",
  description: "Connect with verified real estate advisors across Nepal.",
};

async function AgentsContent() {
  const agents = await getPublicAgents(false);

  return (
    <div className="bg-slate-50/70 py-12 sm:py-16">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 uppercase">
            Advisory Team
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Our Real Estate Agents
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Work directly with trusted property specialists who know Nepal&apos;s neighborhoods inside and out.
          </p>
        </div>

        {agents.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((agent) => {
              const count = agent.active_listings_count ?? 0;
              return (
                <article
                  key={agent.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <Link
                        href={`/agents/${agent.slug}`}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                      >
                        <SafeImage
                          src={agent.profile_image}
                          alt={agent.name}
                          fallbackLabel={agent.name.slice(0, 2).toUpperCase()}
                          className="h-full w-full"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/agents/${agent.slug}`}
                          className="block truncate text-lg font-bold text-slate-900 hover:text-emerald-700"
                        >
                          {agent.name}
                        </Link>
                        <p className="text-xs font-semibold text-emerald-700">
                          {agent.designation || "Property Advisor"}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                          <BuildingIcon className="h-3.5 w-3.5" />
                          <span>
                            {count} Active {count === 1 ? "Listing" : "Listings"}
                          </span>
                        </span>
                      </div>
                    </div>

                    {agent.bio ? (
                      <p className="mt-4 text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {agent.bio}
                      </p>
                    ) : null}

                    <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                      <a
                        href={`tel:${agent.phone.replace(/\s+/g, "")}`}
                        className="flex items-center gap-2 hover:text-emerald-700"
                      >
                        <PhoneIcon className="h-4 w-4 text-slate-400" />
                        <span>{agent.phone}</span>
                      </a>
                      <a
                        href={`mailto:${agent.email}`}
                        className="flex items-center gap-2 truncate hover:text-emerald-700"
                      >
                        <MailIcon className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate">{agent.email}</span>
                      </a>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <Link
                      href={`/properties?agent_id=${agent.id}`}
                      className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
                    >
                      View Listings
                    </Link>
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                      <span>Profile</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-800">No active agents listed yet.</p>
            <p className="mt-1 text-sm text-slate-500">
              Please reach out via our contact page for immediate assistance.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Contact Us
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AgentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-screen-2xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-64 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        </div>
      }
    >
      <AgentsContent />
    </Suspense>
  );
}
