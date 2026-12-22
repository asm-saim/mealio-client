"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useFieldArray, useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { ErrorState } from "@/components/shared/ErrorState";
import { ImageUploader } from "@/components/shared/ImageUploader";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_ORDER } from "@/constants/food";
import { getErrorMessage, getFieldErrors, publicApi } from "@/lib/api";
import { packageFormSchema, type PackageFormValues } from "@/lib/validations/package";
import { managerPackagesApi, type PackagePayload } from "@/services/managerPackages";
import type { Category } from "@/types";
import { GalleryUploader } from "./GalleryUploader";

const ROOT_FIELDS = [
  "name",
  "categoryId",
  "description",
  "image",
  "gallery",
  "pricePerPerson",
  "minGuests",
  "visibility",
  "additionalInfo",
  "menuItems",
];

const BLANK_ITEM = {
  name: "",
  description: "",
  category: "main_course" as const,
  image: undefined as string | undefined,
};

const selectClass =
  "border-input bg-background h-11 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-card space-y-5 rounded-xl border p-6 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
      </div>
      {children}
    </section>
  );
}

interface PackageFormProps {
  mode: "create" | "edit";
  packageId?: string;
  defaultValues?: Partial<PackageFormValues>;
  backHref?: string;
}

/** Loads the categories first, so the category select already has its options when the form mounts. */
export function PackageForm(props: PackageFormProps) {
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () =>
      (await publicApi.get<{ data: Category[] }>("/api/categories")).data.data,
    staleTime: 5 * 60_000,
  });

  if (categories.isPending) return <Skeleton className="h-96 w-full rounded-xl" />;
  if (categories.isError) {
    return (
      <ErrorState
        message="We couldn't load the catering categories."
        onRetry={() => categories.refetch()}
      />
    );
  }
  return <PackageFormFields {...props} categories={categories.data} />;
}

