import { AdminCategories } from "@/components/admin/AdminCategories";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";

export const metadata = { title: "Manage Categories" };

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Categories"
        description="The catering categories customers use to browse and filter packages."
      />
      <AdminCategories />
    </div>
  );
}