
import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { authClient } from "@/lib/auth-client";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/** For public endpoints (packages list, categories, contact). Sends no token. */
export const publicApi = axios.create({ baseURL, timeout: 15000 });

/** For protected endpoints. Attaches Authorization: Bearer <jwt> automatically. */
export const api = axios.create({ baseURL, timeout: 15000 });

// ---- token cache (JWTs live 15 minutes; don't fetch one per request) ----
let cached: { token: string; expiresAt: number } | null = null;
let inflight: Promise<string | null> | null = null;
let sessionKnownInactive = false;

/** Call after sign-in and sign-out so the next request uses the right user's token. */
export function clearAuthToken() {
  cached = null;
  inflight = null;
  sessionKnownInactive = false;
}

/** Avoid calling /api/auth/token (401) once the client knows there is no session. */
export function setSessionKnownInactive(inactive: boolean) {
  if (inactive) clearAuthToken();
  sessionKnownInactive = inactive;
}

function readExpiry(token: string): number {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return (JSON.parse(atob(part)).exp ?? 0) * 1000;
  } catch {
    return 0;
  }
}

async function getToken(forceRefresh = false): Promise<string | null> {
  if (sessionKnownInactive) return null;

  if (!forceRefresh && cached && cached.expiresAt - Date.now() > 30_000) {
    return cached.token;
  }

  if (!inflight) {
    // Concurrent requests share one token fetch
    inflight = authClient
      .token()
      .then(({ data }) => {
        if (!data?.token) {
          cached = null;
          return null;
        }

        cached = {
          token: data.token,
          expiresAt: readExpiry(data.token),
        };

        return data.token;
      })
      .catch(() => null)
      .finally(() => {
        inflight = null;
      });
  }

  return inflight;
}

api.interceptors.request.use(async (config) => {
  const token = await getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

type RetryConfig = InternalAxiosRequestConfig & {
  _retried?: boolean;
};

// On a 401, fetch a fresh token and retry the request once
api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as RetryConfig | undefined;

  if (error.response?.status === 401 && original && !original._retried) {
    original._retried = true;

    const token = await getToken(true);

    if (token) {
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    }
  }

  return Promise.reject(error);
});

/** Turns any thrown error into a message safe to show in a toast. */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Cannot reach the server. Check your connection and try again.";
    }

    return error.response.data?.message ?? fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

/** Field-level errors from the server's validation: [{ field, message }] */
export function getFieldErrors(
  error: unknown
): { field: string; message: string }[] {
  if (
    axios.isAxiosError(error) &&
    Array.isArray(error.response?.data?.errors)
  ) {
    return error.response.data.errors;
  }

  return [];
}

export function getErrorStatus(error: unknown): number | null {
  return axios.isAxiosError(error)
    ? (error.response?.status ?? null)
    : null;
}
