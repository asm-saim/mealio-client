"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/shared/Loader";
import { clearAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { friendlyAuthError } from "@/lib/auth-errors";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { getSafeRedirect } from "@/lib/utils";
import { getPostLoginPath } from "@/constants/routes";
import { Field } from "./Field";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = getSafeRedirect(params.get("redirect"));
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  // Google redirects back with ?error=... when it fails (e.g. deactivated account)
  const oauthError = params.get("error");
  useEffect(() => {
    if (oauthError) {
      toast.error("Sign-in failed. Your account may be deactivated, or Google denied access.");
    }
  }, [oauthError]);

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    clearAuthToken();

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      const message = friendlyAuthError(error);
      setServerError(message);
      toast.error(message);
      return;
    }

    toast.success("Welcome back!");
    const { data: session } = await authClient.getSession();
    const role = (session?.user as { role?: string } | undefined)?.role;
    router.push(session ? getPostLoginPath(redirectTo, role) : "/dashboard");
    router.refresh();
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="text-muted-foreground mt-2">Sign in to manage your catering bookings.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        {serverError && (
          <div
            role="alert"
            className="bg-destructive/10 text-destructive rounded-lg border border-destructive/20 px-4 py-3 text-sm"
          >
            {serverError}
          </div>
        )}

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

        <Field id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Your password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </Field>

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs tracking-wider text-muted-foreground uppercase">
        <span className="bg-border h-px flex-1" /> or <span className="bg-border h-px flex-1" />
      </div>

      <GoogleButton redirectTo={redirectTo} label="Continue with Google" />

      <p className="text-muted-foreground mt-8 text-center text-sm">
        New to Mealio?{" "}
        <Link
          href={`/register${redirectTo !== "/dashboard" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="text-forest font-semibold hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
