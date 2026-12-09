'use server';

import { after } from 'next/server';
import { notifySignup } from '@/lib/early-access/notify';
import { earlyAccessSchema } from '@/lib/early-access/schema';
import { createServerSupabase } from '@/lib/supabase/server';

export type EarlyAccessState = { ok?: boolean; error?: string; fields?: { email?: string; company?: string; country?: string } };

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === 'string' ? v : '';
};

export async function joinEarlyAccess(_prev: EarlyAccessState, formData: FormData): Promise<EarlyAccessState> {
  const fields = { email: str(formData, 'email'), company: str(formData, 'company'), country: str(formData, 'country') };
  // Hidden field that people never see: bots fill it in, so pretend success and store nothing.
  if (str(formData, 'website')) return { ok: true };
  const parsed = earlyAccessSchema.safeParse({ ...fields, locale: str(formData, 'locale'), consent: formData.get('consent') === 'on' });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'early.errors.unknown', fields };
  const { email, company, country, locale } = parsed.data;
  const supabase = await createServerSupabase();
  // The database never says whether the address was already on the list, so the answer is the same either way.
  const { error } = await supabase.rpc('join_early_access', { p_email: email, p_company: company, p_country: country, p_locale: locale });
  if (error) return { error: 'early.errors.unknown', fields };
  // The e-mail to the team goes out after the answer, so the visitor never waits for it.
  after(() => notifySignup({ email, company, country, locale }));
  return { ok: true };
}
