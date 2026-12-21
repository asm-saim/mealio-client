"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { TransactionRow } from "@/types";
import { TransactionDetailDialog } from "./TransactionDetailDialog";

export function TransactionActions({
  txn,
  viewer,
}: {
  txn: TransactionRow;
  viewer: "customer" | "manager" | "admin";
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex justify-end">
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Details
      </Button>
      <TransactionDetailDialog id={txn._id} open={open} onOpenChange={setOpen} viewer={viewer} />
    </div>
  );
}