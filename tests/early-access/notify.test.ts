import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { signupNotice } = await import('@/lib/early-access/notify');

describe('signupNotice', () => {
  it('lists the sign-up in plain text with Ljubljana time', () => {
    const n = signupNotice({ email: 'ana@zaga.si', company: 'Žaga d.o.o.', country: 'SI', locale: 'sl' }, new Date('2026-12-09T15:25:00Z'));
    expect(n.subject).toBe('IZVOR: nova prijava na zgodnji dostop – Žaga d.o.o.');
    expect(n.text).toContain('E-naslov: ana@zaga.si');
    expect(n.text).toContain('Država: SI');
    expect(n.text).toContain('16:25');
  });

  it('falls back to the e-mail and dashes when optional fields are empty', () => {
    const n = signupNotice({ email: 'b@x.hr', company: '', country: '', locale: 'hr' }, new Date());
    expect(n.subject).toContain('b@x.hr');
    expect(n.text).toContain('Podjetje: –');
  });
});