function PackageFormFields({
  mode,
  packageId,
  defaultValues,
  categories,
  backHref = "/dashboard/manager/packages",
}: PackageFormProps & { categories: Category[] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: {
      name: "",
      categoryId: "",
      description: "",
      image: "",
      gallery: [],
      visibility: "published",
      additionalInfo: "",
      menuItems: [{ ...BLANK_ITEM }],
      ...defaultValues,
    },
    mode: "onTouched",
  });

  const { fields, append, remove } = useFieldArray({ control, name: "menuItems" });
  const menuError = errors.menuItems?.root?.message ?? errors.menuItems?.message;

  const onSubmit = async (values: PackageFormValues) => {
    setServerError(null);

    const payload: PackagePayload = {
      name: values.name,
      categoryId: values.categoryId,
      description: values.description,
      image: values.image,
      gallery: values.gallery,
      pricePerPerson: values.pricePerPerson,
      minGuests: values.minGuests,
      visibility: values.visibility,
      additionalInfo: values.additionalInfo,
      menuItems: values.menuItems.map((item) => ({
        _id: item._id || undefined, // keeps the id of existing items
        name: item.name,
        description: item.description,
        category: item.category,
        image: item.image || undefined,
      })),
    };

    try {
      if (mode === "edit" && packageId) await managerPackagesApi.update(packageId, payload);
      else await managerPackagesApi.create(payload);

      await queryClient.invalidateQueries({ queryKey: ["manager-packages"] });
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      if (packageId) await queryClient.invalidateQueries({ queryKey: ["manager-package", packageId] });

      toast.success(mode === "edit" ? "Package updated" : "Package created");
      router.push(backHref);
    } catch (error) {
      const fieldErrors = getFieldErrors(error).filter((e) =>
        ROOT_FIELDS.includes(e.field.split(".")[0])
      );
      if (fieldErrors.length) {
        fieldErrors.forEach((e) =>
          setError(e.field as Path<PackageFormValues>, { message: e.message })
        );
        toast.error("Please fix the highlighted fields");
        return;
      }
      const message = getErrorMessage(error, "We couldn't save the package. Please try again.");
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {serverError && (
        <div
          role="alert"
          className="bg-destructive/10 text-destructive border-destructive/20 rounded-lg border px-4 py-3 text-sm"
        >
          {serverError}
        </div>
      )}

      <Section title="Basic information">
        <Field id="name" label="Package name" error={errors.name?.message}>
          <Input
            id="name"
            placeholder="e.g. Royal Wedding Feast"
            className="h-11"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="categoryId" label="Catering category" error={errors.categoryId?.message}>
            <select
              id="categoryId"
              aria-invalid={!!errors.categoryId}
              className={selectClass}
              {...register("categoryId")}
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="visibility"
            label="Availability"
            error={errors.visibility?.message}
            hint="Hidden packages are not shown to customers."
          >
            <select id="visibility" className={selectClass} {...register("visibility")}>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </Field>
        </div>

        <Field id="description" label="Description" error={errors.description?.message}>
          <Textarea
            id="description"
            rows={5}
            placeholder="Describe what makes this package special..."
            aria-invalid={!!errors.description}
            {...register("description")}
          />
        </Field>
      </Section>

      <Section
        title="Images"
        description="A clear, well-lit photo of the food works best. Upload limit is 5 MB per image."
      >
        <div>
          <p className="mb-2 text-sm font-medium">Main image</p>
          <Controller
            control={control}
            name="image"
            render={({ field }) => (
              <ImageUploader
                value={field.value || undefined}
                onChange={(url) => field.onChange(url ?? "")}
                shape="wide"
                className="max-w-xl"
                error={errors.image?.message}
              />
            )}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">
            Gallery <span className="text-muted-foreground font-normal">(optional)</span>
          </p>
          <Controller
            control={control}
            name="gallery"
            render={({ field }) => <GalleryUploader value={field.value} onChange={field.onChange} />}
          />
          {errors.gallery?.message && (
            <p role="alert" className="text-destructive mt-2 text-sm">
              {errors.gallery.message}
            </p>
          )}
        </div>
      </Section>

      <Section title="Pricing and guests">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="pricePerPerson"
            label="Price per person (BDT)"
            error={errors.pricePerPerson?.message}
            hint="A fixed price. Customers pay price × guests."
          >
            <Input
              id="pricePerPerson"
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="500"
              className="h-11"
              aria-invalid={!!errors.pricePerPerson}
              {...register("pricePerPerson", { valueAsNumber: true })}
            />
          </Field>

          <Field
            id="minGuests"
            label="Minimum guests"
            error={errors.minGuests?.message}
            hint="Bookings below this number are not accepted."
          >
            <Input
              id="minGuests"
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="50"
              className="h-11"
              aria-invalid={!!errors.minGuests}
              {...register("minGuests", { valueAsNumber: true })}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Included menu items"
        description="Customers see exactly these items before they book. Add, edit or remove items any time."
      >
        <div className="space-y-4">
          {fields.map((field, index) => {
            const itemErrors = errors.menuItems?.[index];
            return (
              <div key={field.id} className="bg-muted/40 rounded-xl border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-semibold">Item {index + 1}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="size-4" /> Remove
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id={`menu-${index}-name`} label="Item name" error={itemErrors?.name?.message}>
                    <Input
                      id={`menu-${index}-name`}
                      placeholder="e.g. Mutton Kacchi Biryani"
                      className="bg-background h-11"
                      aria-invalid={!!itemErrors?.name}
                      {...register(`menuItems.${index}.name`)}
                    />
                  </Field>

                  <Field
                    id={`menu-${index}-category`}
                    label="Food category"
                    error={itemErrors?.category?.message}
                  >
                    <select
                      id={`menu-${index}-category`}
                      className={selectClass}
                      {...register(`menuItems.${index}.category`)}
                    >
                      {FOOD_CATEGORY_ORDER.map((category) => (
                        <option key={category} value={category}>
                          {FOOD_CATEGORY_LABELS[category]}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <div className="sm:col-span-2">
                    <Field
                      id={`menu-${index}-description`}
                      label="Short description"
                      error={itemErrors?.description?.message}
                    >
                      <Input
                        id={`menu-${index}-description`}
                        placeholder="One line about the dish"
                        className="bg-background h-11"
                        aria-invalid={!!itemErrors?.description}
                        {...register(`menuItems.${index}.description`)}
                      />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="mb-2 text-sm font-medium">
                      Item photo <span className="text-muted-foreground font-normal">(optional)</span>
                    </p>
                    <Controller
                      control={control}
                      name={`menuItems.${index}.image`}
                      render={({ field: imageField }) => (
                        <ImageUploader
                          value={imageField.value || undefined}
                          onChange={(url) => imageField.onChange(url)}
                          shape="square"
                          maxMB={3}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {menuError && (
          <p role="alert" className="text-destructive text-sm">
            {menuError}
          </p>
        )}

        <Button
          type="button"
          variant="outline"
          disabled={fields.length >= 40}
          onClick={() => append({ ...BLANK_ITEM })}
        >
          <Plus className="size-4" /> Add menu item
        </Button>
      </Section>

      <Section title="Additional information">
        <Field
          id="additionalInfo"
          label="Notes for customers"
          optional
          error={errors.additionalInfo?.message}
          hint="Service staff, setup, delivery charges, dietary notes and so on."
        >
          <Textarea id="additionalInfo" rows={4} {...register("additionalInfo")} />
        </Field>
      </Section>

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          render={<Link href={backHref} />}
          nativeButton={false}
          variant="outline"
          size="lg"
        >
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Saving..." : mode === "edit" ? "Save changes" : "Create package"}
        </Button>
      </div>
    </form>
  );
}