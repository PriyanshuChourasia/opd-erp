import { useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/page-header";
import { RoleForm } from "./role-form";

export function RoleCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Access control"
        title="Create role"
        description="Define a reusable access policy from the system permission registry."
      />
      <RoleForm
        onCancel={() => void navigate({ to: "/roles" })}
        onSuccess={(role) => void navigate({ to: "/roles/$roleId", params: { roleId: role.id } })}
      />
    </div>
  );
}
