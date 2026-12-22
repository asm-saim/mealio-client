import { AdminManagers } from "@/components/admin/AdminManagers";
import { AuthorizeManagerButton } from "@/components/admin/AuthorizeManagerDialog";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Catering Managers" };

export default function AdminManagersPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Catering Managers"
        description="Authorize caterers, activate or deactivate accounts, and review their packages and bookings."
        actions={<AuthorizeManagerButton />}
      />
      <AdminManagers />
    </div>
  );
}