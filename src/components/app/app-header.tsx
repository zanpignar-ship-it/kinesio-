import { ChevronsUpDown, LogOut } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { LogoMark } from '@/components/brand/logo';
import { Link } from '@/i18n/navigation';
import { signOut } from '@/app/[locale]/(auth)/actions';
import { switchOrganization } from '@/app/[locale]/app/actions';
import type { Membership } from '@/lib/auth/session';
import { AppNav } from './app-nav';

type Props = { current: Membership; all: Membership[]; email: string | null };

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

async function OrgSwitcher({ current, all }: Pick<Props, 'current' | 'all'>) {
  const t = await getTranslations();
  const locale = await getLocale();
  if (all.length <= 1) {
    return (
      <div className="flex min-w-0 items-center gap-2.5 rounded-lg bg-white/5 px-2.5 py-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-200/15 text-xs font-semibold text-emerald-100">
          {initials(current.organization.name)}
        </span>
        <span className="text-sidebar-foreground truncate text-sm font-medium">{current.organization.name}</span>
      </div>
    );
  }
  return (
    <form action={switchOrganization} className="flex flex-col gap-1.5">
      <input type="hidden" name="locale" value={locale} />
      <label htmlFor="org" className="sr-only">
        {t('app.switchOrganization')}
      </label>
      <div className="relative">
        <select
          id="org"
          name="organizationId"
          defaultValue={current.organization.id}
          className="text-sidebar-foreground h-10 w-full appearance-none rounded-lg border border-white/10 !bg-white/5 py-0 pr-8 pl-2.5 text-sm font-medium shadow-none"
        >
          {all.map((m) => (
            <option key={m.organization.id} value={m.organization.id} className="text-foreground">
              {m.organization.name}
            </option>
          ))}
        </select>
        <ChevronsUpDown className="text-sidebar-muted pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2" aria-hidden />
      </div>
      <button type="submit" className="text-sidebar-muted hover:text-sidebar-foreground self-start text-xs underline-offset-4 hover:underline">
        {t('app.switchOrganization')}
      </button>
    </form>
  );
}

async function SignOut({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations();
  const locale = await getLocale();
  return (
    <form action={signOut}>
      <input type="hidden" name="locale" value={locale} />
      <button
        type="submit"
        className="text-sidebar-muted hover:text-sidebar-foreground flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-white/5"
        aria-label={compact ? t('auth.signOut') : undefined}
      >
        <LogOut className="size-4" aria-hidden />
        {compact ? null : t('auth.signOut')}
      </button>
    </form>
  );
}

/** App chrome: logo top left and a floating glass rail of icons on large screens; a compact top bar with scrollable navigation on phones. */
export async function AppHeader({ current, all, email }: Props) {
  const t = await getTranslations();
  return (
    <>
      <Link href="/app" className="fixed top-5 left-6 z-30 hidden items-center gap-2.5 text-lg font-semibold tracking-wide text-white lg:flex">
        <LogoMark className="size-9" variant="light" />
        <span className="sr-only">{t('common.appName')}</span>
      </Link>
      <aside className="glass glass-map fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-[1.75rem] p-2.5 lg:flex">
        <AppNav variant="rail" />
        <div className="flex flex-col items-center gap-1.5 border-t border-white/10 pt-3">
          <details className="group relative">
            <summary
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-2xl bg-white/10 text-xs font-semibold text-white hover:bg-white/15 [&::-webkit-details-marker]:hidden"
              title={current.organization.name}
            >
              <span aria-hidden>{initials(current.organization.name)}</span>
              <span className="sr-only">{current.organization.name}</span>
            </summary>
            <div className="glass absolute bottom-0 left-full z-40 ml-3 flex w-64 flex-col gap-3 rounded-2xl p-3">
              <OrgSwitcher current={current} all={all} />
              {email ? <p className="text-sidebar-muted truncate px-1 text-xs">{email}</p> : null}
              <SignOut />
            </div>
          </details>
        </div>
      </aside>
      <header className="bg-sidebar text-sidebar-foreground sticky top-0 z-30 border-b border-white/10 lg:hidden">
        <div className="flex items-center gap-3 px-4 pt-3 pb-2">
          <Link href="/app" className="flex items-center gap-2 font-semibold tracking-wide text-white">
            <LogoMark className="size-7" variant="light" />
            {t('common.appName')}
          </Link>
          <span className="text-sidebar-muted min-w-0 flex-1 truncate text-right text-sm">{current.organization.name}</span>
          <SignOut compact />
        </div>
        <div className="px-4">
          <AppNav variant="bar" />
        </div>
        {all.length > 1 ? (
          <details className="border-t border-white/10 px-4 py-2">
            <summary className="text-sidebar-muted cursor-pointer text-xs">{t('app.switchOrganization')}</summary>
            <div className="pt-2">
              <OrgSwitcher current={current} all={all} />
            </div>
          </details>
        ) : null}
      </header>
    </>
  );
}
