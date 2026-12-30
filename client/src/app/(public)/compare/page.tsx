import type { Metadata } from "next";
import { Suspense } from "react";
import { getProperties, getPropertyBySlug } from "@/lib/api/public";
import { ComparePropertiesView } from "@/components/properties/ComparePropertiesView";

export const metadata: Metadata = {
  title: "Compare Properties | JaggaJamin Nepal",
  description:
    "Compare properties side by side by price, location, area, and specifications across Nepal.",
};

interface ComparePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] || "" : "";
}

async function CompareContent({ searchParams }: ComparePageProps) {
  const resolved = await searchParams;
  const slugA = getParam(resolved, "a");
  const slugB = getParam(resolved, "b");

  const [listRes, extraA, extraB] = await Promise.all([
    getProperties({ page_size: 48, sort_by: "newest" }),
    slugA ? getPropertyBySlug(slugA) : Promise.resolve(null),
    slugB ? getPropertyBySlug(slugB) : Promise.resolve(null),
  ]);

  const merged = Array.from(
    new Map(
      [
        ...(extraA ? [extraA] : []),
        ...(extraB ? [extraB] : []),
        ...listRes.items,
      ].map((item) => [item.id, item])
    ).values()
  );

  return (
    <ComparePropertiesView
      properties={merged}
      initialSlugA={slugA}
      initialSlugB={slugB}
    />
  );
}

export default function ComparePage({ searchParams }: ComparePageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        </div>
      }
    >
      <CompareContent searchParams={searchParams} />
    </Suspense>
  );
}
