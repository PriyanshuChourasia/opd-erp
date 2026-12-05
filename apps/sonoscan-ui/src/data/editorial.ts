import type { Article, Testimonial } from "@/types/catalog";

/** SAMPLE editorial content — written for this prototype, not published articles. */
export const SAMPLE_ARTICLES: Article[] = [
  {
    id: "lipid-numbers",
    slug: "reading-your-lipid-profile",
    title: "Reading your lipid profile: what the numbers mean together",
    excerpt:
      "Cholesterol is rarely about one number. A short guide to how total, HDL, LDL and triglycerides are read as a set.",
    category: "Heart health",
    readMinutes: 6,
    publishedAt: "2026-11-18",
    tone: "teal",
  },
  {
    id: "fasting-basics",
    slug: "why-fasting-matters",
    title: "Why fasting matters before some blood tests",
    excerpt:
      "Fasting is not a rule for every test. Here is why some panels ask for it and others do not.",
    category: "Test preparation",
    readMinutes: 4,
    publishedAt: "2026-11-11",
    tone: "mint",
  },
  {
    id: "hba1c-view",
    slug: "hba1c-three-month-view",
    title: "HbA1c and the three-month view of blood sugar",
    excerpt:
      "A single reading and a three-month average answer different questions. What each one can and cannot tell you.",
    category: "Diabetes",
    readMinutes: 5,
    publishedAt: "2026-11-04",
    tone: "deep",
  },
  {
    id: "vitamin-d-desk",
    slug: "vitamin-d-and-desk-bound-routines",
    title: "Vitamin D and desk-bound routines",
    excerpt:
      "Why indoor work and low daylight hours come up so often when vitamin D status is reviewed.",
    category: "Nutrition",
    readMinutes: 4,
    publishedAt: "2026-10-28",
    tone: "sky",
  },
];

/** SAMPLE testimonials — fictional, for layout purposes only. */
export const SAMPLE_TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Sample reviewer",
    city: "Mumbai",
    quote:
      "The collection visit was calm and on time, and the report arrived in the app the same evening. Everything was explained clearly.",
    rating: 5,
    context: "Home collection",
  },
  {
    id: "t2",
    name: "Sample reviewer",
    city: "Pune",
    quote:
      "Booking a package for my parents took a couple of minutes, and the follow-up call about their reports was genuinely helpful.",
    rating: 5,
    context: "Senior care package",
  },
  {
    id: "t3",
    name: "Sample reviewer",
    city: "Bengaluru",
    quote:
      "I could see which panels were included before booking, which made comparing two packages much easier.",
    rating: 4,
    context: "Annual check-up",
  },
];
