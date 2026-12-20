"use client";

import { useState } from "react";
import { CalendarCheck, Wallet } from "lucide-react";
import { type Column, DataTable } from "@/components/dashboard/DataTable";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";

type Row = { id: string; name: string; amount: number };
const ROWS: Row[] = [
  { id: "1", name: "Royal Wedding Feast", amount: 264000 },
  { id: "2", name: "BBQ Garden Party", amount: 28500 },
  { id: "3", name: "Executive Working Lunch", amount: 9600 },
];
const COLUMNS: Column<Row>[] = [
  { key: "name", header: "Package", cell: (r) => r.name },
  { key: "amount", header: "Amount (BDT)", align: "right", cell: (r) => r.amount.toLocaleString("en-US") },
];
const MODES = ["data", "loading", "empty", "error"] as const;

export default function UiTestPage() {
  const [mode, setMode] = useState<(typeof MODES)[number]>("data");
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="UI test"
        description="Temporary page. Delete src/app/dashboard/ui-test after checking."
        actions={<Button onClick={() => setOpen(true)}>Open dialog</Button>}
      />

      <StatGrid>
        <StatCard label="Total Bookings" value={128} icon={CalendarCheck} />
        <StatCard label="Revenue" value="1,250,000 BDT" icon={Wallet} tone="coral" hint="All time" />
        <StatCard label="Completed" value={96} icon={CalendarCheck} tone="green" />
      </StatGrid>

      <div className="flex gap-2">
        {MODES.map((m) => (
          <Button key={m} size="sm" variant={mode === m ? "default" : "outline"} onClick={() => setMode(m)}>
            {m}
          </Button>
        ))}
      </div>

      <DataTable
        columns={COLUMNS}
        rows={mode === "data" ? ROWS : []}
        getRowKey={(r) => r.id}
        isLoading={mode === "loading"}
        isError={mode === "error"}
        errorMessage="Demo error message"
        onRetry={() => setMode("data")}
        empty={{ title: "Nothing here yet", description: "Demo empty state." }}
        pagination={mode === "data" ? { page: 1, totalPages: 3, onChange: () => {} } : undefined}
        minWidth={400}
      />

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this item?"
        description="This is only a demo dialog."
        confirmLabel="Delete"
        destructive
        onConfirm={() => setOpen(false)}
      />
    </div>
  );
}