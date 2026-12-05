import { hasPermission, type Permission } from "@/lib/permissions";
import { useAuthSession } from "./auth-store";

export function useCan(permission: Permission): boolean {
  const session = useAuthSession();
  return hasPermission(session?.user.permissions, permission);
}
