import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPackages } from "@/services/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // reads live packages
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const pages: MetadataRoute.Sitemap = ["", "/packages", "/about", "/contact"].map((path) => ({
    url: `${base}${path}`,
  }));

  try {
    for (let page = 1; page <= 20; page++) {
      const { data, meta } = await getPackages({ page: String(page) });
      pages.push(...data.map((pkg) => ({ url: `${base}/packages/${pkg._id}` })));
      if (page >= meta.totalPages) break;
    }
  } catch {
    // The API is unreachable: the static pages are still listed
  }
  return pages;
}
