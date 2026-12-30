import type {
  FeaturedAgentsContent,
  FeaturedCategoriesContent,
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
import { HandpickedPropertiesSection } from "@/components/home/handpicked-properties";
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
  const hasPopularLocationsInSections = enabledSections.some(
    (s) => s.section_type === "popular_locations"
  );
  const featuredPropertiesSection = enabledSections.find(
    (s) => s.section_type === "featured_properties"
  );
  const hasPromoOrCta = enabledSections.some(
    (s) => s.section_type === "promotional_section" || s.section_type === "cta_section"
  );

  const handpickedPool =
    data.featured_properties.length > 0
      ? data.featured_properties
      : data.latest_properties;

  const highlightsPool = Array.from(
    new Map(
      [...data.featured_properties, ...data.latest_properties].map((p) => [p.id, p])
    ).values()
  );

  if (enabledSections.length === 0) {
    return (
      <>
        <HeroBannerSection
          banners={data.banners}
          locations={searchLocations}
          websiteName={data.site_settings?.website_name}
        />
        <FeaturedCategoriesSection
          categories={data.categories}
          properties={handpickedPool}
          locations={searchLocations}
        />
        <PopularLocationsSection locations={data.popular_locations} />
        <HandpickedPropertiesSection
          properties={handpickedPool}
          defaultViewAllHref="/properties"
        />
        <PropertyGridSection
          eyebrow="Just Listed"
          title="Latest Properties"
          properties={data.latest_properties}
          defaultViewAllHref="/properties?sort_by=newest"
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
            <FeaturedCategoriesSection
              categories={data.categories}
              properties={handpickedPool}
              locations={searchLocations}
            />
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
                  <FeaturedCategoriesSection
                    categories={data.categories}
                    properties={handpickedPool}
                    locations={searchLocations}
                  />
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

          case "featured_categories": {
            const catContent = content as FeaturedCategoriesContent;
            return (
              <FeaturedCategoriesSection
                key={section.id}
                title={section.title}
                subtitle={catContent.subtitle}
                categories={data.categories}
                properties={highlightsPool}
                locations={searchLocations}
                priceSnapshot={catContent.price_snapshot}
                recommendedPropertyIds={catContent.recommended_property_ids}
                trendingPropertyIds={catContent.trending_property_ids}
              />
            );
          }

          case "featured_properties":
            if (hasPopularLocationsInSections) {
              return null;
            }
            return (
              <HandpickedPropertiesSection
                key={section.id}
                eyebrow="Handpicked Properties"
                title={section.title || "Exceptional properties worth exploring."}
                properties={handpickedPool}
                config={content as PropertyGridSectionContent}
                defaultViewAllHref="/properties"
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
              />
            );

          case "popular_locations": {
            const featuredContent = (featuredPropertiesSection?.content_json ||
              {}) as PropertyGridSectionContent;
            return (
              <div key={section.id}>
                <PopularLocationsSection
                  title={section.title}
                  locations={data.popular_locations}
                  config={content as PopularLocationsContent}
                />
                {featuredPropertiesSection ? (
                  <HandpickedPropertiesSection
                    eyebrow="Handpicked Properties"
                    title={
                      featuredPropertiesSection.title ||
                      "Exceptional properties worth exploring."
                    }
                    properties={handpickedPool}
                    config={featuredContent}
                    defaultViewAllHref="/properties"
                  />
                ) : null}
              </div>
            );
          }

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
