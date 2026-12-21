import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata = { title: "Profile" };

export default function ManagerProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Profile & Business"
        description="Manage your personal profile and the business details customers see."
      />
      <ProfileView role="manager" />
    </div>
  );
}