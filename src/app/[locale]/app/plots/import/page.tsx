import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ImportWizard } from '@/components/plots/import-wizard';
import { PageHeader } from '@/components/ui/page';
import { getCurrentMembership, requireUser } from '@/lib/auth/session';
import { supplierOptions } from '@/lib/plots/queries';

export default async function ImportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, '/app/plots/import');
  const { current } = await getCurrentMembership(user.id);
  if (!current) return null;
  const t = await getTranslations('imp');
  const tp = await getTranslations('plots');
  const suppliers = await supplierOptions(current.organization.id);
  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <PageHeader back={{ href: '/app/plots', label: tp('title') }} title={t('title')} description={t('intro')} />
      <ImportWizard organizationId={current.organization.id} defaultCountry={current.organization.country} suppliers={suppliers} />
    </div>
  );
}
