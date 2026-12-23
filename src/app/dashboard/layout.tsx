import { ChatWidget } from "@/components/ai/ChatWidget";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { type DashboardUser, SidebarContent } from "@/components/dashboard/DashboardSidebar";
import { DeactivatedNotice } from "@/components/dashboard/DeactivatedNotice";
import { ROLES, type Role } from "@/constants/statuses";
import { requireUser } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser("/dashboard");
  const sessionUser = session.user as {
    name: string;
    email: string;
    image?: string | null;
    role?: string;
    isActive?: boolean;
  };

  if (sessionUser.isActive === false) return <DeactivatedNotice />;

  const role: Role = ROLES.includes(sessionUser.role as Role) ? (sessionUser.role as Role) : "customer";
  const user: DashboardUser = {
    name: sessionUser.name,
    email: sessionUser.email,
    image: sessionUser.image ?? null,
  };

  return (
    <div className="bg-background min-h-svh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SidebarContent role={role} user={user} />
      </aside>

      <div className="lg:pl-64">
        <DashboardHeader role={role} user={user} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {role === "customer" && <ChatWidget />}
    </div>
  );
}