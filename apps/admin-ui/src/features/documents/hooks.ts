import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { documentsService } from "./api/documents.service";
import type { CreateDocumentInput, DocumentListParams } from "./types";

export function useDocuments(params: DocumentListParams) {
  return useSuspenseQuery({
    queryKey: queryKeys.documents.list(params),
    queryFn: () => documentsService.list(params),
    staleTime: 20_000,
  });
}

export function useDocument(id: string) {
  return useSuspenseQuery({
    queryKey: queryKeys.documents.detail(id),
    queryFn: () => documentsService.get(id),
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDocumentInput) => documentsService.create(input),
    onSuccess: (document) => {
      queryClient.setQueryData(queryKeys.documents.detail(document.id), document);
      void queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: queryKeys.storage });
    },
  });
}
