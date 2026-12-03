import { fetchResource } from "@/lib/axios/resource";
import { SAMPLE_CONDITIONS } from "@/data/conditions";
import type { HealthCondition } from "@/types/catalog";

export function fetchConditions(): Promise<HealthCondition[]> {
  return fetchResource<HealthCondition[]>("/health-conditions", SAMPLE_CONDITIONS);
}

export function fetchConditionBySlug(slug: string): Promise<HealthCondition> {
  const condition = SAMPLE_CONDITIONS.find((item) => item.slug === slug);
  if (!condition) {
    return Promise.reject(new Error(`No sample health condition exists for "${slug}".`));
  }
  return fetchResource<HealthCondition>(`/health-conditions/${slug}`, condition);
}
