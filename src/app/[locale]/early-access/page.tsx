import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowDown, ArrowRight, CheckCircle2, Gift, Plus } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Logo } from '@/components/brand/logo';
import { EarlyAccessForm } from '@/components/early-access/early-access-form';
import { ForestCanopy, TracedPlot } from '@/components/early-access/forest-hero-art';
import { RolePicker } from '@/components/early-access/role-picker';
import { Button } from '@/components/ui/button';
import { joinEarlyAccess } from './actions';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'early' });
  const title = `IZVOR – ${t('hero.title')}`;
  const description = t('hero.subtitle');
  return {
    title,
    description,
    alternates: { canonical: `/${locale}/early-access` },
    openGraph: {
      title,
      description,
      url: `/${locale}/early-access`,
      siteName: 'IZVOR',
      type: 'website',
      locale,
      images: [{ url: '/og/izvor.png', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og/izvor.png'] },
  };
}

type Step = { h: string; p: string; alt: string };
type Role = { label: string; short: string; why: string; gains: string[] };
type Dated = { d: string; p: string };
type Qa = { q: string; a: string };

const STEP_IMAGES = ['/early/parcela.webp', '/early/pregled.webp', '/early/izjava.webp'];

export default async function EarlyAccessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('early');
  const common = await getTranslations('common');
  const home = await getTranslations('home');
  const steps = t.raw('how.steps') as Step[];
  const rows = t.raw('change.rows') as [string, string][];
  const roles = t.raw('roles.items') as Role[];
  const when = t.raw('when.items') as Dated[];
  const faq = t.raw('faq.items') as Qa[];
  const what = t.raw('what.p') as string[];

  return (
    <main className="flex flex-col">
      {/* Hero: one quiet screen, the forest seen from above and a plot that traces itself. */}
      <section className="relative isolate h-[100svh] min-h-[600px] overflow-hidden">
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <ForestCanopy className="izv-canopy size-full" />
        </div>
        <div aria-hidden className="from-background via-background/70 absolute inset-0 -z-10 bg-gradient-to-t to-transparent lg:via-background/30" />
        <div aria-hidden className="from-background/80 absolute inset-0 -z-10 hidden bg-gradient-to-r to-transparent to-60% lg:block" />

        <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6">
          <Logo className="text-primary h-6 w-auto" title={common('appName')} />
          <a
            href="#prijava"
            className="text-foreground/90 hover:text-foreground hidden rounded-md px-2 py-1 text-sm font-medium underline-offset-4 hover:underline sm:block"
          >
            {home('ctaEarly')}
          </a>
        </div>

        <div className="absolute top-[10%] left-1/2 w-[76vw] max-w-[440px] -translate-x-1/2 lg:top-[44%] lg:right-[5%] lg:left-auto lg:w-[36vw] lg:max-w-[560px] lg:translate-x-0 lg:-translate-y-1/2">
          <TracedPlot className="w-full drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]" />
          <p className="izv-plot-chip glass mt-5 ml-auto flex w-fit items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium">
            <CheckCircle2 className="text-primary size-4" aria-hidden />
            {t('hero.plotOk')}
            <span className="text-muted-foreground">{t('hero.plotArea')}</span>
          </p>
        </div>

        <div className="izv-hero-text absolute inset-x-0 bottom-0">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-12 sm:px-6 sm:pb-16">
            <h1 className="max-w-[12ch] text-[clamp(2.9rem,8vw,6rem)] leading-[0.94] font-bold tracking-[-0.035em] text-balance">{t('hero.title')}</h1>
            <p className="text-foreground/80 max-w-[34rem] text-lg leading-relaxed sm:text-xl">{t('hero.subtitle')}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg" variant="highlight" className="h-12 px-7 text-base">
                <a href="#prijava">{home('ctaEarly')}</a>
              </Button>
              <a href="#kako" className="text-foreground/85 hover:text-foreground inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">
                {t('hero.more')}
                <ArrowDown className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-28 px-4 py-24 sm:gap-36 sm:px-6 sm:py-32">
        <section aria-labelledby="kdo" className="flex flex-col gap-8">
          <div className="flex max-w-[52ch] flex-col gap-3">
            <h2 id="kdo" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {t('roles.h')}
            </h2>
            <p className="text-muted-foreground text-lg">{t('roles.intro')}</p>
          </div>
          <RolePicker roles={roles} whyLabel={t('roles.why')} gainsLabel={t('roles.gains')} />
          <p className="text-muted-foreground text-sm">{t('roles.langs')}</p>
        </section>

        <section aria-labelledby="kaj" className="grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 id="kaj" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('what.h')}
          </h2>
          <div className="flex max-w-[62ch] flex-col gap-5 text-lg leading-relaxed">
            {what.map((p, i) => (
              <p key={p} className={i === 0 ? 'text-foreground' : 'text-muted-foreground'}>
                {p}
              </p>
            ))}
          </div>
        </section>

        <section id="kako" aria-labelledby="kako-h" className="flex scroll-mt-8 flex-col gap-14">
          <h2 id="kako-h" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('how.h')}
          </h2>
          <ol className="flex flex-col gap-20 sm:gap-24">
            {steps.map((s, i) => (
              <li key={s.h} className="grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14">
                <div className={`flex max-w-[52ch] flex-col gap-4 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <span className="text-primary text-6xl leading-none font-light tabular-nums" aria-hidden>
                    {i + 1}
                  </span>
                  <h3 className="text-2xl font-semibold tracking-tight">{s.h}</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">{s.p}</p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)]">
                  <Image
                    src={STEP_IMAGES[i] ?? STEP_IMAGES[0]!}
                    alt={s.alt}
                    width={1440}
                    height={900}
                    sizes="(min-width: 1024px) 640px, 100vw"
                    className="h-auto w-full"
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="spremembe" className="flex flex-col gap-10">
          <div className="flex max-w-[52ch] flex-col gap-3">
            <h2 id="spremembe" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {t('change.h')}
            </h2>
            <p className="text-muted-foreground text-lg">{t('change.intro')}</p>
          </div>
          <div>
            <div className="text-muted-foreground hidden grid-cols-[1fr_2rem_1fr] gap-6 pb-3 text-sm sm:grid">
              <span>{t('change.before')}</span>
              <span />
              <span className="text-primary">{t('change.after')}</span>
            </div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {rows.map(([before, after]) => (
                <li key={before} className="grid gap-1.5 py-5 sm:grid-cols-[1fr_2rem_1fr] sm:items-center sm:gap-6">
                  <span className="text-muted-foreground">{before}</span>
                  <ArrowRight className="text-primary hidden size-5 sm:block" aria-hidden />
                  <span className="text-lg font-medium">{after}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="kdaj" className="flex flex-col gap-10">
          <h2 id="kdaj" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('when.h')}
          </h2>
          <ol className="relative grid gap-8 border-l border-white/15 pl-6 md:grid-cols-3 md:border-t md:border-l-0 md:pt-8 md:pl-0">
            {when.map((w, i) => (
              <li key={w.d} className="relative flex flex-col gap-2">
                <span
                  aria-hidden
                  className={`absolute -left-[31px] top-1.5 size-3 rounded-full md:top-[-38px] md:left-0 ${i === 0 ? 'bg-highlight ring-highlight/30 ring-4' : 'bg-primary'}`}
                />
                <span className={`text-2xl font-semibold tabular-nums ${i === 0 ? 'text-highlight' : ''}`}>{w.d}</span>
                <p className="text-muted-foreground max-w-[34ch] leading-relaxed">{w.p}</p>
              </li>
            ))}
          </ol>
          <p className="text-muted-foreground max-w-[70ch] text-sm">{t('when.note')}</p>
        </section>

        <section aria-labelledby="vprasanja" className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 id="vprasanja" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {t('faq.h')}
          </h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {faq.map((f) => (
              <details key={f.q} className="group py-1">
                <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 text-lg font-medium focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus className="text-primary size-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="text-muted-foreground max-w-[62ch] pb-5 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="prijava" aria-labelledby="early-form" className="glass grid scroll-mt-8 gap-10 rounded-3xl p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 id="early-form" className="text-3xl font-semibold tracking-tight">
                {t('formTitle')}
              </h2>
              <p className="text-muted-foreground">{t('formHint')}</p>
            </div>
            <div className="border-highlight/40 bg-highlight/10 flex gap-4 rounded-2xl border p-5">
              <span className="bg-highlight text-highlight-foreground flex size-11 shrink-0 items-center justify-center rounded-xl">
                <Gift className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">{t('benefitTitle')}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t('benefitText')}</p>
              </div>
            </div>
          </div>
          <EarlyAccessForm action={joinEarlyAccess} />
        </section>
      </div>
    </main>
  );
}
