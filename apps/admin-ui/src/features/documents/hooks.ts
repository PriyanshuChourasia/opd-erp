import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { documentCategoriesService, documentsService } from "./api/documents.service";
import type {
  DocumentCategoryInput,
  DocumentListParams,
  UpdateDocumentInput,
} from "./types";

export function useDocuments(params: DocumentListParams) {
  return useQuery({
    queryKey: queryKeys.documents.list(params),
    queryFn: () => documentsService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: queryKeys.documents.detail(id),
    queryFn: () => documentsService.get(id),
    enabled: Boolean(id),
  });
}

export function useDocumentVersions(id: string) {
  return useQuery({
    queryKey: queryKeys.documents.versions(id),
    queryFn: () => documentsService.versions(id),
    enabled: Boolean(id),
  });
}

export function useDocumentAccess(id: string) {
  return useQuery({
    queryKey: queryKeys.documents.access(id),
    queryFn: () => documentsService.access(id),
    enabled: Boolean(id),
  });
}

export function useDocumentAudit(id: string, page: number) {
  return useQuery({
    queryKey: queryKeys.documents.audit(id, { page }),
    queryFn: () => documentsService.audit(id, { page }),
    enabled: Boolean(id),
  });
}

export function useAccessCandidates(search: string) {
  return useQuery({
    queryKey: queryKeys.documents.candidates(search),
    queryFn: () => documentsService.accessCandidates(search),
    placeholderData: (previous) => previous,
  });
}

export function useDocumentStats(enabled = true) {
  return useQuery({
    queryKey: queryKeys.documents.stats,
    queryFn: () => documentsService.stats(),
    enabled,
  });
}

export function useDocumentHealth(enabled = true) {
  return useQuery({
    queryKey: queryKeys.documents.health,
    queryFn: () => documentsService.health(),
    enabled,
  });
}

export function useDocumentCategories(params?: { search?: string; pageSize?: number }) {
  return useQuery({
    queryKey: queryKeys.documentCategories.list(params ?? {}),
    queryFn: () => documentCategoriesService.list(params),
  });
}

export function useDocumentCategoryOptions() {
  return useQuery({
    queryKey: queryKeys.documentCategories.options,
    queryFn: () => documentCategoriesService.list({ pageSize: 100 }),
    staleTime: 60_000,
  });
}

function useInvalidateDocument(id?: string) {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.documentCategories.all });
    if (id) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.versions(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.access(id) });
    }
  };
}

export function useUpdateDocument(id: string) {
  const invalidate = useInvalidateDocument(id);

  return useMutation({
    mutationFn: (input: UpdateDocumentInput) => documentsService.update(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteDocument() {
  const invalidate = useInvalidateDocument();

  return useMutation({
    mutationFn: (id: string) => documentsService.remove(id),
    onSuccess: invalidate,
  });
}

export function useRestoreDocument() {
  const invalidate = useInvalidateDocument();

  return useMutation({
    mutationFn: (id: string) => documentsService.restore(id),
    onSuccess: invalidate,
  });
}

export function useSyncDocumentAccess(id: string) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDocument(id);

  return useMutation({
    mutationFn: (userIds: string[]) => documentsService.syncAccess(id, userIds),
    onSuccess: () => {
      invalidate();
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.access(id) });
    },
  });
}

export function useCreateDocumentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DocumentCategoryInput) => documentCategoriesService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.documentCategories.all });
    },
  });
}

export function useUpdateDocumentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<DocumentCategoryInput> }) =>
      documentCategoriesService.update(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.documentCategories.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}

export function useDeleteDocumentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => documentCategoriesService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.documentCategories.all });
    },
  });
}
