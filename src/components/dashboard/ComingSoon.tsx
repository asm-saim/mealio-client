import { Hammer } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { DashboardPageHeader } from "./DashboardPageHeader";

export function ComingSoon({ title, part }: { title: string; part: number }) {
  return (
    <div className="space-y-6">
      <DashboardPageHeader title={title} />
      <EmptyState
        icon={Hammer}
        title="This section is under construction"
        description={`Planned for Part ${part} of the build.`}
      />
    </div>
  );
}