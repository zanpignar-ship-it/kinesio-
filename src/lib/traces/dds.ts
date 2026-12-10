import { buildEudrGeoJson, type ExportPlot } from '@/lib/geo/export-eudr';
import { el, esc } from './xml';

export type DdsActivity = 'DOMESTIC' | 'IMPORT' | 'EXPORT';

export type DdsCommodityInput = {
  description: string;
  hsCode: string;
  netMassKg: number | null;
  volumeM3: number | null;
  pieces: number | null;
  scientificName: string | null;
  commonName: string | null;
  /** Ids of the plots this product comes from; empty/undefined = all plots of the shipment. */
  plotIds?: string[];
};

export type DdsInput = {
  internalRef: string;
  activity: DdsActivity;
  /** EU member state of the activity (operator's country); left out for operators outside the EU. */
  countryOfActivity: string | null;
  geoLocationConfidential: boolean;
  commodities: DdsCommodityInput[];
  /** Plots of the shipment; producers are grouped by producer name and country. */
  plots: ExportPlot[];
  /**
   * Reference numbers of earlier statements (DDS or simplified declarations) this one groups (V4 groupedDeclarations;
   * only the reference number is sent). With at least one, products need no production places.
   */
  groupedReferences?: string[];
};

export type DdsProblem =
  | 'noCommodities'
  | 'noPlots'
  | 'speciesNames'
  | 'netMass'
  | 'quantity'
  | 'tooManyProducers'
  | 'hsCode'
  | 'producerCountry'
  | 'tooLarge'
  | 'internalRef'
  | 'importOnly'
  | 'pointArea'
  | 'itemPlots'
  | 'groupedReference'
  | 'tooManyReferences';

const EU = new Set([
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'XI',
]);
export const isEuCountry = (c: string | null | undefined): boolean => Boolean(c && EU.has(c.toUpperCase()));

/** Supplementary unit codes (CN): MTQ = m³, NAR = number of items. TODO: preveri dovoljene kode v XSD. */
const UNIT_M3 = 'MTQ';
const UNIT_PIECES = 'NAR';

/** Producers: one per (name, country), each with the GeoJSON FeatureCollection of its plots. */
export function groupProducers(plots: ExportPlot[]): { name: string | null; country: string; plots: ExportPlot[] }[] {
  const groups = new Map<string, { name: string | null; country: string; plots: ExportPlot[] }>();
  for (const p of plots) {
    const country = (p.producerCountry ?? '').toUpperCase();
    const name = p.producerName ?? null;
    const key = `${country}|${name ?? ''}`;
    const g = groups.get(key) ?? { name, country, plots: [] };
    g.plots.push(p);
    groups.set(key, g);
  }
  return [...groups.values()];
}

/** Rules the Information System enforces, checked before sending (validation rules page of the API docs). */
export function checkDds(input: DdsInput): DdsProblem[] {
  const out = new Set<DdsProblem>();
  if (input.commodities.length === 0) out.add('noCommodities');
  const refs = input.groupedReferences ?? [];
  if (input.plots.length === 0 && refs.length === 0) out.add('noPlots');
  // ReferenceNumberType: at most 14 characters (e.g. 26FRYUI34JTQKB); at most 2000 per statement.
  if (refs.some((r) => !REFERENCE_NUMBER.test(r))) out.add('groupedReference');
  if (refs.length > 2000) out.add('tooManyReferences');
  for (const c of input.commodities) {
    if (!c.scientificName || !c.commonName) out.add('speciesNames');
    if (input.activity !== 'DOMESTIC' && !(c.netMassKg && c.netMassKg > 0)) out.add('netMass');
    if (!c.netMassKg && !c.volumeM3 && !c.pieces) out.add('quantity');
    if (!/^[0-9]{2,10}$/.test(c.hsCode)) out.add('hsCode');
  }
  const producers = groupProducers(input.plots);
  if (input.plots.length && input.commodities.some((c) => commodityPlots(c, input.plots).length === 0)) out.add('itemPlots');
  // 1000 producers per commodity, 10,000 per statement.
  const perCommodity = input.commodities.map((c) => groupProducers(commodityPlots(c, input.plots)).length);
  if (perCommodity.some((n) => n > 1000) || perCommodity.reduce((a, b) => a + b, 0) > 10_000) out.add('tooManyProducers');
  if (producers.some((p) => !/^[A-Z]{2}$/.test(p.country))) out.add('producerCountry');
  if (geolocationBytes(input) > MAX_GEOLOCATION_BYTES) out.add('tooLarge');
  if (input.internalRef.length > 50) out.add('internalRef');
  if (!isEuCountry(input.countryOfActivity) && input.activity !== 'IMPORT') out.add('importOnly');
  // Points need an area between 0.0001 and 4 ha (wood is never cattle).
  if (input.plots.some((p) => (p.geometry.type === 'Point' || p.geometry.type === 'MultiPoint') && (p.areaHa == null || p.areaHa < 0.0001 || p.areaHa > 4)))
    out.add('pointArea');
  for (const c of input.commodities)
    if ((c.volumeM3 != null && c.volumeM3 < 0) || (c.pieces != null && c.pieces < 0) || (c.netMassKg != null && c.netMassKg < 0)) out.add('quantity');
  return [...out];
}

/** A TRACES reference number as entered; the XSD only limits the length (14). */
export const REFERENCE_NUMBER = /^[A-Z0-9]{1,14}$/;

