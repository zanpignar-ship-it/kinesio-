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

test('choosing a role shows what IZVOR gives that role', async ({ page }) => {
  const roles = (
    JSON.parse(readFileSync(new URL('../../messages/sl.json', import.meta.url), 'utf8')) as { early: { roles: { items: { label: string; why: string }[] } } }
  ).early.roles.items;
  await page.goto('/sl/early-access');
  const panel = page.getByRole('tabpanel');
  await expect(panel).toContainText(roles[0]!.why);
  await page.getByRole('tab', { name: roles[4]!.label }).click();
  await expect(page.getByRole('tab', { name: roles[4]!.label })).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toContainText(roles[4]!.why);
  await page.keyboard.press('ArrowRight');
  await expect(panel).toContainText(roles[5]!.why);
});
