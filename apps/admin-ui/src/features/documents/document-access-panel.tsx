import * as React from "react";
import { Loader2Icon, LockIcon, PlusIcon, SearchIcon, UsersRoundIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiError } from "@/lib/api/errors";
import {
  useAccessCandidates,
  useDocumentAccess,
  useSyncDocumentAccess,
} from "./hooks";
import type { AdminDocument } from "./types";

export function DocumentAccessPanel({ document }: { document: AdminDocument }) {
  const accessQuery = useDocumentAccess(document.id);
  const sync = useSyncDocumentAccess(document.id);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const candidatesQuery = useAccessCandidates(debouncedSearch);

  React.useEffect(() => {
    const ids =
      accessQuery.data?.items.flatMap((grant) => (grant.user ? [grant.user.id] : [])) ?? [];
    setSelected(ids);
  }, [accessQuery.data]);

  const grantsById = React.useMemo(() => {
    const map = new Map<string, { name: string; email: string }>();
    for (const grant of accessQuery.data?.items ?? []) {
      if (grant.user) map.set(grant.user.id, { name: grant.user.name, email: grant.user.email });
    }
    return map;
  }, [accessQuery.data]);

  const candidatesById = React.useMemo(() => {
    const map = new Map<string, { name: string; email: string }>();
    for (const candidate of candidatesQuery.data ?? []) {
      map.set(candidate.id, { name: candidate.name, email: candidate.email });
    }
    return map;
  }, [candidatesQuery.data]);

  const serverIds = React.useMemo(
    () => accessQuery.data?.items.flatMap((grant) => (grant.user ? [grant.user.id] : [])) ?? [],
    [accessQuery.data],
  );

  const changed =
    selected.length !== serverIds.length || selected.some((id) => !serverIds.includes(id));

  function person(id: string) {
    return grantsById.get(id) ?? candidatesById.get(id) ?? { name: id, email: "" };
  }

  async function save() {
    try {
      await sync.mutateAsync(selected);
      toast.success("Access list updated");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Access could not be updated.");
    }
  }

  const availableCandidates = (candidatesQuery.data ?? []).filter(
    (candidate) => !selected.includes(candidate.id),
  );

  return (
    <Card>
      <CardHeader className="border-b border-border/70 pb-4">
        <div>
          <CardTitle>Explicit access</CardTitle>
          <p className="mt-1 text-[0.6875rem] text-muted-foreground">
            Grants apply to restricted documents. Owners and administrators always have access.
          </p>
        </div>
        {document.visibility !== "restricted" ? (
          <Badge variant="outline">
            <LockIcon /> Only used when visibility is restricted
          </Badge>
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-5">
        {accessQuery.isError ? (
          <ErrorState error={accessQuery.error} onRetry={() => void accessQuery.refetch()} />
        ) : accessQuery.isPending ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-2/3" />
          </div>
        ) : selected.length === 0 ? (
          <EmptyState
            icon={UsersRoundIcon}
            title="No explicit grants"
            description="Only the owner and administrators can open this document. Add colleagues below to grant access."
          />
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {selected.map((id) => {
              const user = person(id);
              return (
                <li key={id}>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1 text-[0.6875rem]">
                    <span className="font-medium">{user.name}</span>
                    {user.email ? (
                      <span className="text-muted-foreground">{user.email}</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setSelected((current) => current.filter((value) => value !== id))}
                      className="grid size-4 place-items-center rounded text-muted-foreground hover:text-destructive"
                      aria-label={`Remove access for ${user.name}`}
                    >
                      <XIcon className="size-3" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-col gap-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-primary" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a colleague by name or email…"
              className="h-9 border-border/80 bg-card pl-8 text-xs"
              aria-label="Search colleagues"
            />
          </div>

          {candidatesQuery.isPending ? (
            <Skeleton className="h-9 w-full" />
          ) : availableCandidates.length === 0 ? (
            <p className="text-[0.6875rem] text-muted-foreground">
              No more matching active accounts.
            </p>
          ) : (
            <ul className="flex max-h-44 flex-col gap-1 overflow-y-auto pr-1">
              {availableCandidates.slice(0, 8).map((candidate) => (
                <li
                  key={candidate.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/70 px-2.5 py-1.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[0.75rem] font-medium">
                      {candidate.name}
                    </span>
                    <span className="block truncate text-[0.625rem] text-muted-foreground">
                      {candidate.email}
                    </span>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Grant access to ${candidate.name}`}
                    onClick={() => setSelected((current) => [...current, candidate.id])}
                  >
                    <PlusIcon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <p className="text-[0.6875rem] text-muted-foreground">
            {changed ? "Unsaved access changes" : "Access list is up to date"}
          </p>
          <Button size="sm" onClick={() => void save()} disabled={!changed || sync.isPending}>
            {sync.isPending ? <Loader2Icon className="animate-spin" /> : null}
            Save access
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
