import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { CustomerPayments } from "@/components/payments/CustomerPayments";

export const metadata = { title: "Payment History" };

export default function CustomerPaymentsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Payment History"
        description="Every payment you've made or started, with its status and receipt."
      />
      <CustomerPayments />
    </div>
  );
}