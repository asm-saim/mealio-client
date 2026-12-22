"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { BOOKING_STATUS_META } from "@/constants/statuses";
import type { StatusCount } from "@/types";
import { ChartEmpty } from "./ChartCard";
import { STATUS_COLORS } from "./colors";

export function StatusDonut({ data }: { data: StatusCount[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) {
    return <ChartEmpty title="No bookings yet" description="The status breakdown appears after the first booking." />;
  }

  const rows = data.map((d) => ({ ...d, label: BOOKING_STATUS_META[d.status].label }));
  const visible = rows.filter((r) => r.count > 0);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-52 w-52" role="img" aria-label="Booking status distribution">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="count"
              nameKey="label"
              innerRadius={60}
              outerRadius={92}
              paddingAngle={visible.length > 1 ? 3 : 0}
              stroke="none"
            >
              {visible.map((r) => (
                <Cell key={r.status} fill={STATUS_COLORS[r.status]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-heading text-3xl font-semibold">{total}</p>
            <p className="text-muted-foreground text-xs">bookings</p>
          </div>
        </div>
      </div>

      {/* The legend carries the exact numbers, so colour is never the only cue */}
      <ul className="w-full space-y-2">
        {rows.map((r) => (
          <li key={r.status} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full" style={{ backgroundColor: STATUS_COLORS[r.status] }} />
              {r.label}
            </span>
            <span className="font-medium tabular-nums">
              {r.count}{" "}
              <span className="text-muted-foreground font-normal">({Math.round((r.count / total) * 100)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
