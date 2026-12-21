import { ManagerEvents } from "@/components/booking/ManagerEvents";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Confirmed Events" };

export default function ManagerEventsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Confirmed Events"
        description="Update each event's progress. Marking an event as Completed lets the customer pay the full amount."
      />
      <ManagerEvents />
    </div>
  );
}