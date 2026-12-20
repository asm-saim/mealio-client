import Link from "next/link";
import { NotificationBell } from "@/components/layout/NotificationBell"
import { UserMenu } from "@/components/layout/UserMenu";
import { Logo } from "@/components/shared/Logo";
import { requireUser } from "@/lib/session";

const LINKS: Record<string, { label: string; href: string }[]> = {
  customer: [
    { label: "Browse packages", href: "/packages" },
    { label: "My bookings", href: "/dashboard/customer/bookings" },
  ],
  manager: [{ label: "Booking requests", href: "/dashboard/manager/bookings" }],
  admin: [],
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser("/dashboard");
  const role = (session.user as { role?: string }).role ?? "customer";

  return (
    <div className="bg-background min-h-svh">
      <header className="bg-card border-b">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-6">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {(LINKS[role] ?? []).map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-navy">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <NotificationBell solid />
            <UserMenu solid />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}