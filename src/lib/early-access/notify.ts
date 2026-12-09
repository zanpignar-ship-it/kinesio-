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
 * E-mails the team about a sign-up through Resend. Does nothing without RESEND_API_KEY and never throws:
 * the sign-up is already stored, a failed notice must not turn into an error for the visitor.
 */
export async function notifySignup(s: EarlySignup): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.EARLY_NOTIFY_TO;
  const from = process.env.EARLY_NOTIFY_FROM;
  if (!key || !to || !from) return;
  const { subject, text } = signupNotice(s, new Date());
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: to.split(',').map((x) => x.trim()), reply_to: s.email, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error('early-access notice failed', res.status);
  } catch (e) {
    console.error('early-access notice failed', e);
  }
}
