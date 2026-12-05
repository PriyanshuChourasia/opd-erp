import { ConditionsSection } from "./conditions-section";
import { ContactCta } from "./contact-cta";
import { DoctorsSection } from "./doctors-section";
import { HealthPackagesSection } from "./health-packages";
import { Hero } from "./hero";
import { HomeCollectionSection } from "./home-collection-section";
import { LegacySection } from "./legacy-section";
import { NetworkSection } from "./network-section";
import { PopularTestsSection } from "./popular-tests";
import { SearchBand } from "./search-band";
import { ServiceActions } from "./service-actions";
import { SpecialitiesSection } from "./specialities-section";

export function HomePage() {
  return (
    <>
      <Hero />
      <SearchBand />
      <ServiceActions />
      <SpecialitiesSection />
      <LegacySection />
      <DoctorsSection />
      <HealthPackagesSection />
      <PopularTestsSection />
      <ConditionsSection />
      <HomeCollectionSection />
      <NetworkSection />
      <ContactCta />
    </>
  );
}
