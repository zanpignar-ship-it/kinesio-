import { createTranslator } from 'next-intl';

export type ReminderDigest = {
  organization_id: string;
  name: string;
  country: string;
  emails: string[];
  documents: { title: string; valid_to: string }[];
  waiting: { internal_ref: string; id: string; since: string }[];
  rejected: { internal_ref: string; id: string; traces_status: string }[];
};

const LOCALE_OF_COUNTRY: Record<string, string> = { SI: 'sl', HR: 'hr', RS: 'sr-Latn', BA: 'bs', ME: 'sr-Latn' };
export const reminderLocale = (country: string) => LOCALE_OF_COUNTRY[country?.toUpperCase()] ?? 'en';

const day = (iso: string, locale: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale === 'sr-Latn' ? 'sr-Latn-RS' : locale, { timeZone: 'UTC' });

/** Plain-text weekly reminder for one organisation, in the language of its country. */
export function reminderEmail(d: ReminderDigest, messages: Record<string, unknown>, locale: string, baseUrl: string, today: string): { subject: string; text: string } {
  const t = createTranslator({ locale, messages: messages as never, namespace: 'reminders' as never }) as unknown as (
    key: string,
    values?: Record<string, string | number>,
  ) => string;
  const lines: string[] = [t('greeting', { organization: d.name }), ''];
  if (d.rejected.length) {
    lines.push(t('rejectedTitle'));
    for (const s of d.rejected) lines.push(`- ${s.internal_ref}: ${baseUrl}/${locale}/app/shipments/${s.id}`);
    lines.push('');
  }
  if (d.documents.length) {
    lines.push(t('documentsTitle'));
    for (const doc of d.documents) lines.push(`- ${doc.title}: ${t(doc.valid_to < today ? 'expired' : 'expires', { date: day(doc.valid_to, locale) })}`);
    lines.push(`${baseUrl}/${locale}/app/documents`, '');
  }
  if (d.waiting.length) {
    lines.push(t('waitingTitle'));
    for (const s of d.waiting) lines.push(`- ${s.internal_ref} (${t('since', { date: day(s.since, locale) })}): ${baseUrl}/${locale}/app/shipments/${s.id}`);
    lines.push('');
  }
  lines.push(t('footer', { settings: `${baseUrl}/${locale}/app/settings` }));
  const count = d.rejected.length + d.documents.length + d.waiting.length;
  return { subject: t('subject', { count }), text: lines.join('\n') };
}
