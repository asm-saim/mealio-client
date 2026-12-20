"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { Spinner } from "@/components/shared/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage, publicApi } from "@/lib/api";
import { CONTACT_SUBJECTS, contactSchema, type ContactValues } from "@/lib/validations/contact";

export function ContactForm() {
  const params = useSearchParams();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: params.get("subject") === "partner" ? "Become a catering partner" : "General inquiry",
      message: "",
      website: "",
    },
    mode: "onTouched",
  });

  const onSubmit = async (values: ContactValues) => {
    setServerError(null);
    try {
      await publicApi.post("/api/contact", values);
      toast.success("Message sent. We'll be in touch soon!");
      setSent(true);
      reset();
    } catch (error) {
      const message = getErrorMessage(error, "We couldn't send your message. Please try again.");
      setServerError(message);
      toast.error(message);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <CheckCircle2 className="text-navy size-14" />
        <h2 className="mt-4 text-2xl font-semibold">Thank you!</h2>
        <p className="text-muted-foreground mt-2 max-w-sm">
          Your message has been received. Our team will reply by email as soon as possible.
        </p>
        <Button className="mt-6" variant="outline" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {serverError && (
        <div role="alert" className="bg-destructive/10 text-destructive border-destructive/20 rounded-lg border px-4 py-3 text-sm">
          {serverError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" className="h-11" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="h-11"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </Field>
      </div>

      <Field id="subject" label="Subject" error={errors.subject?.message}>
        <select
          id="subject"
          className="border-input bg-background h-11 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...register("subject")}
        >
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
      </Field>

      <Field id="message" label="Message" error={errors.message?.message}>
        <Textarea
          id="message"
          rows={6}
          placeholder="How can we help?"
          aria-invalid={!!errors.message}
          {...register("message")}
        />
      </Field>

      {/* Honeypot: hidden from people, bots fill it in */}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting && <Spinner />}
        {isSubmitting ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}