'use client';

import { useActionState } from 'react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { amendInTraces, cancelAmend, checkTracesStatus, startAmend, submitToTraces, withdrawFromTraces } from '@/app/[locale]/app/shipments/traces-actions';

type Props = {
  shipmentId: string;
  isOwner: boolean;
  configured: { environment: 'acceptance' | 'production' } | null;
  status: string;
  ready: boolean;
  traces: { uuid: string | null; status: string | null; message: string | null; environment: string | null; submittedAt: string | null; checkedAt: string | null };
};

/** Direct submission of the due diligence statement to TRACES and the follow-up for the reference number. */
export function TracesPanel({ shipmentId, isOwner, configured, status, ready, traces }: Props) {
  const t = useTranslations('traces');
  const tAll = useTranslations();
  const locale = useLocale();
  const format = useFormatter();
  const [submitState, submit, submitting] = useActionState(submitToTraces, {});
  const [checkState, check, checking] = useActionState(checkTracesStatus, {});
  const [withdrawState, withdraw, withdrawing] = useActionState(withdrawFromTraces, {});
  const [startState, start, starting] = useActionState(startAmend, {});
  const [amendState, amend, amending] = useActionState(amendInTraces, {});
  const [cancelState, cancel, cancelling] = useActionState(cancelAmend, {});
  const pending = traces.status === 'SUBMITTED';
  const sending = traces.status === 'SENDING' || traces.status === 'AMEND_SENDING';
  const inAmend = traces.status === 'AMENDING';
  const canWithdraw = traces.status === 'SUBMITTED' || traces.status === 'AVAILABLE';
  const canAmend = traces.status === 'AVAILABLE' && traces.environment === configured?.environment;
  const error = submitState.error ?? checkState.error ?? withdrawState.error ?? startState.error ?? amendState.error ?? cancelState.error;
  const detail = submitState.detail ?? withdrawState.detail ?? amendState.detail;
  const problems = submitState.problems ?? amendState.problems;
  return (
    <section className="flex flex-col gap-3 rounded-xl border p-4" data-testid="traces-panel">
      <h2 className="font-semibold">{t('panelTitle')}</h2>
      {traces.uuid ? (
        <div className="flex flex-col gap-1 text-sm">
          <p>
            {t('stateLabel')}:{' '}
            <strong data-testid="traces-status">{t.has(`states.${traces.status}`) ? t(`states.${traces.status}` as 'states.SUBMITTED') : traces.status}</strong>
            {traces.environment === 'acceptance' ? <span className="text-muted-foreground"> · {t('environments.acceptance')}</span> : null}
          </p>
          <p className="text-muted-foreground text-xs">
            UUID {traces.uuid}
            {traces.submittedAt ? ` · ${t('submittedAt', { date: format.dateTime(new Date(traces.submittedAt), { dateStyle: 'short', timeStyle: 'short' }) })}` : ''}
            {traces.checkedAt ? ` · ${t('checkedAt', { date: format.dateTime(new Date(traces.checkedAt), { dateStyle: 'short', timeStyle: 'short' }) })}` : ''}
          </p>
          {traces.message ? <p className="text-muted-foreground">{traces.message}</p> : null}
          {pending ? <p className="text-muted-foreground text-xs">{t('waitHint')}</p> : null}
        </div>
      ) : traces.message ? (
        <p className="text-destructive text-sm">{traces.message}</p>
      ) : null}

      {!configured ? (
        <p className="text-muted-foreground text-sm">
          {isOwner ? (
            <>
              {t('notConfigured')}{' '}
              <Link href="/app/settings" className="underline underline-offset-4">
                {t('toSettings')}
              </Link>
            </>
          ) : (
            t('ownerOnly')
          )}
        </p>
      ) : !isOwner ? (
        <p className="text-muted-foreground text-sm">{t('ownerOnly')}</p>
      ) : sending ? (
        <p className="text-sm">{t('sendingHint')}</p>
      ) : pending ? (
        <form action={check}>
          <input type="hidden" name="id" value={shipmentId} />
          <input type="hidden" name="locale" value={locale} />
          <Button type="submit" variant="outline" disabled={checking}>
            {t('check')}
          </Button>
        </form>
      ) : inAmend ? (
        <div className="flex flex-col gap-3" data-testid="traces-amend">
          {status === 'ready' && ready ? (
            <form action={amend} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={shipmentId} />
              <input type="hidden" name="locale" value={locale} />
              <p className="text-sm">{t('amendReadyHint')}</p>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" name="confidential" className="mt-0.5 size-5" />
                {t('confidential')}
              </label>
              <Button type="submit" variant="highlight" className="self-start" disabled={amending}>
                {t('amendSend')}
              </Button>
            </form>
          ) : (
            <p className="text-sm">{t('amendEditHint')}</p>
          )}
          <form
            action={cancel}
            onSubmit={(e) => {
              if (!window.confirm(t('amendCancelConfirm'))) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={shipmentId} />
            <input type="hidden" name="locale" value={locale} />
            <Button type="submit" variant="ghost" size="sm" disabled={cancelling}>
              {t('amendCancel')}
            </Button>
          </form>
        </div>
      ) : status === 'ready' && ready && !canWithdraw ? (
        <form action={submit} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={shipmentId} />
          <input type="hidden" name="locale" value={locale} />
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="confidential" className="mt-0.5 size-5" />
            {t('confidential')}
          </label>
          <Button type="submit" variant="highlight" className="self-start" disabled={submitting}>
            {configured.environment === 'acceptance' ? t('submitTest') : t('submit')}
          </Button>
        </form>
      ) : status !== 'submitted' ? (
        <p className="text-muted-foreground text-sm">{t('markReadyFirst')}</p>
      ) : null}

      {isOwner && configured && canAmend ? (
        <form action={start} className="flex flex-col gap-1">
          <input type="hidden" name="id" value={shipmentId} />
          <input type="hidden" name="locale" value={locale} />
          <Button type="submit" variant="outline" size="sm" className="self-start" disabled={starting}>
            {t('amendStart')}
          </Button>
          <span className="text-muted-foreground text-xs">{t('amendHint')}</span>
        </form>
      ) : null}
      {isOwner && configured && canWithdraw ? (
        <form
          action={withdraw}
          onSubmit={(e) => {
            if (!window.confirm(t('withdrawConfirm'))) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={shipmentId} />
          <input type="hidden" name="locale" value={locale} />
          <Button type="submit" variant="ghost" size="sm" className="text-destructive" disabled={withdrawing}>
            {t('withdraw')}
          </Button>
        </form>
      ) : null}
      {submitState.result === 'submitted' ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          {t('submitted')}
        </p>
      ) : null}
      {amendState.result === 'amended' ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          {t('amended')}
        </p>
      ) : null}
      {checkState.result === 'pending' ? (
        <p role="status" className="text-muted-foreground text-sm">
          {t('stillPending')}
        </p>
      ) : null}
      {error ? (
        <div role="alert" className="text-destructive text-sm">
          {tAll(error)}
          {detail ? <span className="block text-xs">{detail}</span> : null}
          {problems?.length ? (
            <ul className="list-disc pl-5 text-xs">
              {problems.map((p) => (
                <li key={p}>{t(`problems.${p}` as 'problems.noPlots')}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
