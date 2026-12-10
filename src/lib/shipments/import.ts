/**
 * Shipments from an existing spreadsheet (delivery notes): one row per product line, rows with the same
 * delivery-note number become one shipment. Customers, products and plots are matched by name against
 * the organisation's own records; nothing new is created from free text.
 */

export type ImportLookup = {
  customers: { id: string; name: string }[];
  products: { id: string; name: string; tradeName?: string | null }[];
  plots: { id: string; label: string }[];
};

export type ImportedItem = { productId: string; netMassKg: number | null; volumeM3: number | null; pieces: number | null; plotIds: string[] };
export type ImportedShipment = { internalRef: string; shipmentDate: string | null; customerId: string | null; items: ImportedItem[]; plotIds: string[] };
export type ShipmentImportError = { row: number; message: string; value?: string };
export type ShipmentImportResult = { shipments: ImportedShipment[]; errors: ShipmentImportError[] };

export const MAX_IMPORT_ROWS = 5000;
const MAX_ITEMS = 50;

export const normalizeKey = (h: string): string =>
  h
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

/** Column names in Slovenian, Croatian, Serbian, Bosnian and English sheets → our fields. */
const HEADERS: Record<string, string[]> = {
  ref: [
    'dobavnica',
    'st_dobavnice',
    'stevilka_dobavnice',
    'otpremnica',
    'broj_otpremnice',
    'otpremnica_br',
    'oznaka',
    'interna_oznaka',
    'posiljka',
    'posiljka_br',
    'internal_ref',
    'reference',
    'delivery_note',
    'shipment',
  ],
  date: ['datum', 'datum_dobave', 'datum_odpreme', 'datum_isporuke', 'datum_otpreme', 'date', 'shipment_date', 'delivery_date'],
  customer: ['kupec', 'kupac', 'stranka', 'customer', 'buyer', 'narocnik'],
  product: ['izdelek', 'proizvod', 'artikel', 'artikal', 'sortiment', 'product', 'blago'],
  volume: ['m3', 'kolicina_m3', 'volumen', 'prostornina', 'zapremina', 'kubikov', 'volume', 'volume_m3'],
  mass: ['kg', 'neto_kg', 'neto_masa', 'neto_masa_kg', 'masa', 'masa_kg', 'tezina', 'neto_tezina', 'net_mass', 'net_mass_kg', 'weight'],
  pieces: ['kos', 'kosov', 'komadi', 'komada', 'kom', 'pieces', 'pcs'],
  plots: ['parcela', 'parcele', 'gozd', 'odsek', 'plot', 'plots', 'katastrska_parcela', 'cestica', 'cestice'],
};

/** "1.234,5", "1 234,5", "1,234.5", "12,5" → number; empty → null; anything else → NaN. */
export function parseNumber(raw: string): number | null {
  let v = raw.replace(/[\s ']/g, '');
  if (!v) return null;
  const comma = v.lastIndexOf(',');
  const dot = v.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) v = comma > dot ? v.replace(/\./g, '').replace(',', '.') : v.replace(/,/g, '');
  else if (comma >= 0) v = v.replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : NaN;
}

const iso = (y: number, m: number, d: number): string | null => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date.toISOString().slice(0, 10) : null;
};

/** 31.12.2026, 31. 12. 2026, 2026-12-31, 31/12/2026 or an Excel day number (45000) → 2026-12-31; empty → null; else undefined. */
export function parseDate(raw: string): string | null | undefined {
  const v = raw.trim();
  if (!v) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v);
  if (m) return iso(+m[1]!, +m[2]!, +m[3]!) ?? undefined;
  m = /^(\d{1,2})\s*[./]\s*(\d{1,2})\s*[./]\s*(\d{4})\.?$/.exec(v);
  if (m) return iso(+m[3]!, +m[2]!, +m[1]!) ?? undefined;
  if (/^\d{5}(\.\d+)?$/.test(v)) {
    const serial = Math.floor(Number(v));
    // Excel day 25569 = 1970-01-01; accept 2000–2099.
    if (serial >= 36526 && serial < 73051) return new Date((serial - 25569) * 86_400_000).toISOString().slice(0, 10);
  }
  return undefined;
}

