import { describe, expect, it } from 'vitest';
import { earlyAccessSchema } from '@/lib/early-access/schema';

const base = { email: ' Ana@Primer.SI ', company: '', country: '', locale: 'sl', consent: true };

describe('earlyAccessSchema', () => {
  it('accepts an e-mail alone and normalises it', () => {
    const r = earlyAccessSchema.parse(base);
    expect(r.email).toBe('ana@primer.si');
    expect(r.country).toBe('');
  });

  it('requires consent', () => {
    const r = earlyAccessSchema.safeParse({ ...base, consent: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.message).toBe('early.errors.consent');
  });

  it('rejects a bad e-mail, unknown country and unknown language', () => {
    expect(earlyAccessSchema.safeParse({ ...base, email: 'ni-naslov' }).error?.issues[0]?.message).toBe('auth.errors.email');
    expect(earlyAccessSchema.safeParse({ ...base, country: 'XX' }).success).toBe(false);
    expect(earlyAccessSchema.safeParse({ ...base, locale: 'de' }).success).toBe(false);
  });

  it('limits the company name', () => {
    expect(earlyAccessSchema.safeParse({ ...base, company: 'x'.repeat(121) }).error?.issues[0]?.message).toBe('early.errors.company');
    expect(earlyAccessSchema.parse({ ...base, company: ' Žaga d.o.o. ', country: 'SI' })).toMatchObject({ company: 'Žaga d.o.o.', country: 'SI' });
  });
});
