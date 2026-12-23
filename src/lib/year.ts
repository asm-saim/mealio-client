import { cacheLife } from "next/cache";

/** Cached, so prerendered pages can read the year. Server Components only. */
export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
