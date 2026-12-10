import { describe, expect, it } from 'vitest';
import { distanceM, judgeFix } from '@/lib/map/gps-walk';

describe('distanceM', () => {
  it('measures about 111 km per degree of latitude', () => {
    expect(distanceM([15, 46], [15, 47])).toBeGreaterThan(111_000);
    expect(distanceM([15, 46], [15, 47])).toBeLessThan(111_300);
  });
  it('is zero for the same point', () => {
    expect(distanceM([15.6, 46.5], [15.6, 46.5])).toBe(0);
  });
});

describe('judgeFix', () => {
  const start: [number, number] = [15.6, 46.5];
  it('adds the first accurate fix', () => {
    expect(judgeFix([], { lon: 15.6, lat: 46.5, accuracy: 6 })).toBe('add');
  });
  it('ignores inaccurate or broken fixes', () => {
    expect(judgeFix([], { lon: 15.6, lat: 46.5, accuracy: 45 })).toBe('inaccurate');
    expect(judgeFix([], { lon: Number.NaN, lat: 46.5, accuracy: 5 })).toBe('inaccurate');
  });
  it('skips fixes a few metres from the last corner', () => {
    expect(judgeFix([start], { lon: 15.60003, lat: 46.5, accuracy: 5 })).toBe('tooClose');
    expect(judgeFix([start], { lon: 15.6002, lat: 46.5, accuracy: 5 })).toBe('add');
  });
});
