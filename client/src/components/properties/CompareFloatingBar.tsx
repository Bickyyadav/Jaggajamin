"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCompare } from "@/context/CompareContext";
import { ArrowRightIcon, CloseIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

export function CompareFloatingBar() {
  const pathname = usePathname();
  const { items, removeCompare, clearCompare } = useCompare();

  if (items.length === 0 || pathname === "/compare") {
    return null;
  }

  const params = new URLSearchParams();
  if (items[0]) params.set("a", items[0].slug);
  if (items[1]) params.set("b", items[1].slug);
  const compareHref = `/compare?${params.toString()}`;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 sm:bottom-5 sm:px-6">
      <div className="pointer-events-auto mx-auto flex max-w-3xl flex-col gap-2.5 rounded-2xl border border-[#E7E6E2] bg-[#FDFCF9]/95 p-3 shadow-[0_20px_48px_-14px_rgba(24,24,27,0.32)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#ECEAE4] bg-white px-2.5 py-1.5"
            >
              <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-[#E7E5DF]">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-semibold text-[#18181B]">
                  {item.title}
                </p>
                <p className="truncate text-[10px] font-medium text-[#047857]">
                  {item.priceLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeCompare(item.id)}
                aria-label={`Remove property ${idx + 1} from comparison`}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-[#F7F6F2] hover:text-[#18181B]"
              >
                <CloseIcon className="h-3 w-3" />
              </button>
            </div>
          ))}

          {items.length === 1 ? (
            <div className="hidden flex-1 items-center justify-center rounded-xl border border-dashed border-[#D4D4D8] px-3 py-2 text-[11px] font-medium text-[#71717A] sm:flex">
              Select 1 more property to compare
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-semibold text-[#52525B] transition-colors hover:bg-[#F7F6F2] hover:text-[#18181B]"
          >
            Clear
          </button>
          <Link
            href={compareHref}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D352B] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#152820]"
          >
            <span>Compare ({items.length}/2)</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
