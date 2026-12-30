import type { TestimonialsContent } from "@/types/api";
import { StarIcon } from "@/components/icons/Icons";
import { SafeImage } from "@/components/ui/SafeImage";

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

  const subtitle =
    config.subtitle ||
    "Hear from families, homeowners, and investors who found their ideal property with us.";

  return (
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-10 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Minimalist Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[24px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#18181B] sm:mt-2.5 sm:text-[36px] sm:leading-[1.12] lg:text-[42px]">
            {title}
          </h2>
        </div>

        {/* Minimalist Editorial Grid */}
        <div className="no-scrollbar -mx-4 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-1 sm:gap-8 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-10">
          {items.map((item, idx) => (
            <article
              key={`${item.name}-${idx}`}
              className="group relative flex w-[84%] min-w-[265px] max-w-[330px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#E7E6E2] bg-white p-5 shadow-[0_14px_32px_-20px_rgba(24,24,27,0.2)] transition-colors duration-300 sm:w-auto sm:min-w-0 sm:max-w-none sm:rounded-none sm:border-0 sm:border-t sm:border-[#DEDCD6] sm:bg-transparent sm:p-0 sm:pt-6 sm:shadow-none"
            >
              {/* Animated top accent line */}
              <span
                aria-hidden="true"
                className="absolute -top-px left-0 hidden h-[1.5px] w-10 bg-[#1D352B] transition-all duration-500 ease-out group-hover:w-full sm:block"
              />

              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#1D352B]">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <StarIcon
                        key={starIdx}
                        filled={starIdx < (item.rating || 5)}
                        className="h-3.5 w-3.5"
                      />
                    ))}
                  </div>
                  <span
                    className="font-serif text-3xl leading-none text-[#1D352B]/20 select-none transition-colors duration-300 group-hover:text-[#1D352B]/40"
                    aria-hidden="true"
                  >
                    &rdquo;
                  </span>
                </div>

                <blockquote className="mt-3 text-[13.5px] leading-[1.65] text-[#27272A] sm:mt-4 sm:text-[14.5px] sm:leading-[1.7]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-5 flex items-center gap-3 sm:mt-7">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#E7E5DF] ring-1 ring-[#18181B]/10">
                  <SafeImage
                    src={item.avatar}
                    alt={item.name}
                    fallbackLabel={item.name.slice(0, 2).toUpperCase()}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display truncate text-[14px] font-semibold tracking-[-0.01em] text-[#18181B]">
                    {item.name}
                  </p>
                  {item.role ? (
                    <p className="truncate text-[12px] text-[#71717A]">
                      {item.role}
                    </p>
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
