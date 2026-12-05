import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { usersService } from "./api/users.service";
import type { CreateUserInput, UpdateUserInput, UserListParams, UserStatus } from "./types";

export function useUsers(params: UserListParams) {
  return useSuspenseQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => usersService.list(params),
    staleTime: 20_000,
  });
}

export function useUser(id: string) {
  return useSuspenseQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => usersService.get(id),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => usersService.create(input),
    onSuccess: (user) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.setQueryData(queryKeys.users.detail(user.id), user);
    },
  });
}

export function useUpdateUser(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUserInput) => usersService.update(id, input),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.users.detail(id), user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useSetUserStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: UserStatus) => usersService.setStatus(id, status),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.users.detail(id), user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}
