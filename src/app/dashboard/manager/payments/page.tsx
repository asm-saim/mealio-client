import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { ManagerPayments } from "@/components/payments/ManagerPayments";

export const metadata = { title: "Payments & Revenue" };

export default function ManagerPaymentsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Payments & Revenue"
        description="Money is paid by customers after each event is completed. Payments are confirmed automatically, and can't be marked as paid by hand."
      />
      <ManagerPayments />
    </div>
  );
}