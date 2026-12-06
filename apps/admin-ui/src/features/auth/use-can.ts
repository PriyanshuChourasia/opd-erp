import { hasPermission } from "@/lib/permissions";
import { useAuthSession } from "./auth-store";

export function useCan(permission: string): boolean {
  const session = useAuthSession();
  return hasPermission(session?.user.permissions, permission);
}
