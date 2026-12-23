import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// cache() makes layout + page share one lookup per request
export const getServerSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
);

/** Page guard: sends logged-out visitors to /login and brings them back afterwards. */
export async function requireUser(redirectTo = "/dashboard") {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  return session;
}

/** Page guard for roles: wrong role goes to /unauthorized. */
export async function requireRole(roles: string[], redirectTo = "/dashboard") {
  const session = await requireUser(redirectTo);
  const role = (session.user as { role?: string }).role ?? "customer";
  if (!roles.includes(role)) redirect("/unauthorized");
  return session;
}