function finder<T>(list: T[], names: (x: T) => (string | null | undefined)[]) {
  const map = new Map<string, T>();
  for (const x of list) for (const n of names(x)) if (n && !map.has(normalizeKey(n))) map.set(normalizeKey(n), x);
  return (name: string) => map.get(normalizeKey(name));
}

/** First row = header. Errors carry the spreadsheet row number; a shipment with any bad row is left out entirely. */
export function mapShipmentRows(rows: string[][], lookup: ImportLookup): ShipmentImportResult {
  const [header, ...body] = rows;
  if (!header) return { shipments: [], errors: [{ row: 1, message: 'ship.import.noHeader' }] };
  if (body.length > MAX_IMPORT_ROWS) return { shipments: [], errors: [{ row: 1, message: 'ship.import.tooMany' }] };
  const index: Record<string, number> = {};
  header.forEach((h, i) => {
    const key = normalizeKey(h);
    for (const [field, names] of Object.entries(HEADERS)) if (index[field] === undefined && names.map(normalizeKey).includes(key)) index[field] = i;
  });
  if (index.ref === undefined) return { shipments: [], errors: [{ row: 1, message: 'ship.import.noRef' }] };
  if (index.product === undefined) return { shipments: [], errors: [{ row: 1, message: 'ship.import.noProduct' }] };
  const get = (r: string[], f: string) => (index[f] === undefined ? '' : String(r[index[f]!] ?? '').trim());

  const customer = finder(lookup.customers, (c) => [c.name]);
  const product = finder(lookup.products, (p) => [p.name, p.tradeName, p.tradeName ? `${p.name} – ${p.tradeName}` : null]);
  const plot = finder(lookup.plots, (p) => [p.label]);

  const errors: ShipmentImportError[] = [];
  const bad = new Set<string>();
  const byRef = new Map<string, ImportedShipment>();
  body.forEach((r, i) => {
    const row = i + 2;
    if (r.every((c) => !String(c ?? '').trim())) return;
    const fail = (message: string, value?: string) => {
      errors.push({ row, message, ...(value ? { value } : {}) });
      if (ref) bad.add(ref);
    };
    const ref = get(r, 'ref').slice(0, 80);
    if (!ref) return fail('ship.import.missingRef');
    const s = byRef.get(ref) ?? { internalRef: ref, shipmentDate: null, customerId: null, items: [], plotIds: [] };
    byRef.set(ref, s);

    const dateRaw = get(r, 'date');
    const date = parseDate(dateRaw);
    if (date === undefined) return fail('ship.import.badDate', dateRaw);
    s.shipmentDate ??= date;

    const customerName = get(r, 'customer');
    if (customerName) {
      const c = customer(customerName);
      if (!c) return fail('ship.import.unknownCustomer', customerName);
      s.customerId ??= c.id;
    }

    const productName = get(r, 'product');
    const p = productName ? product(productName) : undefined;
    if (!p) return fail(productName ? 'ship.import.unknownProduct' : 'ship.import.missingProduct', productName);

    const volumeM3 = parseNumber(get(r, 'volume'));
    const netMassKg = parseNumber(get(r, 'mass'));
    const pieces = parseNumber(get(r, 'pieces'));
    if ([volumeM3, netMassKg, pieces].some((n) => n !== null && (Number.isNaN(n) || n <= 0)) || (pieces !== null && !Number.isInteger(pieces)))
      return fail('ship.import.badQuantity');
    if (volumeM3 === null && netMassKg === null && pieces === null) return fail('ship.import.missingQuantity');

    const plotIds: string[] = [];
    for (const label of get(r, 'plots')
      .split(/[;,]/)
      .map((x) => x.trim())
      .filter(Boolean)) {
      const found = plot(label);
      if (!found) return fail('ship.import.unknownPlot', label);
      if (!plotIds.includes(found.id)) plotIds.push(found.id);
    }
    if (s.items.length >= MAX_ITEMS) return fail('ship.import.tooManyItems');
    s.items.push({ productId: p.id, netMassKg, volumeM3, pieces, plotIds });
    for (const id of plotIds) if (!s.plotIds.includes(id)) s.plotIds.push(id);
  });
  return { shipments: [...byRef.values()].filter((s) => !bad.has(s.internalRef)), errors };
}
