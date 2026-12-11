import { describe, expect, it } from 'vitest';
import sl from '../../messages/sl.json';
import en from '../../messages/en.json';
import { reminderEmail, reminderLocale } from '@/lib/reminders/email';

const digest = {
  organization_id: 'o1',
  name: 'Žaga Bor',
  country: 'SI',
  emails: ['a@example.com'],
  documents: [
    { title: 'Sečno dovoljenje 12', valid_to: '2026-12-05' },
    { title: 'Certifikat FSC', valid_to: '2026-12-30' },
  ],
  waiting: [{ internal_ref: 'D-7', id: 's7', since: '2026-12-01' }],
  rejected: [{ internal_ref: 'D-3', id: 's3', traces_status: 'REJECTED' }],
};

describe('weekly reminder e-mail', () => {
  it('picks the language from the organisation country', () => {
    expect(reminderLocale('SI')).toBe('sl');
    expect(reminderLocale('RS')).toBe('sr-Latn');
    expect(reminderLocale('DE')).toBe('en');
  });
  it('lists rejected statements, documents and waiting shipments with links', () => {
    const { subject, text } = reminderEmail(digest, sl, 'sl', 'https://izvor.example', '2026-12-10');
    expect(subject).toBe('IZVOR: tedenski pregled (4)');
    expect(text).toContain('Žaga Bor');
    expect(text).toContain('- D-3: https://izvor.example/sl/app/shipments/s3');
    expect(text).toContain('- Sečno dovoljenje 12: je potekel 5. 12. 2026');
    expect(text).toContain('- Certifikat FSC: poteče 30. 12. 2026');
    expect(text).toContain('- D-7 (od 1. 12. 2026): https://izvor.example/sl/app/shipments/s7');
    expect(text).toContain('https://izvor.example/sl/app/settings');
  });
  it('leaves out empty sections', () => {
    const { text } = reminderEmail({ ...digest, documents: [], rejected: [] }, en, 'en', 'https://izvor.example', '2026-12-10');
    expect(text).not.toContain('Documents');
    expect(text).not.toContain('rejected');
    expect(text).toContain('Shipments that are ready');
  });
});
