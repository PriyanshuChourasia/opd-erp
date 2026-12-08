import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon, SaveIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/errors";
import { useDocumentCategoryOptions, useUpdateDocument } from "./hooks";
import { documentMetadataSchema, type DocumentMetadataValues } from "./schemas";
import { DOCUMENT_TYPES, DOCUMENT_VISIBILITIES, documentTypeLabel } from "./search";
import type { AdminDocument } from "./types";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.6875rem] text-destructive">{message}</p>;
}

export function DocumentMetadataForm({
  document,
  canEdit,
}: {
  document: AdminDocument;
  canEdit: boolean;
}) {
  const categoriesQuery = useDocumentCategoryOptions();
  const update = useUpdateDocument(document.id);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<DocumentMetadataValues>({
    resolver: zodResolver(documentMetadataSchema),
    defaultValues: {
      displayName: document.display_name ?? "",
      categoryId: document.category?.id ?? "none",
      documentType: document.document_type,
      visibility: document.visibility,
      status: document.status,
      notes: document.metadata?.notes ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const metadata: Record<string, string> = { ...(document.metadata ?? {}) };
    const notes = values.notes?.trim();
    if (notes) {
      metadata.notes = notes;
    } else {
      delete metadata.notes;
    }

    try {
      await update.mutateAsync({
        display_name: values.displayName?.trim() || null,
        category_id: values.categoryId && values.categoryId !== "none" ? values.categoryId : null,
        document_type: values.documentType,
        visibility: values.visibility,
        status: values.status,
        metadata: Object.keys(metadata).length > 0 ? metadata : null,
      });
      toast.success("Document metadata updated");
    } catch (error) {
      if (error instanceof ApiError) {
        const displayNameError = error.fieldError("display_name");
        const categoryError = error.fieldError("category_id");
        if (displayNameError) setError("displayName", { message: displayNameError });
        if (categoryError) setError("categoryId", { message: categoryError });
        if (!displayNameError && !categoryError) toast.error(error.message);
        return;
      }
      toast.error("The document could not be updated.");
    }
  });

  const busy = isSubmitting || update.isPending;

  return (
    <Card>
      <CardHeader className="border-b border-border/70 pb-4">
        <div>
          <CardTitle>Metadata</CardTitle>
          <p className="mt-1 text-[0.6875rem] text-muted-foreground">
            Classification, visibility and clinical notes. File content is changed separately.
          </p>
        </div>
        {!canEdit ? <span className="text-[0.6875rem] text-muted-foreground">Read-only</span> : null}
      </CardHeader>
      <CardContent className="pt-5">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="document-display-name" className="text-[0.6875rem]">
              Display name
            </Label>
            <Input
              id="document-display-name"
              placeholder={document.original_filename}
              disabled={!canEdit}
              className="h-9 text-xs"
              {...register("displayName")}
            />
            <FieldError message={errors.displayName?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[0.6875rem]">Category</Label>
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <Select
                    value={field.value || "none"}
                    onValueChange={field.onChange}
                    disabled={!canEdit}
                  >
                    <SelectTrigger className="h-9 w-full text-xs" aria-label="Document category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Uncategorised</SelectItem>
                      {(categoriesQuery.data?.items ?? []).map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id}
                          disabled={!category.is_active && category.id !== document.category?.id}
                        >
                          {category.name}
                          {category.is_active ? "" : " (inactive)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.categoryId?.message} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[0.6875rem]">Document type</Label>
              <Controller
                control={control}
                name="documentType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={!canEdit}>
                    <SelectTrigger className="h-9 w-full text-xs" aria-label="Document type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {documentTypeLabel(type)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[0.6875rem]">Visibility</Label>
              <Controller
                control={control}
                name="visibility"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={!canEdit}>
                    <SelectTrigger className="h-9 w-full text-xs" aria-label="Document visibility">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_VISIBILITIES.map((visibility) => (
                        <SelectItem key={visibility} value={visibility}>
                          {visibility === "organization"
                            ? "Organisation"
                            : visibility.charAt(0).toUpperCase() + visibility.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[0.6875rem]">Lifecycle status</Label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={!canEdit}>
                    <SelectTrigger className="h-9 w-full text-xs" aria-label="Lifecycle status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="document-notes" className="text-[0.6875rem]">
              Clinical notes
            </Label>
            <Textarea
              id="document-notes"
              rows={3}
              disabled={!canEdit}
              placeholder="Context that helps colleagues interpret this document."
              className="text-xs"
              {...register("notes")}
            />
            <FieldError message={errors.notes?.message} />
          </div>

          {canEdit ? (
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={busy || !isDirty}>
                {busy ? <Loader2Icon className="animate-spin" /> : <SaveIcon />}
                Save changes
              </Button>
            </div>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
