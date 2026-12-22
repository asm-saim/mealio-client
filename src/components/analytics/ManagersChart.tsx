"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { UserCog } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { ManagerBookingStat } from "@/types";
import { ChartEmpty } from "./ChartCard";
import { CHART } from "./colors";

const tick = { fill: CHART.text, fontSize: 12 };

function ManagerTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: ManagerBookingStat }>;
}) {
  if (!active || !payload?.length) return null;
  const m = payload[0].payload;
  return (
    <div className="bg-card rounded-lg border px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold">{m.name}</p>
      <p>Bookings: {m.bookings}</p>
      <p>Completed events: {m.completed}</p>
      <p className="text-navy">Revenue received: {formatPrice(m.revenue)}</p>
    </div>
  );
}

export function ManagersChart({ data }: { data: ManagerBookingStat[] }) {
  if (data.length === 0) {
    return (
      <ChartEmpty
        icon={UserCog}
        title="No bookings yet"
        description="Caterers appear here as soon as they receive bookings."
      />
    );
  }

  return (
    <>
      <div
        className="w-full"
        style={{ height: Math.max(240, data.length * 46 + 30) }}
        role="img"
        aria-label="Total bookings for each catering manager"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
            <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={tick} />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              tickLine={false}
              axisLine={false}
              tick={tick}
              tickFormatter={(value: string) => (value.length > 18 ? `${value.slice(0, 17)}…` : value)}
            />
            <Tooltip content={<ManagerTooltip />} cursor={{ fill: "rgba(4, 49, 72, 0.06)" }} />
            <Bar dataKey="bookings" name="Bookings" fill={CHART.navy} radius={[0, 6, 6, 0]} barSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>Bookings per catering manager</caption>
        <thead>
          <tr>
            <th>Caterer</th>
            <th>Bookings</th>
            <th>Completed</th>
            <th>Revenue</th>
          </tr>
        </thead>
        <tbody>
          {data.map((m) => (
            <tr key={m.managerId}>
              <td>{m.name}</td>
              <td>{m.bookings}</td>
              <td>{m.completed}</td>
              <td>{formatPrice(m.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
