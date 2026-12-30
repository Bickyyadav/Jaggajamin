import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CalculatorsView,
  type CalculatorTab,
} from "@/components/properties/CalculatorsView";

export const metadata: Metadata = {
  title: "Property Calculators | JaggaJamin Nepal",
  description:
    "Calculate home affordability, compare buying vs renting, and estimate monthly cost of living in Nepal.",
};

interface CalculatorsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function CalculatorsContent({ searchParams }: CalculatorsPageProps) {
  const resolved = await searchParams;
  const rawTab =
    typeof resolved.tab === "string"
      ? resolved.tab
      : Array.isArray(resolved.tab)
        ? resolved.tab[0]
        : "affordability";

  const validTab: CalculatorTab =
    rawTab === "buy-vs-rent" || rawTab === "cost-of-living"
      ? rawTab
      : "affordability";

  return <CalculatorsView initialTab={validTab} />;
}

export default function CalculatorsPage({ searchParams }: CalculatorsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-6 h-80 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <CalculatorsContent searchParams={searchParams} />
    </Suspense>
  );
}
