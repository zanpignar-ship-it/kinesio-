'use client';

import { useId, useState } from 'react';
import { Axe, Check, Factory, Package, Ship, Trees, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';

type Role = { label: string; short: string; why: string; gains: string[] };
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
      {/* The cards follow the timber from the forest to the buyer; on wide screens a line links them like a chain. */}
      <div className="relative">
        <div aria-hidden className="absolute top-[52px] right-[8%] left-[8%] hidden h-px bg-gradient-to-r from-white/5 via-white/25 to-white/5 lg:block" />
        <div role="tablist" aria-orientation="horizontal" className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
                onClick={() => {
                  setActive(i);
                  // On a phone the explanation sits below all six cards: bring it into view.
                  if (window.matchMedia('(max-width: 63.99rem)').matches) {
                    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    requestAnimationFrame(() => document.getElementById(`${id}-panel`)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }));
                  }
                }}
                onKeyDown={(e) => {
                  const next = e.key === 'ArrowRight' ? (i + 1) % roles.length : e.key === 'ArrowLeft' ? (i - 1 + roles.length) % roles.length : -1;
                  if (next < 0) return;
                  e.preventDefault();
                  setActive(next);
                  document.getElementById(`${id}-tab-${next}`)?.focus();
                }}
                className={cn(
                  'group bg-card focus-visible:ring-ring flex min-h-44 flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-[transform,border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:outline-none',
                  selected ? 'border-highlight shadow-[0_18px_50px_-22px_rgba(242,207,60,0.55)]' : 'border-white/10 hover:-translate-y-0.5 hover:border-white/30',
                )}
              >
                <span
                  className={cn(
                    'flex size-14 items-center justify-center rounded-full transition-colors',
                    selected ? 'bg-highlight text-highlight-foreground' : 'bg-accent text-accent-foreground group-hover:text-foreground',
                  )}
                >
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="font-semibold leading-snug">{r.label}</span>
                <span className="text-muted-foreground text-sm leading-snug">{r.short}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        key={active}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className="izv-role-panel grid scroll-mt-6 gap-8 border-t border-white/10 pt-8 lg:grid-cols-2 lg:gap-14"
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
