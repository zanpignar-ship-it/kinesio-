export type MonthCount = { key: string; count: number };

/** Shipments per calendar month (by shipment date, UTC) for the last `months` months, oldest first. */
export function shipmentsPerMonth(dates: (string | null)[], now: Date, months = 6): MonthCount[] {
  const buckets: MonthCount[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    buckets.push({ key: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`, count: 0 });
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const date of dates) {
    const bucket = date ? byKey.get(date.slice(0, 7)) : undefined;
    if (bucket) bucket.count++;
  }
  return buckets;
}
