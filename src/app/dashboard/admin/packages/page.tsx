import { AdminPackages } from "@/components/admin/AdminPackages";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Manage Packages" };

export default function AdminPackagesPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Packages"
        description="Every catering package on the platform. Hide, feature, edit or remove packages that need attention."
      />
      <AdminPackages />
    </div>
  );
}