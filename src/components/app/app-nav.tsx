'use client';

import { BookOpen, FileText, LayoutDashboard, LifeBuoy, MapPinned, Settings, Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

const ITEMS = [
  { href: '/app', key: 'dashboard', icon: LayoutDashboard },
  { href: '/app/plots', key: 'plots', icon: MapPinned },
  { href: '/app/documents', key: 'documents', icon: FileText },
  { href: '/app/shipments', key: 'shipments', icon: Truck },
  { href: '/app/master-data', key: 'masterData', icon: BookOpen },
  { href: '/app/settings', key: 'settings', icon: Settings },
  { href: '/app/help', key: 'help', icon: LifeBuoy },
] as const;

function isActive(pathname: string, href: string) {
  return href === '/app' ? pathname === '/app' : pathname === href || pathname.startsWith(`${href}/`);
}

/** Main navigation: a floating rail of icons on large screens (names on hover), a scrollable row of pills on phones. */
export function AppNav({ variant }: { variant: 'rail' | 'bar' }) {
  const t = useTranslations('app.nav');
  const pathname = usePathname();
  if (variant === 'bar') {
    return (
      <nav aria-label={t('label')} className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {ITEMS.map(({ href, key, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                active ? 'bg-highlight text-highlight-foreground' : 'text-sidebar-muted hover:text-sidebar-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {t(key)}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav aria-label={t('label')} className="flex flex-col gap-1.5">
      {ITEMS.map(({ href, key, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group relative flex size-11 items-center justify-center rounded-2xl transition-colors',
              active ? 'bg-highlight text-highlight-foreground' : 'text-sidebar-muted hover:bg-white/10 hover:text-white',
            )}
          >
            <Icon className="size-5" aria-hidden />
            <span className="sr-only">{t(key)}</span>
            <span
              aria-hidden
              className="pointer-events-none absolute left-full z-40 ml-3 rounded-lg bg-[oklch(0.14_0.02_160)] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {t(key)}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
