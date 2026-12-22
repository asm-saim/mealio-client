import Link from "next/link";
import { CustomerOverview } from "@/components/analytics/CustomerOverview";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/session";

export const metadata = { title: "Dashboard" };

export default async function CustomerDashboardPage() {
  const session = await getServerSession();
  const firstName = session?.user.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title={`Welcome back, ${firstName}`}
        description="Here's where your catering bookings and payments stand."
        actions={
          <Button
            render={<Link href="/dashboard/customer/packages" />}
            nativeButton={false}
            variant="accent"
          >
            Explore Catering Services
          </Button>
        }
      />
      <CustomerOverview />
    </div>
  );
}
