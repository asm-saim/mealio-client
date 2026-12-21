"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { ImageUploader } from "@/components/shared/ImageUploader";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage, getFieldErrors } from "@/lib/api";
import { businessInfoSchema, type BusinessInfoValues } from "@/lib/validations/profile";
import { profileApi } from "@/services/profile";
import type { UserProfile } from "@/types";

const FIELDS = [
  "businessName",
  "businessDescription",
  "businessPhone",
  "businessAddress",
  "businessImage",
];

export function BusinessInfoForm({ profile }: { profile: UserProfile }) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const business = profile.business;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<BusinessInfoValues>({
    resolver: zodResolver(businessInfoSchema),
    defaultValues: {
      businessName: business?.businessName ?? "",
      businessDescription: business?.businessDescription ?? "",
      businessPhone: business?.businessPhone ?? "",
      businessAddress: business?.businessAddress ?? "",
      businessImage: business?.businessImage ?? "",
    },
    mode: "onTouched",
  });

  const onSubmit = async (values: BusinessInfoValues) => {
    setServerError(null);
    try {
      await profileApi.updateBusiness({ ...values, businessImage: values.businessImage || undefined });
      toast.success("Business information updated");
      reset(values);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
    } catch (error) {
      const fieldErrors = getFieldErrors(error).filter((e) => FIELDS.includes(e.field));
      if (fieldErrors.length) {
        fieldErrors.forEach((e) =>
          setError(e.field as Path<BusinessInfoValues>, { message: e.message })
        );
        toast.error("Please fix the highlighted fields");
        return;
      }
      const message = getErrorMessage(error, "We couldn't save your business information.");
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-card space-y-6 rounded-xl border p-6 shadow-sm"
    >
      <div>
        <h2 className="text-xl font-semibold">Business information</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Shown to customers on your package pages and in their bookings.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="bg-destructive/10 text-destructive border-destructive/20 rounded-lg border px-4 py-3 text-sm"
        >
          {serverError}
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-medium">
          Business image <span className="text-muted-foreground font-normal">(optional)</span>
        </p>
        <Controller
          control={control}
          name="businessImage"
          render={({ field }) => (
            <ImageUploader
              value={field.value || undefined}
              onChange={(url) => field.onChange(url ?? "")}
              shape="wide"
              className="max-w-md"
              hint="Your logo or a photo of your team or kitchen."
            />
          )}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="businessName" label="Business name" error={errors.businessName?.message}>
          <Input
            id="businessName"
            className="h-11"
            aria-invalid={!!errors.businessName}
            {...register("businessName")}
          />
        </Field>
        <Field id="businessPhone" label="Business contact number" error={errors.businessPhone?.message}>
          <Input
            id="businessPhone"
            type="tel"
            placeholder="01712345678"
            className="h-11"
            aria-invalid={!!errors.businessPhone}
            {...register("businessPhone")}
          />
        </Field>
      </div>

      <Field id="businessAddress" label="Business address" error={errors.businessAddress?.message}>
        <Input
          id="businessAddress"
          placeholder="House, road, area, city"
          className="h-11"
          aria-invalid={!!errors.businessAddress}
          {...register("businessAddress")}
        />
      </Field>

      <Field
        id="businessDescription"
        label="Business description"
        error={errors.businessDescription?.message}
      >
        <Textarea
          id="businessDescription"
          rows={4}
          placeholder="Tell customers about your catering business..."
          aria-invalid={!!errors.businessDescription}
          {...register("businessDescription")}
        />
      </Field>

      <Button type="submit" disabled={isSubmitting || !isDirty}>
        {isSubmitting && <Spinner />}
        {isSubmitting ? "Saving..." : "Save business information"}
      </Button>
    </form>
  );
}