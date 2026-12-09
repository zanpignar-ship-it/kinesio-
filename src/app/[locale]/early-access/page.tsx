import type { Metadata } from 'next';
import { Gift, Map as MapIcon, Send, ShieldCheck } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LogoMark } from '@/components/brand/logo';
import { EarlyAccessForm } from '@/components/early-access/early-access-form';
import { Link } from '@/i18n/navigation';
import { joinEarlyAccess } from './actions';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'early' });
  return { title: t('metaTitle'), description: t('subtitle') };
}

const POINT_ICONS = [MapIcon, ShieldCheck, Send];

export default async function EarlyAccessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('early');
  const common = await getTranslations('common');
  const points = t.raw('points') as string[];
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(50% 60% at 85% 0%, oklch(0.45 0.1 152 / 0.45), transparent 70%), radial-gradient(40% 50% at 0% 40%, oklch(0.5 0.1 110 / 0.18), transparent 70%)',
        }}
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-6 sm:px-6 sm:py-10">
        <Link href="/" className="text-primary flex items-center gap-2 self-start text-lg font-semibold tracking-wide">
          <LogoMark className="size-8" />
          {common('appName')}
        </Link>
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <span className="bg-card text-secondary-foreground inline-flex items-center gap-2 self-start rounded-full border px-3 py-1 text-xs font-medium shadow-xs">
              <span className="bg-highlight size-1.5 rounded-full" />
              {t('badge')}
            </span>
            <h1 className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl">{t('title')}</h1>
            <p className="text-muted-foreground max-w-xl text-lg leading-relaxed">{t('subtitle')}</p>
            <div className="border-highlight/40 bg-highlight/10 flex gap-4 rounded-2xl border p-5">
              <span className="bg-highlight text-highlight-foreground flex size-11 shrink-0 items-center justify-center rounded-xl">
                <Gift className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-semibold">{t('benefitTitle')}</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">{t('benefitText')}</p>
              </div>
            </div>
            <ul className="flex flex-col gap-3">
              {points.map((p, i) => {
                const Icon = POINT_ICONS[i % POINT_ICONS.length] ?? MapIcon;
                return (
                  <li key={p} className="flex items-center gap-3">
                    <span className="bg-accent text-accent-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span>{p}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <section className="glass relative rounded-3xl p-6 sm:p-8" aria-labelledby="early-form">
            <h2 id="early-form" className="mb-1 text-2xl font-semibold tracking-tight">
              {t('formTitle')}
            </h2>
            <p className="text-muted-foreground mb-6 text-sm">{t('formHint')}</p>
            <EarlyAccessForm action={joinEarlyAccess} />
          </section>
        </div>
      </div>
    </main>
  );
}
