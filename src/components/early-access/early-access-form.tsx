'use client';

import { useActionState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { ORG_COUNTRIES } from '@/lib/auth/schemas';
import type { EarlyAccessState } from '@/app/[locale]/early-access/actions';

const selectClass = 'border-input h-10 w-full rounded-md border bg-card px-3 text-base shadow-xs md:text-sm';

type Props = { action: (prev: EarlyAccessState, formData: FormData) => Promise<EarlyAccessState> };

export function EarlyAccessForm({ action }: Props) {
  const t = useTranslations('early');
  const to = useTranslations('org');
  const tAll = useTranslations();
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(action, {});

  if (state.ok) {
    return (
      <div role="status" className="flex flex-col items-start gap-3" data-testid="early-done">
        <CheckCircle2 className="text-primary size-10" aria-hidden />
        <h2 className="text-2xl font-semibold tracking-tight">{t('doneTitle')}</h2>
        <p className="text-muted-foreground">{t('doneText')}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="website">{'website'}</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">{t('email')}</Label>
        <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" required defaultValue={state.fields?.email} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="company">{t('company')}</Label>
          <Input id="company" name="company" autoComplete="organization" maxLength={120} defaultValue={state.fields?.company} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="country">{t('country')}</Label>
          <select id="country" name="country" className={selectClass} defaultValue={state.fields?.country ?? ''}>
            <option value="">{t('countryAny')}</option>
            {ORG_COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {to(`countries.${c}`)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="accent-primary mt-0.5 size-4 shrink-0" />
        <span className="text-muted-foreground">
          {t.rich('consent', {
            link: (chunks) => (
              <Link href="/privacy" className="text-foreground underline underline-offset-2">
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>
      {state.error ? (
        <p role="alert" className="text-destructive text-sm">
          {tAll(state.error)}
        </p>
      ) : null}
      <Button type="submit" size="lg" variant="highlight" disabled={pending} className="h-12 text-base">
        {t('submit')}
      </Button>
    </form>
  );
}
