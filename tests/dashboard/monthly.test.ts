import { describe, expect, it } from 'vitest';
import { shipmentsPerMonth } from '@/lib/dashboard/monthly';

describe('shipmentsPerMonth', () => {
  const now = new Date('2026-12-06T10:00:00Z');

  it('returns six zero-filled months ending with the current one, oldest first', () => {
    expect(shipmentsPerMonth([], now)).toEqual([
      { key: '2026-07', count: 0 },
      { key: '2026-08', count: 0 },
      { key: '2026-09', count: 0 },
      { key: '2026-10', count: 0 },
      { key: '2026-11', count: 0 },
      { key: '2026-12', count: 0 },
    ]);
  });

  it('counts dates per month and ignores missing dates and dates outside the window', () => {
    const r = shipmentsPerMonth(['2026-12-01', '2026-12-31', '2026-11-15', null, '2026-06-30', '2027-01-01', 'nonsense'], now);
    expect(r.map((m) => m.count)).toEqual([0, 0, 0, 0, 1, 2]);
  });

  it('crosses the year boundary', () => {
    const r = shipmentsPerMonth(['2025-12-24', '2026-01-02'], new Date('2026-01-15T00:00:00Z'));
    expect(r.map((m) => m.key)).toEqual(['2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01']);
    expect(r.map((m) => m.count)).toEqual([0, 0, 0, 0, 1, 1]);
  });
});
