export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface LaravelMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export interface LaravelLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginatedEnvelope<T> {
  status: "success";
  data: T[];
  links: LaravelLinks;
  meta: LaravelMeta;
}

export interface ResourceEnvelope<T> {
  status: "success";
  data: T;
  message?: string;
}

export interface ApiErrorBody {
  code?: string;
  message?: string;
  errors?: Record<string, string[]>;
  requestId?: string;
}
