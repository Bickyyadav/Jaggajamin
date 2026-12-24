import Link from "next/link";
import type { AgentOut, FeaturedAgentsContent } from "@/types/api";
import {
  ArrowRightIcon,
  BuildingIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface FeaturedAgentsSectionProps {
  title?: string;
  agents: AgentOut[];
  config?: FeaturedAgentsContent;
}

export function FeaturedAgentsSection({
  title = "Meet Our Featured Agents",
  agents,
  config,
}: FeaturedAgentsSectionProps) {
  const limit = config?.limit ?? 6;
  const items = agents.slice(0, limit);

  if (items.length === 0) return null;

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Trusted Advisors"
          title={title}
          subtitle={
            config?.subtitle ||
            "Connect with experienced real estate specialists dedicated to transparent deals."
          }
          actionLabel="View All Agents"
          actionHref="/agents"
        />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((agent) => {
            const listingsCount = agent.active_listings_count ?? 0;
            return (
              <article
                key={agent.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"
              >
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
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="block truncate text-lg font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {agent.name}
                    </Link>
                    <p className="text-xs font-semibold text-emerald-700">
                      {agent.designation || "Property Advisor"}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                      <BuildingIcon className="h-3.5 w-3.5" />
                      <span>
                        {listingsCount} Active {listingsCount === 1 ? "Listing" : "Listings"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <a
                    href={`tel:${agent.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 transition-colors hover:text-emerald-700"
                  >
                    <PhoneIcon className="h-4 w-4 text-slate-400" />
                    <span>{agent.phone}</span>
                  </a>
                  <a
                    href={`mailto:${agent.email}`}
                    className="flex items-center gap-2 truncate transition-colors hover:text-emerald-700"
                  >
                    <MailIcon className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{agent.email}</span>
                  </a>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <Link
                    href={`/properties?agent_id=${agent.id}`}
                    className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
                  >
                    Browse listings
                  </Link>
                  <Link
                    href={`/agents/${agent.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <span>View Profile</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
