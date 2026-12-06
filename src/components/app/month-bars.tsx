import type { MonthCount } from '@/lib/dashboard/monthly';
import { cn } from '@/lib/utils';

/** Thin bars, one per month; the last (current) month is highlighted. Each bar carries its number, so no axis is needed. */
export function MonthBars({ months, labels }: { months: MonthCount[]; labels: string[] }) {
  const max = Math.max(1, ...months.map((m) => m.count));
  return (
    <ol className="flex items-end gap-3">
      {months.map((m, i) => {
        const current = i === months.length - 1;
        return (
          <li key={m.key} className="flex flex-1 flex-col items-center gap-1.5 text-xs">
            <span className={cn('font-semibold tabular-nums', current ? 'text-highlight' : 'text-white/90')}>{m.count}</span>
            <span className="flex h-20 items-end" aria-hidden>
              <span
                className={cn('block rounded-full', current ? 'bg-highlight w-1.5' : 'w-1 bg-gradient-to-b from-white to-white/35')}
                style={{ height: `${Math.max(6, (m.count / max) * 100)}%` }}
              />
            </span>
            <span className="text-muted-foreground">{labels[i]}</span>
          </li>
        );
      })}
    </ol>
  );
}
