import { useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/page-header";
import { UserForm } from "./user-form";

export function UserCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Access control"
        title="Create user"
        description="Create an account, set an initial password and optionally assign roles."
      />
      <UserForm
        onCancel={() => void navigate({ to: "/users" })}
        onSuccess={(user) => void navigate({ to: "/users/$userId", params: { userId: user.id } })}
      />
    </div>
  );
}
