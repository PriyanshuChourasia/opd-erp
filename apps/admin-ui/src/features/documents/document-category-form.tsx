import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import {
  useCreateDocumentCategory,
  useUpdateDocumentCategory,
} from "./hooks";
import { MIME_OPTIONS, categoryFormSchema, type CategoryFormValues } from "./schemas";
import type { DocumentCategory, DocumentCategoryInput } from "./types";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.6875rem] text-destructive">{message}</p>;
}

function toInput(values: CategoryFormValues): DocumentCategoryInput {
  return {
    name: values.name.trim(),
    slug: values.slug?.trim() || null,
    description: values.description?.trim() || null,
    allowed_mime_types: values.allowedMimeTypes.length > 0 ? values.allowedMimeTypes : null,
    max_file_size_kb: values.maxFileSizeKb?.trim() ? Number(values.maxFileSizeKb) : null,
    is_active: values.isActive,
  };
}

export function DocumentCategoryFormDialog({
  open,
  onOpenChange,
  category,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: DocumentCategory;
}) {
  const create = useCreateDocumentCategory();
  const update = useUpdateDocumentCategory();
  const isEdit = Boolean(category);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      allowedMimeTypes: category?.allowed_mime_types ?? [],
      maxFileSizeKb: category?.max_file_size_kb ? String(category.max_file_size_kb) : "",
      isActive: category?.is_active ?? true,
    },
  });

  const isActive = watch("isActive");
  const busy = create.isPending || update.isPending;

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (category) {
        await update.mutateAsync({ id: category.id, input: toInput(values) });
        toast.success("Category updated");
      } else {
        await create.mutateAsync(toInput(values));
        toast.success("Category created");
      }
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        const nameError = error.fieldError("name");
        const slugError = error.fieldError("slug");
        const sizeError = error.fieldError("max_file_size_kb");
        if (nameError) setError("name", { message: nameError });
        if (slugError) setError("slug", { message: slugError });
        if (sizeError) setError("maxFileSizeKb", { message: sizeError });
        if (!nameError && !slugError && !sizeError) toast.error(error.message);
        return;
      }
      toast.error("The category could not be saved.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit category" : "New document category"}</DialogTitle>
          <DialogDescription>
            Categories narrow the global allow-list and size ceiling. They can never widen them.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="category-name" className="text-[0.6875rem]">
                Name
              </Label>
              <Input
                id="category-name"
                className="h-9 text-xs"
                placeholder="Radiology reports"
                {...register("name")}
              />
              <FieldError message={errors.name?.message} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="category-slug" className="text-[0.6875rem]">
                Slug
              </Label>
              <Input
                id="category-slug"
                className="h-9 text-xs"
                placeholder="Generated from the name"
                {...register("slug")}
              />
              <FieldError message={errors.slug?.message} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category-description" className="text-[0.6875rem]">
              Description
            </Label>
            <Textarea
              id="category-description"
              rows={2}
              className="text-xs"
              placeholder="What belongs in this category."
              {...register("description")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-[0.6875rem]">Allowed file types</Label>
            <p className="text-[0.625rem] text-muted-foreground">
              Leave every box clear to inherit the global allow-list.
            </p>
            <Controller
              control={control}
              name="allowedMimeTypes"
              render={({ field }) => (
                <div className="grid max-h-40 gap-1.5 overflow-y-auto rounded-xl border border-border bg-muted/20 p-2.5 sm:grid-cols-2">
                  {MIME_OPTIONS.map((option) => {
                    const checked = field.value.includes(option.value);
                    return (
                      <label
                        key={option.value}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-[0.6875rem]",
                          checked && "bg-accent/55",
                        )}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(value) => {
                            field.onChange(
                              value === true
                                ? [...field.value, option.value]
                                : field.value.filter((item: string) => item !== option.value),
                            );
                          }}
                        />
                        {option.label}
                      </label>
                    );
                  })}
                </div>
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="category-max-size" className="text-[0.6875rem]">
                Maximum file size (KB)
              </Label>
              <Input
                id="category-max-size"
                className="h-9 text-xs tabular"
                inputMode="numeric"
                placeholder="Inherit global ceiling"
                {...register("maxFileSizeKb")}
              />
              <FieldError message={errors.maxFileSizeKb?.message} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[0.6875rem]">Active</Label>
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-2.5">
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      aria-label="Category active"
                    />
                    <span className="text-[0.6875rem] text-muted-foreground">
                      {isActive ? "Accepts uploads" : "Closed to new uploads"}
                    </span>
                  </div>
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? <Loader2Icon className="animate-spin" /> : null}
              {isEdit ? "Save category" : "Create category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
