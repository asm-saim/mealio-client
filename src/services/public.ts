import type {
  ApiItem,
  ApiList,
  Category,
  PackageCardData,
  PackageDetail,
  PublicStats,
  Testimonial,
} from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export class ApiRequestError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function apiGet<T>(path: string, revalidate = 30): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}/api${path}`, { next: { revalidate } });
  } catch {
    throw new ApiRequestError(0, "We couldn't reach the server. Please try again in a moment.");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, json?.message ?? "Request failed");
  return json as T;
}

export type PackagesQuery = Partial<
  Record<"search" | "category" | "minPrice" | "maxPrice" | "sort" | "page", string>
>;

export const PACKAGES_PER_PAGE = 9;

export function getPackages(query: PackagesQuery) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value) qs.set(key, value);
  qs.set("limit", String(PACKAGES_PER_PAGE));
  return apiGet<ApiList<PackageCardData>>(`/packages?${qs}`);
}

export const getFeaturedPackages = (limit = 6) =>
  apiGet<ApiItem<PackageCardData[]>>(`/packages/featured?limit=${limit}`);

export const getPackage = (id: string) =>
  apiGet<ApiItem<PackageDetail>>(`/packages/${encodeURIComponent(id)}`);

export const getCategories = () => apiGet<ApiItem<Category[]>>("/categories");

export const getStats = () => apiGet<ApiItem<PublicStats>>("/stats");

export const getTestimonials = (limit = 3) =>
  apiGet<ApiItem<Testimonial[]>>(`/reviews/featured?limit=${limit}`);