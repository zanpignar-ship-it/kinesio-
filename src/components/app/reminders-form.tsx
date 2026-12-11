'use client';

import { useActionState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { setReminders } from '@/app/[locale]/app/settings/actions';

export function RemindersForm({ enabled }: { enabled: boolean }) {
  const t = useTranslations('settings');
  const tAll = useTranslations();
  const locale = useLocale();
  const [state, action, pending] = useActionState(setReminders, {});
  return (
    <form action={action} className="flex flex-col gap-3 text-sm" data-testid="reminders-form">
      <input type="hidden" name="locale" value={locale} />
      <label className="flex items-start gap-3">
        <input type="checkbox" name="enabled" defaultChecked={enabled} className="mt-0.5 size-5" />
        {t('remindersLabel')}
      </label>
      <Button type="submit" variant="outline" className="self-start" disabled={pending}>
        {t('save')}
      </Button>
      {state.saved ? (
        <p role="status" className="text-green-700 dark:text-green-400">
          {t('remindersSaved')}
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="text-destructive">
          {tAll(state.error)}
        </p>
      ) : null}
    </form>
  );
}
