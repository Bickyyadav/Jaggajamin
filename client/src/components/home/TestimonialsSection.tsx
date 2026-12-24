import type { TestimonialsContent } from "@/types/api";
import { StarIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface TestimonialsSectionProps {
  title?: string;
  config: TestimonialsContent;
}

export function TestimonialsSection({
  title = "What Our Clients Say",
  config,
}: TestimonialsSectionProps) {
  const items = config.items || [];
  if (items.length === 0) return null;

  return (
    <section className="border-t border-slate-200/70 bg-gradient-to-b from-slate-50 to-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Client Stories"
          title={title}
          subtitle={
            config.subtitle ||
            "Hear from families, homeowners, and investors who found their ideal property with us."
          }
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <article
              key={`${item.name}-${idx}`}
              className="relative flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_18px_36px_-12px_rgba(6,78,59,0.12)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <StarIcon
                        key={starIdx}
                        filled={starIdx < (item.rating || 5)}
                        className="h-4 w-4"
                      />
                    ))}
                  </div>
                  <span className="font-serif text-3xl leading-none text-emerald-200 select-none">
                    &rdquo;
                  </span>
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 flex items-center gap-3.5 border-t border-slate-100 pt-4">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-emerald-200/70 bg-emerald-50 ring-2 ring-emerald-50">
                  <SafeImage
                    src={item.avatar}
                    alt={item.name}
                    fallbackLabel={item.name.slice(0, 2).toUpperCase()}
                    className="h-full w-full"
                  />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{item.name}</p>
                  {item.role ? (
                    <p className="text-xs font-medium text-slate-500">{item.role}</p>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
