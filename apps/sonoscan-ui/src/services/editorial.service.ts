import { fetchResource } from "@/lib/axios/resource";
import { SAMPLE_ARTICLES, SAMPLE_TESTIMONIALS } from "@/data/editorial";
import type { Article, Testimonial } from "@/types/catalog";

export function fetchArticles(): Promise<Article[]> {
  return fetchResource<Article[]>("/articles", SAMPLE_ARTICLES);
}

export function fetchTestimonials(): Promise<Testimonial[]> {
  return fetchResource<Testimonial[]>("/testimonials", SAMPLE_TESTIMONIALS);
}
