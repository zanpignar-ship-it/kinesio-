import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/db/database.types';
import { reminderEmail, reminderLocale, type ReminderDigest } from './email';

const BASE_URL = 'https://izvor.zgradimostran.si';

/**
 * Weekly reminders: asks the database (token-protected functions) which organisations have something to report,
 * and has zgradimostran.si e-mail their owners. An organisation is marked as reminded only after its e-mail went out.
 */
export async function runReminders(): Promise<{ organizations: number; sent: number; failed: number }> {
  const token = process.env.REMINDER_TOKEN;
  const url = process.env.EARLY_NOTIFY_URL;
  const secret = process.env.EARLY_NOTIFY_SECRET;
  if (!token || !url || !secret) throw new Error('Reminders are not configured');
  // Switched on only once the zgradimostran.si relay delivers reminders to the owners (REMINDER_EMAILS=on).
  if (process.env.REMINDER_EMAILS !== 'on') return { organizations: 0, sent: 0, failed: 0 };
  const supabase = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc('reminder_digest', { p_token: token });
  if (error) throw new Error(`reminder_digest: ${error.message}`);
  const digests = (data ?? []) as unknown as ReminderDigest[];
  const today = new Date().toISOString().slice(0, 10);
  let sent = 0;
  let failed = 0;
  for (const d of digests) {
    const locale = reminderLocale(d.country);
    const messages = (await import(`../../../messages/${locale}.json`)).default as Record<string, unknown>;
    const { subject, text } = reminderEmail(d, messages, locale, BASE_URL, today);
    let ok = true;
    for (let i = 0; i < d.emails.length; i += 5) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ aplikacija: 'izvor', vrsta: 'opomnik', prejemniki: d.emails.slice(i, i + 5), zadeva: subject, besedilo: text }),
          signal: AbortSignal.timeout(15_000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        // An older relay ignores the recipients and mails the team inbox instead – only count a confirmed delivery.
        const body = (await res.json().catch(() => ({}))) as { prejemniki?: number };
        if (!body.prejemniki) throw new Error('relay did not confirm the recipients');
      } catch (e) {
        console.error('reminder not sent', d.organization_id, e);
        ok = false;
      }
    }
    if (!ok) {
      failed++;
      continue;
    }
    const mark = await supabase.rpc('reminder_sent', { p_token: token, p_organization: d.organization_id });
    if (mark.error) console.error('reminder not marked', d.organization_id, mark.error.message);
    sent++;
  }
  return { organizations: digests.length, sent, failed };
}
