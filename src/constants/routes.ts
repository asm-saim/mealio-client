
export const ROUTES = {
  home: "/",
  packages: "/packages",
  about: "/about",
  contact: "/contact",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
} as const;

export const getDashboardPath = (role?: string | null) => {
  if (role === "admin") return "/dashboard/admin";
  if (role === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
};
