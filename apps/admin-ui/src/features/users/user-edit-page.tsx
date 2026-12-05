import { useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/page-header";
import { useRoles } from "@/features/roles/hooks";
import { useUser } from "./hooks";
import { UserForm } from "./user-form";

export function UserEditPage({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const { data: user } = useUser(userId);
  const { data: roles } = useRoles();

  if (!user) {
    return <p className="py-20 text-center text-sm text-muted-foreground">User not found.</p>;
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Access · Edit user"
        title={`Edit ${user.name}`}
        description="Update profile details or reassign the account role. Changes are applied to the mock directory."
      />
      <div className="mt-5">
        <UserForm
          user={user}
          roles={roles}
          onCancel={() =>
            void navigate({ to: "/users/$userId", params: { userId: user.id } })
          }
          onSuccess={(saved) =>
            void navigate({ to: "/users/$userId", params: { userId: saved.id } })
          }
        />
      </div>
    </div>
  );
}
