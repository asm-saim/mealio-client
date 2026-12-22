import { AdminTransactions } from "@/components/admin/AdminTransactions";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Transactions" };

export default function AdminTransactionsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Transactions"
        description="Monitor every payment. Payments are only ever confirmed by the payment provider, never by hand."
      />
      <AdminTransactions />
    </div>
  );
}