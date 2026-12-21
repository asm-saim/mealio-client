import Link from "next/link";
import { Plus } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { ManagerPackages } from "@/components/packages/ManagerPackages";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Manage Packages" };

export default function ManagerPackagesPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Manage Packages"
        description="Create and manage your catering packages and the menu each one includes."
        actions={
          <Button
            render={<Link href="/dashboard/manager/packages/new" />}
            nativeButton={false}
            variant="accent"
          >
            <Plus className="size-4" /> Create package
          </Button>
        }
      />
      <ManagerPackages />
    </div>
  );
}