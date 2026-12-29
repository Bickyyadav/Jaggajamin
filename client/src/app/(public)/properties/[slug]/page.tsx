import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPropertyBySlug } from "@/lib/api/public";
import { PropertyDetailView } from "@/components/properties/PropertyDetailView";

async function PropertyDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) {
    notFound();
  }
  return <PropertyDetailView property={property} />;
}

function PropertyDetailSkeleton() {
  return (
    <div className="mx-auto max-w-screen-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="aspect-[16/10] animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-slate-100 lg:col-span-4" />
      </div>
    </div>
  );
}

export default function PropertyDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<PropertyDetailSkeleton />}>
      <PropertyDetailLoader params={props.params} />
    </Suspense>
  );
}
