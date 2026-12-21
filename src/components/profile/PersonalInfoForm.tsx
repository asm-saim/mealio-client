"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { ImageUploader } from "@/components/shared/ImageUploader";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { friendlyAuthError } from "@/lib/auth-errors";
import { personalInfoSchema, type PersonalInfoValues } from "@/lib/validations/profile";
import type { UserProfile } from "@/types";

export function PersonalInfoForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PersonalInfoValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: { name: profile.name, phone: profile.phone, image: profile.image ?? "" },
    mode: "onTouched",
  });

  const onSubmit = async (values: PersonalInfoValues) => {
    setServerError(null);

    const { error } = await authClient.updateUser({
      name: values.name.trim(),
      phone: values.phone.trim(),
      ...(values.image ? { image: values.image } : {}),
    });

    if (error) {
      const message = friendlyAuthError(error);
      setServerError(message);
      toast.error(message);
      return;
    }

    toast.success("Profile updated");
    reset(values); // clears the "unsaved changes" state
    await queryClient.invalidateQueries({ queryKey: ["profile"] });
    router.refresh(); // sidebar and header read the name and photo on the server
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-card space-y-6 rounded-xl border p-6 shadow-sm"
    >
      <div>
        <h2 className="text-xl font-semibold">Personal information</h2>
        <p className="text-muted-foreground mt-1 text-sm">Your name, photo and contact number.</p>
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
        <p className="mb-2 text-sm font-medium">Profile photo</p>
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <ImageUploader
              value={field.value || undefined}
              onChange={(url) => field.onChange(url ?? "")}
              shape="round"
              maxMB={2}
              removable={false}
              hint="Click the photo to replace it. JPG or PNG, up to 2 MB."
            />
          )}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            className="h-11"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </Field>

        <Field
          id="phone"
          label="Mobile number"
          optional
          error={errors.phone?.message}
          hint="Used by caterers to contact you about events."
        >
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="01712345678"
            className="h-11"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
        </Field>
      </div>

      <Field id="email" label="Email" hint="Your email is your login and can't be changed here.">
        <Input id="email" value={profile.email} disabled readOnly className="h-11" />
      </Field>

      <Button type="submit" disabled={isSubmitting || !isDirty}>
        {isSubmitting && <Spinner />}
        {isSubmitting ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}