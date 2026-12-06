import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { rolesService } from "./api/roles.service";
import type { CreateRoleInput, RoleListParams, UpdateRoleInput } from "./types";

export function useRoles(params: RoleListParams = {}) {
  return useQuery({
    queryKey: queryKeys.roles.list(params),
    queryFn: () => rolesService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useRole(id: string) {
  return useQuery({
    queryKey: queryKeys.roles.detail(id),
    queryFn: () => rolesService.get(id),
    enabled: Boolean(id),
  });
}

export function useRoleMembers(id: string, page: number, pageSize = 10) {
  return useQuery({
    queryKey: queryKeys.roles.members(id, { page, pageSize }),
    queryFn: () => rolesService.members(id, { page, pageSize }),
    enabled: Boolean(id),
    placeholderData: (previous) => previous,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRoleInput) => rolesService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
    },
  });
}

export function useUpdateRole(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateRoleInput) => rolesService.update(id, input),
    onSuccess: (role) => {
      queryClient.setQueryData(queryKeys.roles.detail(id), role);
      void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rolesService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
    },
  });
}

export function useSyncRolePermissions(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (permissionIds: string[]) => rolesService.syncPermissions(id, permissionIds),
    onSuccess: (role) => {
      queryClient.setQueryData(queryKeys.roles.detail(id), role);
      void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
    },
  });
}
