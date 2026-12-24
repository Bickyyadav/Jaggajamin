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
    <section className="bg-slate-50 py-16 sm:py-20">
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
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <StarIcon
                      key={starIdx}
                      filled={starIdx < (item.rating || 5)}
                      className="h-4 w-4"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-emerald-50">
                  <SafeImage
                    src={item.avatar}
                    alt={item.name}
                    fallbackLabel={item.name.slice(0, 2).toUpperCase()}
                    className="h-full w-full"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  {item.role ? (
                    <p className="text-xs text-slate-500">{item.role}</p>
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
