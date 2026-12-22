"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Tags } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ImageUploader } from "@/components/shared/ImageUploader";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage, getFieldErrors } from "@/lib/api";
import { categorySchema, type CategoryFormValues } from "@/lib/validations/category";
import { categoriesApi } from "@/services/admin";
import type { Category } from "@/types";

function CategoryFormDialog({ category, onClose }: { category?: Category; onClose: () => void }) {
  const queryClient = useQueryClient();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      image: category?.image ?? "",
    },
    mode: "onTouched",
  });

  const onSubmit = async (values: CategoryFormValues) => {
    try {
      if (category) await categoriesApi.update(category._id, values);
      else await categoriesApi.create(values);

      toast.success(category ? "Category updated" : "Category created");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
      ]);
      onClose();
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors.length) {
        fieldErrors.forEach((e) => setError(e.field as Path<CategoryFormValues>, { message: e.message }));
      } else {
        toast.error(getErrorMessage(error, "We couldn't save the category."));
      }
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "New category"}</DialogTitle>
          <DialogDescription>Categories group packages on the website and in filters.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Field id="cat-name" label="Name" error={errors.name?.message}>
            <Input id="cat-name" className="h-11" aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field id="cat-description" label="Description" error={errors.description?.message}>
            <Textarea id="cat-description" rows={3} aria-invalid={!!errors.description} {...register("description")} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium">Image</p>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUploader
                  value={field.value || undefined}
                  onChange={(url) => field.onChange(url ?? "")}
                  shape="wide"
                  maxMB={5}
                  error={errors.image?.message}
                />
              )}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            {isSubmitting ? "Saving..." : category ? "Save changes" : "Create category"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CategoryActions({ category, onEdit }: { category: Category; onEdit: () => void }) {
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);

  const remove = useMutation({
    mutationFn: () => categoriesApi.remove(category._id),
    onSuccess: async () => {
      toast.success("Category deleted");
      setDeleting(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
      ]);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setDeleting(false);
    },
  });

  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={onEdit}>
        Edit
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="text-destructive hover:text-destructive"
        onClick={() => setDeleting(true)}
      >
        Delete
      </Button>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete "${category.name}"?`}
        description="This can't be undone. A category that still has packages can't be deleted: move or remove those packages first."
        confirmLabel="Delete category"
        destructive
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}

export function AdminCategories() {
  const [editing, setEditing] = useState<Category | "new" | null>(null);

  const query = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => categoriesApi.list(),
  });

  const columns: Column<Category>[] = [
    {
      key: "category",
      header: "Category",
      cell: (c) => (
        <div className="flex items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
            <Image src={c.image} alt="" fill sizes="56px" className="object-cover" />
          </div>
          <div>
            <p className="font-medium">{c.name}</p>
            <p className="text-muted-foreground text-xs">/{c.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "description",
      header: "Description",
      className: "max-w-sm",
      cell: (c) => <p className="text-muted-foreground line-clamp-2 text-sm">{c.description}</p>,
    },
    { key: "packages", header: "Published packages", align: "right", cell: (c) => c.packageCount ?? 0 },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (c) => <CategoryActions category={c} onEdit={() => setEditing(c)} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button variant="accent" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> New category
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={query.data}
        getRowKey={(c) => c._id}
        isLoading={query.isPending}
        isError={query.isError}
        errorMessage={query.error instanceof Error ? query.error.message : undefined}
        onRetry={() => query.refetch()}
        minWidth={760}
        empty={{
          icon: Tags,
          title: "No categories yet",
          description: "Create categories like Wedding Catering or Corporate Catering.",
        }}
      />

      {editing && (
        <CategoryFormDialog
          key={editing === "new" ? "new" : editing._id}
          category={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
