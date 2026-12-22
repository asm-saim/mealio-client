import { AdminCustomers } from "@/components/admin/AdminCustomers";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Customers" };

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Customers"
        description="Search registered users, view their details and change roles. Role changes apply immediately."
      />
      <AdminCustomers />
    </div>
  );
}