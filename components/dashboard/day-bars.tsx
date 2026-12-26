export interface DayCount { date: string; count: number }

const day = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** One small bar for each of the last 14 days across the whole card. Today is the brightest; a day with nothing is a flat mark, so an empty card still shows its days. */
export function DayBars({ data, label }: { data?: DayCount[]; label: string }) {
  if (!data?.length) return <div className="h-7" aria-hidden="true" />;
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <div role="img" aria-label={`${label}, last ${data.length} days: ${total}`} className="flex h-7 items-end gap-[3px]">
      {data.map((d, i) => (
        <span key={d.date} title={`${day(d.date)}: ${d.count.toLocaleString()}`} className="flex h-full min-w-0 flex-1 items-end">
          <span
            className="block w-full rounded-[2px]"
            style={{
              height: d.count ? `${Math.max(18, (d.count / max) * 100)}%` : "3px",
              background: "var(--chart-ink)",
              opacity: !d.count ? 0.14 : i === data.length - 1 ? 0.95 : 0.45,
            }}
          />
        </span>
      ))}
    </div>
  );
}
