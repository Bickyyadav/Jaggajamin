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
    <section className="border-t border-[#E7E6E2] bg-[#F7F6F2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        {/* Minimalist Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#1D352B]"
              aria-hidden="true"
            />
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#71717A] uppercase">
              Client Stories
            </p>
          </div>
          <h2 className="font-display mt-2.5 text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[36px] lg:text-[42px]">
            {title}
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#52525B] sm:text-[15px]">
            {subtitle}
          </p>
        </div>

        {/* Minimalist Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-10">
          {items.map((item, idx) => (
            <article
              key={`${item.name}-${idx}`}
              className="group relative flex flex-col justify-between border-t border-[#DEDCD6] pt-6 transition-colors duration-300"
            >
              {/* Animated top accent line */}
              <span
                aria-hidden="true"
                className="absolute -top-px left-0 h-[1.5px] w-10 bg-[#1D352B] transition-all duration-500 ease-out group-hover:w-full"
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

                <blockquote className="mt-4 text-[14.5px] leading-[1.7] text-[#27272A]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-7 flex items-center gap-3">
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
