import { Check, X } from "lucide-react";
import type { BookingStatus } from "@/constants/statuses";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { StatusHistoryEntry } from "@/types";

const FLOW: BookingStatus[] = ["pending", "confirmed", "preparation", "in_progress", "completed"];

const LABELS: Record<BookingStatus, string> = {
  pending: "Request submitted",
  confirmed: "Booking confirmed",
  preparation: "Preparation started",
  in_progress: "Catering in progress",
  completed: "Event completed",
  rejected: "Request declined",
  cancelled: "Request cancelled",
};

type Step = { status: BookingStatus; state: "done" | "current" | "upcoming" | "failed" };

export function StatusTimeline({
  status,
  history,
}: {
  status: BookingStatus;
  history: StatusHistoryEntry[];
}) {
  const at = (s: BookingStatus) => history.find((h) => h.status === s)?.at;
  const terminal = status === "rejected" || status === "cancelled";
  const current = FLOW.indexOf(status);

  const steps: Step[] = terminal
    ? [
        { status: "pending", state: "done" },
        { status, state: "failed" },
      ]
    : FLOW.map((s, i) => ({
        status: s,
        state: i < current || status === "completed" ? "done" : i === current ? "current" : "upcoming",
      }));

  return (
    <ol className="space-y-0">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const time = at(step.status);
        return (
          <li key={step.status} className="relative flex gap-3 pb-6 last:pb-0">
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 left-[13px] h-[calc(100%-1.75rem)] w-0.5",
                  step.state === "done" ? "bg-navy" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "relative grid size-7 shrink-0 place-items-center rounded-full border-2",
                step.state === "done" && "bg-navy border-navy text-white",
                step.state === "current" && "border-coral bg-coral/20",
                step.state === "upcoming" && "bg-card border-border",
                step.state === "failed" && "border-destructive bg-destructive text-white"
              )}
            >
              {step.state === "done" && <Check className="size-3.5" />}
              {step.state === "failed" && <X className="size-3.5" />}
              {step.state === "current" && <span className="bg-coral size-2.5 rounded-full" />}
            </span>
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  "text-sm font-medium",
                  step.state === "upcoming" && "text-muted-foreground",
                  step.state === "failed" && "text-destructive"
                )}
              >
                {LABELS[step.status]}
              </p>
              {time && <p className="text-muted-foreground text-xs">{formatDateTime(time)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}