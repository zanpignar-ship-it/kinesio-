'use client';

import { useId, useState } from 'react';
import { Axe, Check, Factory, Package, Ship, Trees, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';

type Role = { label: string; why: string; gains: string[] };
type Props = { roles: Role[]; whyLabel: string; gainsLabel: string };

const ICONS = [Trees, Axe, Truck, Factory, Package, Ship];

/** "Who are you?" – one role at a time, so each visitor reads only what concerns them. */
export function RolePicker({ roles, whyLabel, gainsLabel }: Props) {
  const [active, setActive] = useState(0);
  const id = useId();
  const role = roles[active] ?? roles[0];
  if (!role) return null;
  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-orientation="horizontal" className="flex flex-wrap gap-2">
        {roles.map((r, i) => {
          const Icon = ICONS[i] ?? Trees;
          const selected = i === active;
          return (
            <button
              key={r.label}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                const next = e.key === 'ArrowRight' ? (i + 1) % roles.length : e.key === 'ArrowLeft' ? (i - 1 + roles.length) % roles.length : -1;
                if (next < 0) return;
                e.preventDefault();
                setActive(next);
                document.getElementById(`${id}-tab-${next}`)?.focus();
              }}
              className={cn(
                'focus-visible:ring-ring inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none sm:text-base',
                selected ? 'border-highlight bg-highlight text-highlight-foreground' : 'text-foreground/85 hover:text-foreground border-white/15 hover:border-white/35',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {r.label}
            </button>
          );
        })}
      </div>
      <div
        key={active}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className="izv-role-panel grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-2 lg:gap-14"
      >
        <div className="flex flex-col gap-3">
          <h3 className="text-muted-foreground text-sm font-medium">{whyLabel}</h3>
          <p className="max-w-[56ch] text-xl leading-relaxed">{role.why}</p>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-primary text-sm font-medium">{gainsLabel}</h3>
          <ul className="flex flex-col gap-3">
            {role.gains.map((g) => (
              <li key={g} className="flex gap-3 text-lg">
                <Check className="text-primary mt-1 size-5 shrink-0" aria-hidden />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
