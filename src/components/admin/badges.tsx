import { ROLE_LABELS, type Role } from "@/constants/statuses";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

const ROLE_STYLES: Record<Role, string> = {
  customer: "border-slate-200 bg-slate-100 text-slate-800",
  manager: "border-sky-200 bg-sky-100 text-sky-900",
  admin: "border-violet-200 bg-violet-100 text-violet-900",
};

export const RoleBadge = ({ role }: { role: Role }) => (
  <span className={cn(base, ROLE_STYLES[role])}>{ROLE_LABELS[role]}</span>
);

export const ActiveBadge = ({ active }: { active: boolean }) => (
  <span
    className={cn(
      base,
      active ? "border-emerald-200 bg-emerald-100 text-emerald-900" : "border-red-200 bg-red-100 text-red-900"
    )}
  >
    {active ? "Active" : "Deactivated"}
  </span>
);