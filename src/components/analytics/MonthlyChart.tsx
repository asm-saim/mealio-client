"use client";

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact, formatPrice } from "@/lib/utils";
import type { MonthPoint } from "@/types";
import { ChartEmpty } from "./ChartCard";
import { CHART } from "./colors";

function MonthTooltip({
  active,
  payload,
  amountLabel,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: MonthPoint }>;
  amountLabel: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="bg-card rounded-lg border px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold">{point.fullLabel}</p>
      <p className="text-navy">
        {amountLabel}: {formatPrice(point.amount)}
      </p>
      <p className="text-terracotta">Bookings: {point.bookings}</p>
    </div>
  );
}

const tick = { fill: CHART.text, fontSize: 12 };

export function MonthlyChart({ data, amountLabel }: { data: MonthPoint[]; amountLabel: string }) {
  if (data.every((d) => d.amount === 0 && d.bookings === 0)) {
    return (
      <ChartEmpty
        title="No activity in this period"
        description="Bookings and payments will appear here as they happen."
      />
    );
  }

  return (
    <>
      <div className="h-72 w-full" role="img" aria-label={`Monthly ${amountLabel.toLowerCase()} and number of bookings`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={tick} />
            <YAxis
              yAxisId="amount"
              tickLine={false}
              axisLine={false}
              tick={tick}
              width={48}
              tickFormatter={(value: number) => formatCompact(value)}
            />
            <YAxis
              yAxisId="bookings"
              orientation="right"
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={tick}
              width={32}
            />
            <Tooltip
              content={<MonthTooltip amountLabel={amountLabel} />}
              cursor={{ fill: "rgba(4, 49, 72, 0.06)" }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Bar
              yAxisId="amount"
              dataKey="amount"
              name={`${amountLabel} (BDT)`}
              fill={CHART.navy}
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
            <Line
              yAxisId="bookings"
              dataKey="bookings"
              name="Bookings"
              type="monotone"
              stroke={CHART.coral}
              strokeWidth={3}
              dot={{ r: 4, fill: CHART.coral, strokeWidth: 0 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Screen-reader version of the same numbers */}
      <table className="sr-only">
        <caption>Monthly {amountLabel.toLowerCase()} and bookings</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>{amountLabel}</th>
            <th>Bookings</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <td>{d.fullLabel}</td>
              <td>{formatPrice(d.amount)}</td>
              <td>{d.bookings}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
