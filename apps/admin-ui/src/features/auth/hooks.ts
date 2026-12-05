import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authService } from "./api/auth.service";
import { authStore } from "./auth-store";
import type { LoginInput, ProfileInput } from "./types";

export function useLogin() {
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (session) => {
      authStore.setSession(session);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      authStore.clear();
      queryClient.clear();
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) => authService.requestPasswordReset(email),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: { email: string; password: string }) => authService.resetPassword(input),
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: ({ user, input }: { user: Parameters<typeof authService.updateProfile>[0]; input: ProfileInput }) =>
      authService.updateProfile(user, input),
    onSuccess: (user) => {
      authStore.updateUser(user);
    },
  });
}
