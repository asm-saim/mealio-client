import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata = { title: "Profile" };

export default function CustomerProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader title="Profile" description="Manage your personal and contact information." />
      <ProfileView role="customer" />
    </div>
  );
}