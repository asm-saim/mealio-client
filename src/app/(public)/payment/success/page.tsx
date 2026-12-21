import { PaymentResult } from "@/components/payments/PaymentResult";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment" };

const first = (value?: string | string[]) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined;

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sessionId = first((await searchParams).session_id);

  // Refreshing this page keeps you signed in. Anyone else goes to login or /unauthorized.
  await requireRole(
    ["customer"],
    `/payment/success${sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ""}`
  );

  return (
    <section className="mx-auto max-w-xl px-6 py-16">
      <PaymentResult sessionId={sessionId} />
    </section>
  );
}