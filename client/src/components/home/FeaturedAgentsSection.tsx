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
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-12 sm:py-20">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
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

        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {items.map((agent) => {
            const listingsCount = agent.active_listings_count ?? 0;
            return (
              <article
                key={agent.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1D352B] bg-white shadow-[0_6px_24px_-8px_rgba(24,24,27,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-14px_rgba(29,53,43,0.22)]"
              >
                {/* Top accent bar */}
                <div className="h-1 w-full bg-[#1D352B]" aria-hidden="true" />

                <div className="flex flex-1 flex-col justify-between p-4.5 sm:p-6">
                  <div>
                    {/* Agent Header */}
                    <div className="flex items-start gap-3.5 sm:gap-4">
                      <Link
                        href={`/agents/${agent.slug}`}
                        className="relative h-14 w-14 shrink-0 rounded-2xl ring-2 ring-[#1D352B]/15 ring-offset-2 transition-transform duration-300 group-hover:scale-[1.03] sm:h-18 sm:w-18"
                      >
                        <SafeImage
                          src={agent.profile_image}
                          alt={agent.name}
                          fallbackLabel={agent.name.slice(0, 2).toUpperCase()}
                          className="h-full w-full rounded-2xl object-cover"
                        />
                        <span
                          className="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#1D352B]"
                          aria-hidden="true"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/agents/${agent.slug}`}
                          className="font-display block truncate text-[19px] leading-snug font-semibold tracking-[-0.02em] text-[#18181B] transition-colors group-hover:text-[#1D352B]"
                        >
                          {agent.name}
                        </Link>
                        <p className="mt-0.5 truncate text-[12.5px] font-medium text-[#52525B]">
                          {agent.designation || "Property Advisor"}
                        </p>
                        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#1D352B]/15 bg-[#F7F6F2] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#1D352B]">
                          <BuildingIcon className="h-3 w-3 shrink-0" />
                          <span>
                            {listingsCount} Active{" "}
                            {listingsCount === 1 ? "Listing" : "Listings"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {agent.bio ? (
                      <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-[#71717A]">
                        {agent.bio}
                      </p>
                    ) : null}

                    {/* Contact Info */}
                    <div className="mt-5 space-y-1.5 border-t border-[#E7E6E2] pt-4 text-[13px] text-[#52525B]">
                      <a
                        href={`tel:${agent.phone.replace(/\s+/g, "")}`}
                        className="group/contact -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F7F6F2] hover:text-[#18181B]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F7F6F2] text-[#1D352B] transition-colors group-hover/contact:bg-[#1D352B] group-hover/contact:text-white">
                          <PhoneIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-medium tabular-nums">
                          {agent.phone}
                        </span>
                      </a>
                      <a
                        href={`mailto:${agent.email}`}
                        className="group/contact -mx-2 flex items-center gap-2.5 truncate rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F7F6F2] hover:text-[#18181B]"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F7F6F2] text-[#1D352B] transition-colors group-hover/contact:bg-[#1D352B] group-hover/contact:text-white">
                          <MailIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate font-medium">
                          {agent.email}
                        </span>
                      </a>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E7E6E2] pt-4">
                    <Link
                      href={`/properties?agent_id=${agent.id}`}
                      className="text-[12px] font-medium text-[#71717A] underline-offset-4 transition-colors hover:text-[#1D352B] hover:underline"
                    >
                      Browse listings
                    </Link>
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1D352B] px-4.5 py-2 text-[12px] font-semibold text-white shadow-xs transition-all hover:bg-[#152820]"
                    >
                      <span>View Profile</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
