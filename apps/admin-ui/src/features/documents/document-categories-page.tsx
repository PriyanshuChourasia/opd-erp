import * as React from "react";
import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  TagsIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCan } from "@/features/auth/use-can";
import { ApiError } from "@/lib/api/errors";
import { ConfirmDocumentDialog } from "./components/confirm-document-dialog";
import { DocumentCategoryFormDialog } from "./document-category-form";
import { useDeleteDocumentCategory, useDocumentCategories } from "./hooks";
import type { DocumentCategory } from "./types";

export function DocumentCategoriesPage() {
  const canManage = useCan("documents.manage_categories");
  const categoriesQuery = useDocumentCategories({ pageSize: 100 });
  const deleteMutation = useDeleteDocumentCategory();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<DocumentCategory | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = React.useState<DocumentCategory | null>(null);

  function openCreate() {
    setEditing(undefined);
    setFormOpen(true);
  }

  function openEdit(category: DocumentCategory) {
    setEditing(category);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Category deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "The category could not be deleted.",
      );
    }
  }

  const columns: DataTableColumn<DocumentCategory>[] = [
    {
      id: "name",
      header: "Category",
      cell: (category) => (
        <span className="flex flex-col">
          <span className="text-[0.75rem] font-medium">{category.name}</span>
          <code className="mt-0.5 text-[0.625rem] text-muted-foreground">{category.slug}</code>
        </span>
      ),
    },
    {
      id: "description",
      header: "Description",
      headerClassName: "hidden lg:table-cell",
      className: "hidden lg:table-cell",
      cell: (category) => (
        <span className="block max-w-72 truncate text-[0.6875rem] text-muted-foreground">
          {category.description || "—"}
        </span>
      ),
    },
    {
      id: "mime",
      header: "Allowed types",
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
      cell: (category) =>
        category.allowed_mime_types && category.allowed_mime_types.length > 0 ? (
          <Badge variant="outline">{category.allowed_mime_types.length} types</Badge>
        ) : (
          <span className="text-[0.6875rem] text-muted-foreground">Global allow-list</span>
        ),
    },
    {
      id: "max_size",
      header: "Max size",
      headerClassName: "hidden sm:table-cell",
      className: "hidden sm:table-cell",
      cell: (category) => (
        <span className="text-[0.6875rem] text-muted-foreground tabular">
          {category.effective_max_file_size_kb} KB
        </span>
      ),
    },
    {
      id: "documents",
      header: "Documents",
      cell: (category) => (
        <span className="text-[0.6875rem] text-muted-foreground tabular">
          {category.document_count ?? 0}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (category) =>
        category.is_active ? (
          <Badge variant="success">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            Active
          </Badge>
        ) : (
          <Badge variant="default">Inactive</Badge>
        ),
    },
    {
      id: "actions",
      header: "",
      headerClassName: "w-10",
      className: "w-10",
      cell: (category) =>
        canManage ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${category.name}`}
                className="text-muted-foreground"
              >
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => openEdit(category)}>
                <PencilIcon /> Edit category
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={() => setDeleteTarget(category)}
              >
                <Trash2Icon /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null,
    },
  ];

  const data = categoriesQuery.data;

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <PageHeader
        eyebrow="Document governance"
        title="Document categories"
        description="Classify clinical documents and constrain the file types and size each category accepts."
        actions={
          canManage ? (
            <Button size="sm" onClick={openCreate}>
              <PlusIcon /> New category
            </Button>
          ) : (
            <Badge variant="outline">Read-only access</Badge>
          )
        }
      />

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/70 pb-4">
          <div>
            <CardTitle>Categories</CardTitle>
            <p className="mt-1 text-[0.6875rem] text-muted-foreground">
              A category can narrow the global allow-list and size ceiling, never widen them.
            </p>
          </div>
          <Badge variant="accent" className="tabular">
            {data ? `${data.total} ${data.total === 1 ? "category" : "categories"}` : "Loading…"}
          </Badge>
        </CardHeader>

        {categoriesQuery.isError ? (
          <div className="p-4">
            <ErrorState
              error={categoriesQuery.error}
              onRetry={() => void categoriesQuery.refetch()}
            />
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={data?.items ?? []}
            getRowId={(category) => category.id}
            isLoading={categoriesQuery.isPending}
            caption="Document categories"
            emptyState={
              <EmptyState
                icon={TagsIcon}
                title="No categories yet"
                description={
                  canManage
                    ? "Create a category to classify documents and constrain what can be uploaded."
                    : "Categories created by an administrator will appear here."
                }
                action={
                  canManage ? (
                    <Button size="sm" onClick={openCreate}>
                      New category
                    </Button>
                  ) : undefined
                }
              />
            }
          />
        )}
      </Card>

      <DocumentCategoryFormDialog
        key={editing?.id ?? "new"}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(undefined);
        }}
        category={editing}
      />

      <ConfirmDocumentDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this category?"
        description="Categories that still own documents cannot be deleted. Reassign those documents or deactivate the category instead."
        confirmLabel="Delete category"
        pending={deleteMutation.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
