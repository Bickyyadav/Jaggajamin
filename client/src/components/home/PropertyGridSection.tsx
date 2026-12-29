import Link from "next/link";
import type { PropertyGridSectionContent, PropertyOut } from "@/types/api";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface PropertyGridSectionProps {
  eyebrow: string;
  title: string;
  properties: PropertyOut[];
  config?: PropertyGridSectionContent;
  defaultViewAllHref?: string;
  backgroundClassName?: string;
}

export function PropertyGridSection({
  eyebrow,
  title,
  properties,
  config,
  defaultViewAllHref = "/properties",
  backgroundClassName = "border-t border-[#E7E6E2] bg-[#F7F6F2]",
}: PropertyGridSectionProps) {
  const limit = config?.limit ?? 8;
  const items = properties.slice(0, limit);
  const viewAllLabel = config?.view_all_label || "View All Properties";
  const viewAllLink = config?.view_all_link || defaultViewAllHref;

  return (
    <section className={`py-10 sm:py-20 ${backgroundClassName}`}>
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          subtitle={config?.subtitle}
          actionLabel={viewAllLabel}
          actionHref={viewAllLink}
        />

        {items.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-800">
              No properties published in this section yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon or browse all available listings across Nepal.
            </p>
            <Link
              href="/properties"
              className="mt-4 inline-flex items-center rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Browse All Properties
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