export const MAX_GEOLOCATION_BYTES = 25 * 1024 * 1024;

/** Size of all base64 geolocation in the request (each commodity carries the producers of its plots). */
export function geolocationBytes(input: DdsInput): number {
  const size = (plots: ExportPlot[]) =>
    groupProducers(plots).reduce((n, g) => n + Math.ceil(Buffer.byteLength(JSON.stringify(buildEudrGeoJson(g.plots)), 'utf8') / 3) * 4, 0);
  return input.commodities.reduce((n, c) => n + size(commodityPlots(c, input.plots)), 0);
}

const num = (n: number) => String(Math.round(n * 1e6) / 1e6);

/** The plots a commodity comes from (its own selection, or every plot of the shipment). */
export function commodityPlots(c: DdsCommodityInput, plots: ExportPlot[]): ExportPlot[] {
  if (!c.plotIds?.length) return plots;
  // A product whose chosen plots are no longer in the shipment has no producers (checkDds reports it).
  return plots.filter((p) => p.id && c.plotIds!.includes(p.id));
}

/** The <dds:statement> shared by submit and amend. Each commodity carries the producers of its own plots (all plots when none are chosen). */
function statementXml(input: DdsInput, withGrouping: boolean): string {
  const producersXml = (plots: ExportPlot[]) =>
    groupProducers(plots).map((g, i) => {
      const geojson = Buffer.from(JSON.stringify(buildEudrGeoJson(g.plots)), 'utf8').toString('base64');
      return (
        `<dds:producers>` +
        el('dds:position', i + 1) +
        el('dds:country', g.country) +
        el('dds:name', g.name?.slice(0, 500)) +
        // Always sent: geoLocationConfidential only stops disclosure down the supply chain.
        `<dds:geometryGeojson>${geojson}</dds:geometryGeojson>` +
        `</dds:producers>`
      );
    });
  const commodities = input.commodities.map((c, i) => {
    const supplementary = c.volumeM3
      ? el('eudrCommon:supplementaryUnit', num(c.volumeM3)) + el('eudrCommon:supplementaryUnitQualifier', UNIT_M3)
      : c.pieces
        ? el('eudrCommon:supplementaryUnit', c.pieces) + el('eudrCommon:supplementaryUnitQualifier', UNIT_PIECES)
        : '';
    return (
      `<dds:commodities>` +
      el('dds:position', i + 1) +
      `<dds:descriptors>` +
      el('eudrCommon:descriptionOfGoods', c.description.slice(0, 150)) +
      `<eudrCommon:goodsMeasure>${c.netMassKg ? el('eudrCommon:netWeight', num(c.netMassKg)) : ''}${supplementary}</eudrCommon:goodsMeasure>` +
      `</dds:descriptors>` +
      el('dds:hsHeading', c.hsCode) +
      (c.scientificName || c.commonName ? `<dds:speciesInfo>${el('dds:scientificName', c.scientificName)}${el('dds:commonName', c.commonName)}</dds:speciesInfo>` : '') +
      producersXml(commodityPlots(c, input.plots)).join('') +
      `</dds:commodities>`
    );
  });
  return (
    `<dds:statement>` +
    el('dds:internalReferenceNumber', input.internalRef.slice(0, 50)) +
    `<dds:activityType>${esc(input.activity)}</dds:activityType>` +
    (isEuCountry(input.countryOfActivity) ? el('dds:countryOfActivity', input.countryOfActivity!.toUpperCase()) : '') +
    commodities.join('') +
    `<dds:geoLocationConfidential>${input.geoLocationConfidential ? 'true' : 'false'}</dds:geoLocationConfidential>` +
    // Last in the sequence; each wrapper holds exactly one reference number.
    (withGrouping ? (input.groupedReferences ?? []) : [])
      .map((r) => `<dds:groupedDeclarations>${el('eudrCommon:groupedDeclaration', r)}</dds:groupedDeclarations>`)
      .join('') +
    `</dds:statement>`
  );
}

/** Body of SubmitDdsRequest (V4). */
export const submitDdsBody = (input: DdsInput) =>
  `<dds:SubmitDdsRequest><dds:operatorRole>OPERATOR</dds:operatorRole>${statementXml(input, true)}</dds:SubmitDdsRequest>`;

/**
 * Body of AmendDdsRequest (V4): the whole corrected statement for an AVAILABLE statement (same reference number).
 * Grouping is fixed at the first submission – TRACES rejects groupedDeclarations on amend.
 * activityType must stay the same as in the original statement.
 */
export const amendDdsBody = (uuid: string, input: DdsInput) => `<dds:AmendDdsRequest>${el('dds:uuid', uuid)}${statementXml(input, false)}</dds:AmendDdsRequest>`;

export const getDdsByInternalReferenceBody = (ref: string) =>
  `<dds:GetDdsByInternalReferenceRequest>${el('dds:internalReference', ref)}</dds:GetDdsByInternalReferenceRequest>`;
export const getDdsBody = (uuids: string[]) => `<dds:GetDdsRequest>${uuids.map((u) => el('dds:uuidList', u)).join('')}</dds:GetDdsRequest>`;
export const withdrawDdsBody = (uuid: string) => `<dds:WithdrawDdsRequest>${el('dds:uuid', uuid)}</dds:WithdrawDdsRequest>`;
export const echoBody = (query: string) => `<echo:EudrEchoRequest>${el('echo:query', query)}</echo:EudrEchoRequest>`;
