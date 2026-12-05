import { useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/page-header";
import { useRoles } from "@/features/roles/hooks";
import { UserForm } from "./user-form";

export function UserCreatePage() {
  const navigate = useNavigate();
  const { data: roles } = useRoles();

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Access · New user"
        title="Invite a user"
        description="Create the account record and assign an initial role. Invitation delivery and authentication are backend responsibilities."
      />
      <div className="mt-5">
        <UserForm
          roles={roles}
          onCancel={() => void navigate({ to: "/users" })}
          onSuccess={(user) =>
            void navigate({ to: "/users/$userId", params: { userId: user.id } })
          }
        />
      </div>
    </div>
  );
}
