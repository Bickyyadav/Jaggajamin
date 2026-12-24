import type {
  FeaturedAgentsContent,
  HeroBannerContent,
  LocationOut,
  PopularLocationsContent,
  PromotionalSectionContent,
  PropertyGridSectionContent,
  PublicHomepageResponse,
  SearchPropertiesContent,
  TestimonialsContent,
} from "@/types/api";
import { HeroBannerSection } from "@/components/home/HeroBannerSection";
import { SearchPropertiesSection } from "@/components/home/SearchPropertiesSection";
import { PropertyGridSection } from "@/components/home/PropertyGridSection";
import { PopularLocationsSection } from "@/components/home/PopularLocationsSection";
import { FeaturedCategoriesSection } from "@/components/home/FeaturedCategoriesSection";
import { FeaturedAgentsSection } from "@/components/home/FeaturedAgentsSection";
import { PromotionalSection } from "@/components/home/PromotionalSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { AboutSection, CtaBannerSection } from "@/components/home/AboutAndCtaSection";

interface DynamicHomepageRendererProps {
  data: PublicHomepageResponse;
  allLocations?: LocationOut[];
}

export function DynamicHomepageRenderer({
  data,
  allLocations,
}: DynamicHomepageRendererProps) {
  const searchLocations =
    allLocations && allLocations.length > 0 ? allLocations : data.popular_locations;

  const enabledSections = [...data.sections]
    .filter((section) => section.is_enabled)
    .sort((a, b) => a.sort_order - b.sort_order);

  const hasHeroInSections = enabledSections.some((s) => s.section_type === "hero_banner");
  const hasCategoriesInSections = enabledSections.some(
    (s) => s.section_type === "featured_categories"
  );
  const hasAboutInSections = enabledSections.some((s) => s.section_type === "about_section");
  const hasPromoOrCta = enabledSections.some(
    (s) => s.section_type === "promotional_section" || s.section_type === "cta_section"
  );

  if (enabledSections.length === 0) {
    return (
      <>
        <HeroBannerSection
          banners={data.banners}
          locations={searchLocations}
          websiteName={data.site_settings?.website_name}
        />
        <FeaturedCategoriesSection categories={data.categories} />
        <PropertyGridSection
          eyebrow="Handpicked Listings"
          title="Featured Properties"
          properties={data.featured_properties}
          defaultViewAllHref="/properties?is_featured=true"
          config={{
            subtitle: "Explore verified standout homes, land plots, and commercial properties.",
            limit: 8,
            view_all_label: "View Featured",
            view_all_link: "/properties?is_featured=true",
          }}
        />
        <PopularLocationsSection locations={data.popular_locations} />
        <PropertyGridSection
          eyebrow="Just Listed"
          title="Latest Properties"
          properties={data.latest_properties}
          defaultViewAllHref="/properties?sort_by=newest"
          backgroundClassName="bg-white"
          config={{
            subtitle: "Freshly published listings across Nepal.",
            limit: 8,
            view_all_label: "View All Latest",
            view_all_link: "/properties?sort_by=newest",
          }}
        />
        <FeaturedAgentsSection agents={data.featured_agents} />
        <AboutSection siteSettings={data.site_settings} />
        <CtaBannerSection />
      </>
    );
  }

  const firstHeroSectionId = enabledSections.find(
    (s) => s.section_type === "hero_banner"
  )?.id;

  return (
    <>
      {!hasHeroInSections ? (
        <>
          <HeroBannerSection
            banners={data.banners}
            locations={searchLocations}
            websiteName={data.site_settings?.website_name}
          />
          {!hasCategoriesInSections && data.categories.length > 0 ? (
            <FeaturedCategoriesSection categories={data.categories} />
          ) : null}
        </>
      ) : null}

      {enabledSections.map((section) => {
        const content = section.content_json || {};

        switch (section.section_type) {
          case "hero_banner": {
            const shouldRenderCategoriesAfterHero =
              !hasCategoriesInSections &&
              data.categories.length > 0 &&
              section.id === firstHeroSectionId;
            return (
              <div key={section.id}>
                <HeroBannerSection
                  banners={data.banners}
                  locations={searchLocations}
                  config={content as HeroBannerContent}
                  websiteName={data.site_settings?.website_name}
                />
                {shouldRenderCategoriesAfterHero ? (
                  <FeaturedCategoriesSection categories={data.categories} />
                ) : null}
              </div>
            );
          }

          case "search_properties":
            return (
              <SearchPropertiesSection
                key={section.id}
                title={section.title}
                config={content as SearchPropertiesContent}
                locations={searchLocations}
              />
            );

          case "featured_categories":
            return (
              <FeaturedCategoriesSection
                key={section.id}
                title={section.title}
                subtitle={(content as { subtitle?: string }).subtitle}
                categories={data.categories}
              />
            );

          case "featured_properties":
            return (
              <PropertyGridSection
                key={section.id}
                eyebrow="Handpicked Listings"
                title={section.title}
                properties={data.featured_properties}
                config={content as PropertyGridSectionContent}
                defaultViewAllHref="/properties?is_featured=true"
              />
            );

          case "latest_properties":
            return (
              <PropertyGridSection
                key={section.id}
                eyebrow="New Arrivals"
                title={section.title}
                properties={data.latest_properties}
                config={content as PropertyGridSectionContent}
                defaultViewAllHref="/properties?sort_by=newest"
                backgroundClassName="bg-slate-50/70"
              />
            );

          case "popular_locations":
            return (
              <PopularLocationsSection
                key={section.id}
                title={section.title}
                locations={data.popular_locations}
                config={content as PopularLocationsContent}
              />
            );

          case "featured_agents":
            return (
              <FeaturedAgentsSection
                key={section.id}
                title={section.title}
                agents={data.featured_agents}
                config={content as FeaturedAgentsContent}
              />
            );

          case "promotional_section":
            return (
              <PromotionalSection
                key={section.id}
                title={section.title}
                config={content as unknown as PromotionalSectionContent}
              />
            );

          case "testimonials":
            return (
              <TestimonialsSection
                key={section.id}
                title={section.title}
                config={content as unknown as TestimonialsContent}
              />
            );

          case "about_section":
            return (
              <AboutSection key={section.id} siteSettings={data.site_settings} />
            );

          case "cta_section":
            return <CtaBannerSection key={section.id} />;

          default:
            return null;
        }
      })}

      {!hasAboutInSections ? <AboutSection siteSettings={data.site_settings} /> : null}

      {!hasPromoOrCta ? <CtaBannerSection /> : null}
    </>
  );
}
