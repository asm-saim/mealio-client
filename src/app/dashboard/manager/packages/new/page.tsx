import Link from "next/link";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { PackageForm } from "@/components/packages/PackageForm";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Create Package" };

export default function NewPackagePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Create Package"
        description="Add the details, pricing and menu for a new catering package."
        actions={
          <Button
            render={<Link href="/dashboard/manager/packages" />}
            nativeButton={false}
            variant="outline"
          >
            Back to packages
          </Button>
        }
      />
      <PackageForm mode="create" />
    </div>
  );
}