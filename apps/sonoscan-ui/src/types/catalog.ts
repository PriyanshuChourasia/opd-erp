/**
 * Domain types for the Sonoscan catalogue.
 *
 * These mirror the shapes a real diagnostics API would return. Every price,
 * turnaround time and count in this build is **sample data** — the UI labels it
 * as such rather than presenting it as a service commitment.
 */

export type TestCategoryId =
  | "general"
  | "diabetes"
  | "heart"
  | "thyroid"
  | "liver"
  | "kidney"
  | "vitamins"
  | "women";

export interface TestCategory {
  id: TestCategoryId;
  name: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface DiagnosticTest {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  parameters: number;
  category: TestCategoryId;
  conditionIds: string[];
  sampleType: string;
  reportHours: number;
  price: number;
  originalPrice?: number;
  homeCollection: boolean;
  labVisit: boolean;
  preparation: string;
  markers: string[];
  faqs: Faq[];
  popular: boolean;
}

export type PackageCategoryId =
  | "general"
  | "men"
  | "women"
  | "senior"
  | "diabetes"
  | "comprehensive";

export interface PackageCategory {
  id: PackageCategoryId;
  name: string;
}

export type PackageAudience = "men" | "women" | "all";

export interface PackageGroup {
  name: string;
  markers: string[];
}

export interface HealthPackage {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: PackageCategoryId;
  audience: PackageAudience;
  parameters: number;
  reportHours: number;
  price: number;
  originalPrice: number;
  highlights: string[];
  groups: PackageGroup[];
  testIds: string[];
  popular: boolean;
}

export type ConditionIconKey =
  | "droplet"
  | "heart"
  | "thyroid"
  | "liver"
  | "kidney"
  | "anemia"
  | "vitamins"
  | "hormones"
  | "allergy"
  | "bone"
  | "women"
  | "wellness";

export interface HealthCondition {
  id: string;
  slug: string;
  name: string;
  summary: string;
  icon: ConditionIconKey;
  testIds: string[];
  packageIds: string[];
  markers: string[];
  guidance: string[];
}

export interface DiagnosticCentre {
  id: string;
  name: string;
  city: string;
  area: string;
  address: string;
  pincode: string;
  phone: string;
  hours: string;
  services: string[];
  homeCollection: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  publishedAt: string;
  tone: "mint" | "teal" | "sky" | "deep";
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  quote: string;
  rating: number;
  context: string;
}

export interface ServiceAction {
  id: string;
  title: string;
  description: string;
  icon: "book" | "prescription" | "report" | "centre";
  to: string;
}

export interface NetworkStat {
  label: string;
  value: string;
  hint: string;
}
