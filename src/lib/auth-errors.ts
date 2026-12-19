type AuthError = { message?: string; status?: number; code?: string };

export function friendlyAuthError(error: AuthError | null | undefined) {
  if (!error) return "Something went wrong. Please try again.";
  if (error.status === 429) return "Too many attempts. Please wait a moment and try again.";
  if (error.status && error.status >= 500) return "Our server had a problem. Please try again.";
  return error.message || "Something went wrong. Please try again.";
}