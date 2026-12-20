import { CustomerBookings } from "@/components/booking/CustomerBookings";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "My Bookings" };

export default function CustomerBookingsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Bookings"
        description="Track your catering requests from submission to completion."
      />
      <CustomerBookings />
    </div>
  );
}