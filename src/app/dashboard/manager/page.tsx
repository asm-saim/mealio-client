import Link from "next/link";
import { Plus } from "lucide-react";
import { ManagerOverview } from "@/components/analytics/ManagerOverview";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/session";

export const metadata = { title: "Dashboard" };

export default async function ManagerDashboardPage() {
  const session = await getServerSession();
  const firstName = session?.user.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title={`Welcome back, ${firstName}`}
        description="Your packages, booking requests, events and revenue at a glance."
        actions={
          <Button
            render={<Link href="/dashboard/manager/packages/new" />}
            nativeButton={false}
            variant="accent"
          >
            <Plus className="size-4" /> Create package
          </Button>
        }
      />
      <ManagerOverview />
    </div>
  );
}
