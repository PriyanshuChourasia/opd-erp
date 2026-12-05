import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { rolesService } from "./api/roles.service";
import type { RoleInput } from "./types";

export function useRoles() {
  return useSuspenseQuery({
    queryKey: queryKeys.roles.list,
    queryFn: () => rolesService.list(),
    staleTime: 30_000,
  });
}

export function useRole(id: string) {
  return useSuspenseQuery({
    queryKey: queryKeys.roles.detail(id),
    queryFn: () => rolesService.get(id),
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RoleInput) => rolesService.create(input),
    onSuccess: (role) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
      queryClient.setQueryData(queryKeys.roles.detail(role.id), {
        role,
        members: [],
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}
