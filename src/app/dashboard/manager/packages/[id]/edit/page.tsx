import Link from "next/link";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { EditPackage } from "@/components/packages/EditPackage";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Edit Package" };

export default async function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Edit Package"
        description="Update pricing, images and menu items. Existing bookings keep the details they were made with."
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
      <EditPackage id={id} />
    </div>
  );
}