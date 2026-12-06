/**
 * Permission identifiers are defined by the Laravel permission registry and are
 * assigned to roles on the server. The client only answers "does this user hold
 * this capability?" for navigation and affordances; the API remains authoritative.
 */
export function hasPermission(
  permissions: readonly string[] | undefined,
  permission: string,
): boolean {
  if (!permissions) return false;
  return permissions.includes("*") || permissions.includes(permission);
}

export function hasAnyPermission(
  permissions: readonly string[] | undefined,
  required: readonly string[],
): boolean {
  return required.some((permission) => hasPermission(permissions, permission));
}

export function hasAllPermissions(
  permissions: readonly string[] | undefined,
  required: readonly string[],
): boolean {
  return required.every((permission) => hasPermission(permissions, permission));
}

export function permissionLabel(permission: string): string {
  const [resource, ...rest] = permission.split(".");
  const action = rest.join(".");
  const resourceLabel = resource
    ? resource.replace(/[_-]+/g, " ").replace(/\b\w/g, (character) => character.toUpperCase())
    : "Permission";
  if (!action) return resourceLabel;
  const actionLabel = action.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return `${resourceLabel}: ${actionLabel}`;
}
