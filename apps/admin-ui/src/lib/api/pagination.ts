import type { Paginated, PaginatedEnvelope } from "@/types/api";

/**
 * Laravel resource collections return `data` plus `meta.current_page` etc.
 * UI tables use one normalized shape so pagination logic is not duplicated.
 */
export function toPaginated<T>(envelope: PaginatedEnvelope<T>): Paginated<T> {
  const meta = envelope.meta;
  return {
    items: envelope.data,
    total: meta.total,
    page: meta.current_page,
    pageSize: meta.per_page,
    pageCount: Math.max(meta.last_page, 1),
  };
}
