import { redirect } from "next/navigation";
import { getDashboardPath } from "@/constants/routes";
import { requireUser } from "@/lib/session";

export default async function DashboardIndex() {
  const session = await requireUser("/dashboard");
  redirect(getDashboardPath((session.user as { role?: string }).role));
}