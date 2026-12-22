export function MonthsSelect({ value, onChange }: { value: number; onChange: (months: number) => void }) {
  return (
    <select
      aria-label="Time range"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="border-input bg-background h-9 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {[3, 6, 12].map((m) => (
        <option key={m} value={m}>
          Last {m} months
        </option>
      ))}
    </select>
  );
}
