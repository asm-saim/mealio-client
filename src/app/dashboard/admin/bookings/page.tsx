import { AdminBookings } from "@/components/admin/AdminBookings";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "All Bookings" };

export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="All Bookings"
        description="Every booking on the platform. Open one to flag it for review or cancel a suspicious booking."
      />
      <AdminBookings />
    </div>
  );
}