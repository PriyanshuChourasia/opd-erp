import { useNavigate } from "@tanstack/react-router";

import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "./hooks";
import { UserForm } from "./user-form";

export function UserEditPage({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const userQuery = useUser(userId);

  if (userQuery.isPending) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (userQuery.isError || !userQuery.data) {
    return (
      <ErrorState
        error={userQuery.error}
        title="Could not load this user"
        onRetry={() => void userQuery.refetch()}
      />
    );
  }

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Account"
        title={`Edit ${userQuery.data.name}`}
        description="Update profile details, reset the password or adjust sign-in state."
      />
      <UserForm
        user={userQuery.data}
        onCancel={() => void navigate({ to: "/users/$userId", params: { userId } })}
        onSuccess={() => void navigate({ to: "/users/$userId", params: { userId } })}
      />
    </div>
  );
}
