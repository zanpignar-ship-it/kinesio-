import { getFormatter, getTranslations } from 'next-intl/server';

type Section = { h: string; p: string | string[] };

// Both texts name the operator with the same company data as zgradimostran.si.
const UPDATED = { terms: '2026-12-09T00:00:00Z', privacy: '2026-12-09T00:00:00Z' } as const;

/** Static legal text from messages (legal.termsSections / legal.privacySections). */
export async function LegalPage({ kind }: { kind: 'terms' | 'privacy' }) {
  const t = await getTranslations('legal');
  const format = await getFormatter();
  const sections = t.raw(kind === 'terms' ? 'termsSections' : 'privacySections') as Section[];
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">{t(kind)}</h1>
      {sections.map((s) => (
        <section key={s.h} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{s.h}</h2>
          {(Array.isArray(s.p) ? s.p : [s.p]).map((p) => (
            <p key={p} className="text-muted-foreground leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="text-muted-foreground text-sm">{t('updated', { date: format.dateTime(new Date(UPDATED[kind]), { dateStyle: 'long', timeZone: 'UTC' }) })}</p>
    </main>
  );
}
