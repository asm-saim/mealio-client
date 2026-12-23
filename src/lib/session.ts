import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// cache() makes layout + page share one lookup per request.
// A transient auth/DB failure should send the visitor to /login, not crash the
// Server Component render with a 500 (which also breaks hydration).
export const getServerSession = cache(async () => {
  // Keep headers() outside try/catch: Next relies on its prerender rejection
  // propagating to React to mark the route dynamic.
  const requestHeaders = await headers();
  try {
    return await auth.api.getSession({ headers: requestHeaders });
  } catch (error) {
    console.error("Failed to get server session:", error);
    return null;
  }
});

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