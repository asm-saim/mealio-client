"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/shared/Loader";
import { clearAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { friendlyAuthError } from "@/lib/auth-errors";
import { uploadImage } from "@/lib/upload";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";
import { getSafeRedirect } from "@/lib/utils";
import { AvatarPicker } from "./AvatarPicker";
import { Field } from "./Field";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";
import { PasswordRules } from "./PasswordRules";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = getSafeRedirect(params.get("redirect"));

  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const password = useWatch({ control, name: "password" });

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);

    let image: string | undefined;
    if (avatar) {
      try {
        image = await uploadImage(avatar);
      } catch (e) {
        const message = e instanceof Error ? e.message : "Image upload failed";
        setServerError(message);
        toast.error(message);
        return;
      }
    }

    clearAuthToken();
    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email,
      password: values.password,
      phone: values.phone || undefined,
      image,
    });

    if (error) {
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
        setError("email", { message: "An account with this email already exists" });
        toast.error("An account with this email already exists");
      } else {
        const message = friendlyAuthError(error);
        setServerError(message);
        toast.error(message);
      }
      return;
    }

    toast.success("Account created. Welcome to Mealio!");
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Create your account</h1>
      <p className="text-muted-foreground mt-2">
        Join Mealio to discover and book trusted catering partners.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        {serverError && (
          <div
            role="alert"
            className="bg-destructive/10 text-destructive rounded-lg border border-destructive/20 px-4 py-3 text-sm"
          >
            {serverError}
          </div>
        )}

        <AvatarPicker
          file={avatar}
          onChange={setAvatar}
          onError={setAvatarError}
          error={avatarError}
        />

        <Field id="name" label="Full name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Your full name"
            className="h-11"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </Field>

        <Field id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-11"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </Field>

        <Field
          id="phone"
          label="Mobile number"
          optional
          error={errors.phone?.message}
          hint="Used by caterers to contact you about your event."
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

        <Field id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Create a password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </Field>
        <PasswordRules value={password ?? ""} />

        <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </Field>

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs tracking-wider text-muted-foreground uppercase">
        <span className="bg-border h-px flex-1" /> or <span className="bg-border h-px flex-1" />
      </div>

      <GoogleButton redirectTo={redirectTo} label="Sign up with Google" />

      <p className="text-muted-foreground mt-8 text-center text-sm">
        Already have an account?{" "}
        <Link
          href={`/login${redirectTo !== "/dashboard" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="text-forest font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>
      <p className="text-muted-foreground mt-3 text-center text-xs">
        Are you a caterer? Partner accounts are approved by our team.{" "}
        <Link href="/contact" className="text-forest font-medium hover:underline">
          Contact us
        </Link>
      </p>
    </div>
  );
}
