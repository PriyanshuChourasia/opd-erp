import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { fetchArticles, fetchTestimonials } from "@/services/editorial.service";

export function useArticles() {
  return useQuery({
    queryKey: queryKeys.editorial.articles,
    queryFn: fetchArticles,
    staleTime: 10 * 60_000,
  });
}

export function useTestimonials() {
  return useQuery({
    queryKey: queryKeys.editorial.testimonials,
    queryFn: fetchTestimonials,
    staleTime: 10 * 60_000,
  });
}
