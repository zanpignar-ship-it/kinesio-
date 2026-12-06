import type * as GeoJSON from 'geojson';
import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, ChevronRight, FileText, MapPinned, Plus, Sparkles, Truck } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { MapStage } from '@/components/app/map-stage';
import { MonthBars } from '@/components/app/month-bars';
import { SetupGuide } from '@/components/app/setup-guide';
import { PlotsOverviewMap } from '@/components/map/plots-overview-map';
import { ShipmentStatusBadge } from '@/components/shipments/shipment-status-badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { getCurrentMembership, requireUser } from '@/lib/auth/session';
import { shipmentsPerMonth } from '@/lib/dashboard/monthly';
import { setupSteps } from '@/lib/dashboard/setup';
import { todoItems } from '@/lib/dashboard/todo';
import { expiringDocuments } from '@/lib/documents/queries';
import { daysUntil, eudrStartDate } from '@/lib/eudr/deadline';
import { plotStatusCounts } from '@/lib/plots/queries';
import { listShipments } from '@/lib/shipments/queries';
import { createServerSupabase } from '@/lib/supabase/server';
import { loadSampleData } from './actions';

const tile = 'glass-tile flex flex-col gap-2 p-4 transition-colors';
const tileLabel = 'text-muted-foreground flex items-center justify-between gap-2 text-xs font-medium';
const big = 'text-3xl leading-none font-semibold tracking-tight tabular-nums';

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, '/app');
  const { current } = await getCurrentMembership(user.id);
  if (!current) return null;
  const t = await getTranslations('app');
  const td = await getTranslations('documents');
  const ts = await getTranslations('ship');
  const supabase = await createServerSupabase();
  const [expiring, counts, shipments, todos, setup, map] = await Promise.all([
    expiringDocuments(current.organization.id),
    plotStatusCounts(current.organization.id),
    listShipments(current.organization.id),
    todoItems(current.organization.id),
    setupSteps(current.organization.id),
    supabase.rpc('plots_map', { p_org: current.organization.id }),
  ]);
  const mapData = (map.data ?? {
    type: 'FeatureCollection',
    features: [],
  }) as unknown as GeoJSON.FeatureCollection;
  const recent = shipments.slice(0, 5);
  const format = await getFormatter();
  const now = new Date();
  const start = eudrStartDate(current.organization.size, current.organization.was_under_eutr);
  const days = daysUntil(start, now);
  const startLabel = format.dateTime(new Date(`${start}T00:00:00Z`), {
    dateStyle: 'long',
    timeZone: 'UTC',
  });
  const months = shipmentsPerMonth(
    shipments.map((s) => s.shipment_date),
    now,
  );
  const monthLabels = months.map((m) =>
    format.dateTime(new Date(`${m.key}-01T00:00:00Z`), {
      month: 'short',
      timeZone: 'UTC',
    }),
  );
  const thisMonth = months[months.length - 1]?.count ?? 0;
  const empty = counts.valid + counts.warning + counts.error === 0 && shipments.length === 0;
  const hasMap = mapData.features.length > 0;

  const header = (
    <div className={hasMap ? 'glass glass-map self-start px-5 py-4' : ''}>
      <p className="text-muted-foreground text-sm font-medium">{current.organization.name}</p>
      <h1>{t('dashboardTitle')}</h1>
      {user.email ? <p className="text-muted-foreground mt-1 text-sm">{t('welcome', { email: user.email })}</p> : null}
    </div>
  );

  return (
    <MapStage
      header={header}
      map={hasMap ? <PlotsOverviewMap stage plots={mapData} className="h-full rounded-none border-0" /> : null}
      side={
        <>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Button asChild variant="outline" className="glass-map backdrop-blur-md">
              <Link href="/app/plots/new">
                <MapPinned aria-hidden />
                {t('quick.plot')}
              </Link>
            </Button>
            <Button asChild variant="highlight">
              <Link href="/app/shipments/new">
                <Plus aria-hidden />
                {t('quick.shipment')}
              </Link>
            </Button>
          </div>

          <section className="glass glass-map flex flex-col gap-3 p-5" aria-labelledby="overview">
            <h2 id="overview" className="font-semibold tracking-tight">
              {t('overview')}
            </h2>
            <div className="grid grid-cols-2 gap-3" data-testid="plot-counts">
              <Link href="/app/plots?status=valid" className={`${tile} hover:bg-white/10`}>
                <span className={tileLabel}>
                  {t('tiles.valid')}
                  <CheckCircle2 className="size-4 text-emerald-300" aria-hidden />
                </span>
                <span className={big}>{counts.valid}</span>
              </Link>
              <Link href={`/app/plots?status=${counts.error > 0 ? 'error' : 'warning'}`} className={`${tile} hover:bg-white/10`}>
                <span className={tileLabel}>
                  {t('tiles.review')}
                  <AlertTriangle className="size-4 text-amber-300" aria-hidden />
                </span>
                <span className="flex items-baseline gap-2">
                  <span className={big}>{counts.warning}</span>
                  <span className="text-muted-foreground text-xs">{t('tiles.warnings')}</span>
                </span>
                {counts.error > 0 ? (
                  <span className="self-start rounded-full bg-red-400/20 px-2 py-0.5 text-xs font-semibold text-red-200">
                    {t('tiles.errors', { count: counts.error })}
                  </span>
                ) : null}
              </Link>
              <div className={tile} title={t('deadlineTitle', { date: startLabel })}>
                <span className={tileLabel}>
                  {t('tiles.deadline')}
                  <CalendarClock className="size-4" aria-hidden />
                </span>
                {days > 0 ? (
                  <span className="flex items-baseline gap-2">
                    <span className={`${big} text-highlight`}>{days}</span>
                    <span className="text-muted-foreground text-xs">{t('tiles.days')}</span>
                  </span>
                ) : (
                  <span className="text-sm font-semibold">{t('deadlinePassed')}</span>
                )}
                <span className="text-muted-foreground text-xs">{startLabel}</span>
              </div>
              <Link href="/app/shipments" className={`${tile} hover:bg-white/10`}>
                <span className={tileLabel}>
                  {t('tiles.month')}
                  <Truck className="size-4" aria-hidden />
                </span>
                <span className={big}>{thisMonth}</span>
              </Link>
            </div>
          </section>

          <section data-testid="todo" className="glass glass-map flex flex-col gap-1 p-5">
            <h2 className="font-semibold tracking-tight">{t('todoTitle')}</h2>
            {todos.length === 0 ? (
              <p className="text-muted-foreground flex items-center gap-2 text-sm">
                <CheckCircle2 className="size-4 text-emerald-300" aria-hidden />
                {t('todoNone')}
              </p>
            ) : (
              <ul className="-mx-2 flex flex-col text-sm">
                {todos.map((i) => (
                  <li key={i.key}>
                    <Link href={i.href} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/10">
                      <span>{t(`todo.${i.key}`)}</span>
                      <span className="flex items-center gap-2">
                        <span className="min-w-7 rounded-full bg-amber-400/20 px-2 py-0.5 text-center text-xs font-semibold text-amber-200 tabular-nums">{i.count}</span>
                        <ChevronRight className="text-muted-foreground size-4" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="glass glass-map flex flex-col gap-1 p-5">
            <h2 className="flex items-center gap-2 font-semibold tracking-tight">
              <FileText className="text-muted-foreground size-4" aria-hidden />
              {td('expiringCard')}
            </h2>
            {expiring.length === 0 ? (
              <p className="text-muted-foreground text-sm">{td('expiringNone')}</p>
            ) : (
              <ul className="-mx-2 flex flex-col text-sm">
                {expiring.map((d) => (
                  <li key={d.id}>
                    <Link href={`/app/documents/${d.id}`} className="flex justify-between gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/10">
                      <span className="truncate">{d.title}</span>
                      <span className="shrink-0 text-amber-200 tabular-nums">
                        {d.valid_to ? format.dateTime(new Date(`${d.valid_to}T00:00:00Z`), { dateStyle: 'medium', timeZone: 'UTC' }) : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="glass glass-map flex flex-col gap-1 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold tracking-tight">{t('recentShipments')}</h2>
              <Link href="/app/shipments" className="text-primary flex items-center gap-1 text-sm font-medium hover:underline">
                {t('viewAll')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="text-muted-foreground text-sm">{ts('empty')}</p>
            ) : (
              <ul className="-mx-2 flex flex-col text-sm" data-testid="recent-shipments">
                {recent.map((r) => (
                  <li key={r.id}>
                    <Link href={`/app/shipments/${r.id}`} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/10">
                      <span className="min-w-0 truncate font-medium">
                        {r.internal_ref}
                        {r.customer?.name ? <span className="text-muted-foreground font-normal"> · {r.customer.name}</span> : null}
                      </span>
                      <ShipmentStatusBadge status={r.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {empty ? (
          <section data-testid="sample" className="glass flex flex-col gap-4 p-6">
            <div className="flex gap-4">
              <span className="bg-highlight text-highlight-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Sparkles className="size-5" aria-hidden />
              </span>
              <div>
                <h2 className="font-semibold tracking-tight">{t('sampleTitle')}</h2>
                <p className="text-muted-foreground mt-1 text-sm">{t('sampleText')}</p>
              </div>
            </div>
            <form action={loadSampleData}>
              <input type="hidden" name="locale" value={locale} />
              <Button type="submit">{t('sampleButton')}</Button>
            </form>
          </section>
        ) : null}
        {setup.some((s) => !s.done) ? <SetupGuide steps={setup} /> : null}
      </div>
      <section className="glass glass-map flex flex-col gap-4 p-5 lg:max-w-md" aria-labelledby="month-chart">
        <div>
          <h2 id="month-chart" className="font-semibold tracking-tight">
            {t('monthChart.title')}
          </h2>
          <p className="text-muted-foreground text-xs">{t('monthChart.hint')}</p>
        </div>
        <MonthBars months={months} labels={monthLabels} />
      </section>
    </MapStage>
  );
}
