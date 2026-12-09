import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

type Messages = { early: { hero: { title: string }; submit: string; doneTitle: string; errors: { consent: string } } };
const sl = JSON.parse(readFileSync(new URL('../../messages/sl.json', import.meta.url), 'utf8')) as Messages;

test('early-access sign-up needs consent and then thanks the visitor', async ({ page }) => {
  await page.goto('/sl/early-access');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(sl.early.hero.title);
  const email = `e2e+early-${Date.now()}@lestrace.test`;
  await page.getByLabel('E-naslov').fill(email);
  await page.getByRole('button', { name: sl.early.submit }).click();
  await expect(page.getByText(sl.early.errors.consent)).toBeVisible();
  await expect(page.getByLabel('E-naslov')).toHaveValue(email);

  await page.getByLabel('Podjetje (neobvezno)').fill('E2E Žaga d.o.o.');
  await page.getByLabel('Država (neobvezno)').selectOption('SI');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: sl.early.submit }).click();
  await expect(page.getByTestId('early-done')).toContainText(sl.early.doneTitle);
});

test('signing up twice with the same address looks the same', async ({ page }) => {
  const email = `e2e+early-twice-${Date.now()}@lestrace.test`;
  for (let i = 0; i < 2; i++) {
    await page.goto('/sl/early-access');
    await page.getByLabel('E-naslov').fill(email);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: sl.early.submit }).click();
    await expect(page.getByTestId('early-done')).toBeVisible();
  }
});
