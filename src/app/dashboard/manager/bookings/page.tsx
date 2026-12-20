import { ManagerRequests } from "@/components/booking/ManagerRequests";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Booking Requests" };

export default function ManagerBookingsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Booking Requests"
        description="Review requests from customers and accept or reject them based on your availability."
      />
      <ManagerRequests />
    </div>
  );
}