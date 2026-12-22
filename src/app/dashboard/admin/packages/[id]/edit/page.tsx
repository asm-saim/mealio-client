import Link from "next/link";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { EditPackage } from "@/components/packages/EditPackage";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Edit Package" };

export default async function AdminEditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Edit Package"
        description="You're editing this package as an administrator. The caterer will be notified."
        actions={
          <Button render={<Link href="/dashboard/admin/packages" />} nativeButton={false} variant="outline">
            Back to packages
          </Button>
        }
      />
      <EditPackage id={id} backHref="/dashboard/admin/packages" />
    </div>
  );
}