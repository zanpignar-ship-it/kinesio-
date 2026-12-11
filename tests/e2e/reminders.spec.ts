import { expect, test } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { newUser, signUpWithOrganization, supabaseAs } from './helpers/auth';

test('the reminder digest needs the token, finds an expiring document and can be switched off', async ({ page }) => {
  const user = newUser();
  await signUpWithOrganization(page, user, 'Žaga Opomnik');
  const { client, organizationId } = await supabaseAs(user);
  await client.from('organizations').update({ country: 'SI' }).eq('id', organizationId);
  const soon = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
  const { error } = await client
    .from('documents')
    .insert({
      organization_id: organizationId,
      title: 'Sečno dovoljenje',
      type: 'felling_permit',
      file_path: `${organizationId}/x.pdf`,
      mime: 'application/pdf',
      size_bytes: 1,
      valid_to: soon,
    });
  expect(error).toBeNull();

  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  expect((await anon.rpc('reminder_digest', { p_token: 'x'.repeat(64) })).error?.message).toContain('not allowed');
  expect((await client.rpc('reminder_digest', { p_token: 'x'.repeat(64) })).error?.message).toContain('not allowed');

  const ours = async () => {
    const { data, error: e } = await anon.rpc('reminder_digest', { p_token: process.env.REMINDER_TOKEN! });
    expect(e).toBeNull();
    return (data as { organization_id: string; emails: string[]; documents: { title: string }[] }[]).find((d) => d.organization_id === organizationId);
  };
  const d = await ours();
  expect(d?.emails).toEqual([user.email]);
  expect(d?.documents).toEqual([{ title: 'Sečno dovoljenje', valid_to: soon }]);

  await page.goto('/sl/app/settings');
  const form = page.getByTestId('reminders-form');
  await form.getByLabel('Pošiljaj tedenske opomnike lastnikom').uncheck();
  await form.getByRole('button', { name: 'Shrani' }).click();
  await expect(form.getByRole('status')).toHaveText('Shranjeno.');
  expect(await ours()).toBeUndefined();
});
