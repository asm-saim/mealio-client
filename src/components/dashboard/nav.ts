import {
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  PackageSearch,
  Receipt,
  Tags,
  User,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/constants/statuses";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Only highlight on an exact match (used for the overview links) */
  exact?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const DASHBOARD_NAV: Record<Role, NavSection[]> = {
  customer: [
    {
      title: "Overview",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard/customer",
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      title: "Catering",
      items: [
        {
          label: "Explore Packages",
          href: "/dashboard/customer/packages",
          icon: PackageSearch,
        },
        {
          label: "My Bookings",
          href: "/dashboard/customer/bookings",
          icon: CalendarCheck,
        },
        {
          label: "Payments",
          href: "/dashboard/customer/payments",
          icon: CreditCard,
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          label: "Profile",
          href: "/dashboard/customer/profile",
          icon: User,
        },
      ],
    },
  ],

  manager: [
    {
      title: "Overview",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard/manager",
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      title: "Business",
      items: [
        {
          label: "Packages",
          href: "/dashboard/manager/packages",
          icon: Package,
        },
        {
          label: "Booking Requests",
          href: "/dashboard/manager/bookings",
          icon: ClipboardList,
        },
        {
          label: "Confirmed Events",
          href: "/dashboard/manager/events",
          icon: CalendarDays,
        },
        {
          label: "Payments & Revenue",
          href: "/dashboard/manager/payments",
          icon: Wallet,
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          label: "Profile",
          href: "/dashboard/manager/profile",
          icon: User,
        },
      ],
    },
  ],

  admin: [
    {
      title: "Overview",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard/admin",
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      title: "People",
      items: [
        {
          label: "Catering Managers",
          href: "/dashboard/admin/managers",
          icon: UserCog,
        },
        {
          label: "Customers",
          href: "/dashboard/admin/customers",
          icon: Users,
        },
      ],
    },
    {
      title: "Platform",
      items: [
        {
          label: "Packages",
          href: "/dashboard/admin/packages",
          icon: Package,
        },
        {
          label: "Categories",
          href: "/dashboard/admin/categories",
          icon: Tags,
        },
        {
          label: "Bookings",
          href: "/dashboard/admin/bookings",
          icon: CalendarCheck,
        },
        {
          label: "Transactions",
          href: "/dashboard/admin/transactions",
          icon: Receipt,
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          label: "Profile",
          href: "/dashboard/admin/profile",
          icon: User,
        },
      ],
    },
  ],
};

export const isNavItemActive = (item: NavItem, pathname: string) =>
  item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);

/** The item for the current page (detail pages match their parent list) */
export function getActiveNavItem(role: Role, pathname: string) {
  return DASHBOARD_NAV[role]
    .flatMap((section) => section.items)
    .filter((item) => isNavItemActive(item, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0];
}