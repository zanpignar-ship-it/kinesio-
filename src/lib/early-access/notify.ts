import 'server-only';

export type EarlySignup = { email: string; company: string; country: string; locale: string };

/** Plain-text notice about a new early-access sign-up. */
export function signupNotice(s: EarlySignup, at: Date): { subject: string; text: string } {
  const when = at.toLocaleString('sl-SI', { timeZone: 'Europe/Ljubljana', dateStyle: 'medium', timeStyle: 'short' });
  return {
    subject: `IZVOR: nova prijava na zgodnji dostop – ${s.company || s.email}`,
    text: [
      'Nova prijava na zgodnji dostop (izvor.zgradimostran.si):',
      '',
      `E-naslov: ${s.email}`,
      `Podjetje: ${s.company || '–'}`,
      `Država: ${s.country || '–'}`,
      `Jezik: ${s.locale}`,
      `Čas: ${when}`,
      '',
      'Če je bil naslov že na seznamu, ga baza ne podvoji.',
    ].join('\n'),
  };
}

/**
 * Asks zgradimostran.si to e-mail the team about a sign-up (its /api/obvestilo sends through its own Resend key
 * to its own inbox). Does nothing without EARLY_NOTIFY_URL/EARLY_NOTIFY_SECRET and never throws: the sign-up is
 * already stored, a failed notice must not turn into an error for the visitor.
 */
export async function notifySignup(s: EarlySignup): Promise<void> {
  const url = process.env.EARLY_NOTIFY_URL;
  const secret = process.env.EARLY_NOTIFY_SECRET;
  if (!url || !secret) return;
  const { subject, text } = signupNotice(s, new Date());
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ aplikacija: 'izvor', zadeva: subject, besedilo: text, odgovor: s.email }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error('early-access notice failed', res.status);
  } catch (e) {
    console.error('early-access notice failed', e);
  }
}
