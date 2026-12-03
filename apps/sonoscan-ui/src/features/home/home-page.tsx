import { AppPromo } from "./app-promo";
import { ArticlesSection } from "./articles-section";
import { CentreLocatorSection } from "./centre-locator";
import { ConditionsSection } from "./conditions-section";
import { HealthPackagesSection } from "./health-packages";
import { Hero } from "./hero";
import { HomeCollectionSection } from "./home-collection-section";
import { PopularTestsSection } from "./popular-tests";
import { ServiceActions } from "./service-actions";
import { TestimonialsSection } from "./testimonials-section";
import { TrustSection } from "./trust-section";

export function HomePage() {
  return (
    <>
      <Hero />
      <div className="pt-10 sm:pt-12">
        <ServiceActions />
      </div>
      <HealthPackagesSection />
      <PopularTestsSection />
      <ConditionsSection />
      <TrustSection />
      <HomeCollectionSection />
      <CentreLocatorSection />
      <TestimonialsSection />
      <ArticlesSection />
      <AppPromo />
    </>
  );
}
