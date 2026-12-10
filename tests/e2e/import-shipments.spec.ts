import path from 'node:path';
import { expect, test } from '@playwright/test';
import { crs, newUser, signUpWithOrganization, supabaseAs } from './helpers/auth';

test('delivery notes from the sample CSV become draft shipments, and a second import skips them', async ({ page }) => {
  test.setTimeout(120_000);
  const user = newUser();
  await signUpWithOrganization(page, user, 'Žaga Uvoz');
  const { client, organizationId } = await supabaseAs(user);
  const { data: species } = await client.from('species').select('id').eq('scientific_name', 'Picea abies').single();
  await client.from('customers').insert({ organization_id: organizationId, name: 'Lesna d.o.o.', country: 'SI' });
  await client.from('products').insert([
    { organization_id: organizationId, name: 'Hlodovina smreka', hs_code: '4403', species_id: species!.id },
    { organization_id: organizationId, name: 'Hlodovina bukev', hs_code: '4403', species_id: species!.id },
  ]);
  for (const [label, x] of [
    ['Gozd Pri potoku', 14.51],
    ['Gozd Za hribom', 14.52],
  ] as const) {
    await client.from('plots').insert({
      organization_id: organizationId,
      label,
      country: 'SI',
      validation_status: 'valid',
      validation_issues: [],
      area_ha: 1,
      area_source: 'declared',
      geom: { type: 'Point', crs, coordinates: [x, 46.05] } as unknown as string,
    });
  }

  await page.goto('/sl/app/shipments');
  const box = page.getByTestId('import-shipments');
  await box.locator('summary').click();
  const file = path.join(process.cwd(), 'public/templates/dobavnice-primer.csv');
  await box.getByLabel('Datoteka CSV ali Excel').setInputFiles(file);
  await expect(box).toContainText('Pošiljk, pripravljenih za uvoz: 2.');
  await box.getByRole('button', { name: 'Uvozi pošiljke (2)' }).click();
  await expect(box.getByRole('status')).toContainText('Ustvarjenih osnutkov pošiljk: 2. Neuspelih: 0.');

  const { data: rows } = await client
    .from('shipments')
    .select('internal_ref, shipment_date, status, country_of_production, shipment_items (volume_m3), shipment_plots (plot_id)')
    .eq('organization_id', organizationId)
    .order('internal_ref');
  expect(rows!.map((r) => [r.internal_ref, r.shipment_date, r.status, r.country_of_production, r.shipment_items.length, r.shipment_plots.length])).toEqual([
    ['D-2026-001', '2026-11-15', 'draft', 'SI', 2, 2],
    ['D-2026-002', '2026-11-20', 'draft', 'SI', 1, 1],
  ]);

  await page.reload();
  await expect(page.getByTestId('shipment-row')).toHaveCount(2);
  await box.locator('summary').click();
  await box.getByLabel('Datoteka CSV ali Excel').setInputFiles(file);
  await expect(box).toContainText('Pošiljk, pripravljenih za uvoz: 0.');
  await expect(box).toContainText('že obstaja (2): D-2026-001, D-2026-002');
});
