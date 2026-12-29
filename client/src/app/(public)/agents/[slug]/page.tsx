import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProperties, getPublicAgentBySlug } from "@/lib/api/public";
import {
  BuildingIcon,
  ChevronLeftIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { InquiryForm } from "@/components/properties/InquiryForm";

async function AgentProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = await getPublicAgentBySlug(slug);
  if (!agent) {
    notFound();
  }

  const listings = await getProperties({ agent_id: agent.id, page_size: 12 });

  return (
    <div className="bg-slate-50/70 py-10 sm:py-14">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/agents"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span>Back to All Agents</span>
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <SafeImage
                    src={agent.profile_image}
                    alt={agent.name}
                    fallbackLabel={agent.name.slice(0, 2).toUpperCase()}
                    className="h-full w-full"
                  />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    <BuildingIcon className="h-3.5 w-3.5" />
                    <span>{listings.meta.total} Active Listings</span>
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {agent.name}
                  </h1>
                  <p className="text-sm font-semibold text-emerald-700">
                    {agent.designation || "Property Advisor"}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                    <a
                      href={`tel:${agent.phone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 hover:text-emerald-700"
                    >
                      <PhoneIcon className="h-4 w-4 text-emerald-600" />
                      <span>{agent.phone}</span>
                    </a>
                    <a
                      href={`mailto:${agent.email}`}
                      className="inline-flex items-center gap-1.5 hover:text-emerald-700"
                    >
                      <MailIcon className="h-4 w-4 text-emerald-600" />
                      <span>{agent.email}</span>
                    </a>
                  </div>
                </div>
              </div>

              {agent.bio ? (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <h2 className="text-base font-bold text-slate-900">About {agent.name}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                    {agent.bio}
                  </p>
                </div>
              ) : null}
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Properties Listed by {agent.name}
              </h2>
              {listings.items.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {listings.items.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  No published listings assigned to this agent yet.
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <InquiryForm
              assignedAgentId={agent.id}
              defaultInquiryType="Agent Contact"
              heading={`Contact ${agent.name}`}
              subheading="Send a direct message to discuss buying, selling, or scheduling a property tour."
            />
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function AgentDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-screen-2xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      }
    >
      <AgentProfileContent params={props.params} />
    </Suspense>
  );
}
