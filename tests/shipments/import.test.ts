import { describe, expect, it } from 'vitest';
import { mapShipmentRows, parseDate, parseNumber } from '@/lib/shipments/import';

const lookup = {
  customers: [{ id: 'c1', name: 'Lesna d.o.o.' }],
  products: [
    { id: 'p1', name: 'Hlodovina smreka', tradeName: null },
    { id: 'p2', name: 'Žagan les', tradeName: 'Deske' },
  ],
  plots: [
    { id: 'g1', label: 'Gozd Pri potoku' },
    { id: 'g2', label: 'Gozd Za hribom' },
  ],
};

describe('numbers and dates from spreadsheets', () => {
  it('reads decimal commas and thousands separators', () => {
    expect(parseNumber('12,5')).toBe(12.5);
    expect(parseNumber('1.234,5')).toBe(1234.5);
    expect(parseNumber('1,234.5')).toBe(1234.5);
    expect(parseNumber('1 234')).toBe(1234);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNaN();
  });
  it('reads local dates, ISO dates and Excel day numbers', () => {
    expect(parseDate('15.11.2026')).toBe('2026-11-15');
    expect(parseDate('5. 1. 2026')).toBe('2026-01-05');
    expect(parseDate('2026-11-15')).toBe('2026-11-15');
    expect(parseDate('46341')).toBe('2026-11-15');
    expect(parseDate('31.2.2026')).toBeUndefined();
    expect(parseDate('')).toBeNull();
  });
});

describe('delivery notes → shipments', () => {
  const header = ['Dobavnica', 'Datum', 'Kupec', 'Izdelek', 'm3', 'kg', 'Kosov', 'Parcela'];
  it('groups rows by delivery note and matches records by name (accents and case ignored)', () => {
    const r = mapShipmentRows(
      [
        header,
        ['D-1', '15.11.2026', 'lesna d.o.o.', 'Hlodovina smreka', '12,5', '', '', 'Gozd Pri potoku'],
        ['D-1', '', '', 'zagan les', '', '800', '', 'Gozd Pri potoku, Gozd Za hribom'],
        ['', '', '', '', '', '', '', ''],
        ['D-2', '20.11.2026', '', 'Deske', '', '', '40', ''],
      ],
      lookup,
    );
    expect(r.errors).toEqual([]);
    expect(r.shipments).toEqual([
      {
        internalRef: 'D-1',
        shipmentDate: '2026-11-15',
        customerId: 'c1',
        plotIds: ['g1', 'g2'],
        items: [
          { productId: 'p1', volumeM3: 12.5, netMassKg: null, pieces: null, plotIds: ['g1'] },
          { productId: 'p2', volumeM3: null, netMassKg: 800, pieces: null, plotIds: ['g1', 'g2'] },
        ],
      },
      {
        internalRef: 'D-2',
        shipmentDate: '2026-11-20',
        customerId: null,
        plotIds: [],
        items: [{ productId: 'p2', volumeM3: null, netMassKg: null, pieces: 40, plotIds: [] }],
      },
    ]);
  });
  it('reports bad rows with their row number and leaves the whole shipment out', () => {
    const r = mapShipmentRows(
      [
        header,
        ['D-1', '15.11.2026', '', 'Hlodovina smreka', '5', '', '', ''],
        ['D-1', '', '', 'Hrast', '5', '', '', ''],
        ['D-2', '', 'Neznan kupec', 'Hlodovina smreka', '5', '', '', ''],
        ['D-3', '', '', 'Hlodovina smreka', '', '', '', ''],
        ['D-4', '', '', 'Hlodovina smreka', '1', '', '2,5', ''],
        ['D-5', '', '', 'Hlodovina smreka', '1', '', '', 'Gozd X'],
        ['', '', '', 'Hlodovina smreka', '1', '', '', ''],
        ['D-6', 'včeraj', '', 'Hlodovina smreka', '1', '', '', ''],
        ['D-7', '', '', 'Hlodovina smreka', '1', '', '', ''],
      ],
      lookup,
    );
    expect(r.errors).toEqual([
      { row: 3, message: 'ship.import.unknownProduct', value: 'Hrast' },
      { row: 4, message: 'ship.import.unknownCustomer', value: 'Neznan kupec' },
      { row: 5, message: 'ship.import.missingQuantity' },
      { row: 6, message: 'ship.import.badQuantity' },
      { row: 7, message: 'ship.import.unknownPlot', value: 'Gozd X' },
      { row: 8, message: 'ship.import.missingRef' },
      { row: 9, message: 'ship.import.badDate', value: 'včeraj' },
    ]);
    expect(r.shipments.map((s) => s.internalRef)).toEqual(['D-7']);
  });
  it('needs the delivery-note and product columns', () => {
    expect(mapShipmentRows([['Datum', 'Izdelek']], lookup).errors[0]!.message).toBe('ship.import.noRef');
    expect(mapShipmentRows([['Otpremnica', 'Datum']], lookup).errors[0]!.message).toBe('ship.import.noProduct');
  });
});
