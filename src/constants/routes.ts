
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

/** Where to go after sign-in: never into another role's dashboard. */
export const getPostLoginPath = (redirectTo: string, role?: string | null) => {
  const home = getDashboardPath(role);
  if (!/^\/dashboard($|[/?#])/.test(redirectTo)) return redirectTo;
  const isOwn = redirectTo.startsWith(home) && /^($|[/?#])/.test(redirectTo.slice(home.length));
  return isOwn ? redirectTo : home;
};
