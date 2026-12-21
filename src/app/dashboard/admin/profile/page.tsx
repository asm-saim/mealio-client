import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata = { title: "Profile" };

export default function AdminProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader title="Profile" description="Manage your admin account information." />
      <ProfileView role="admin" />
    </div>
  );
}