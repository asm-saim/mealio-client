import { AdminOverview } from "@/components/analytics/AdminOverview";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Dashboard" };

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="Platform overview"
        description="Users, packages, bookings and verified revenue across Mealio."
      />
      <AdminOverview />
    </div>
  );
}
