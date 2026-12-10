'use client';

import { useState, useTransition } from 'react';
import Papa from 'papaparse';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { importShipments, type ShipmentImportState } from '@/app/[locale]/app/shipments/actions';
import { readXlsxRows } from '@/lib/geo/parse/xlsx';

async function readRows(file: File): Promise<string[][]> {
  const data = new Uint8Array(await file.arrayBuffer());
  if (/\.xlsx$/i.test(file.name)) return readXlsxRows(data);
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    text = new TextDecoder('windows-1250').decode(data);
  }
  return Papa.parse<string[]>(text.replace(/^﻿/, ''), { skipEmptyLines: 'greedy', delimitersToGuess: [';', ',', '\t'] }).data;
}

/** Delivery notes from a CSV or Excel file: preview, then create draft shipments. */
export function ImportShipments() {
  const t = useTranslations('ship.import');
  const tShip = useTranslations('ship');
  const tAll = useTranslations();
  const [rows, setRows] = useState<string[][] | null>(null);
  const [mode, setMode] = useState('submit_dds');
  const [activity, setActivity] = useState('domestic');
  const [preview, setPreview] = useState<ShipmentImportState | null>(null);
  const [result, setResult] = useState<ShipmentImportState | null>(null);
  const [busy, start] = useTransition();

  const load = (file: File) =>
    start(async () => {
      setResult(null);
      try {
        const r = await readRows(file);
        setRows(r);
        setPreview(await importShipments(r, { mode, activity, dryRun: true }));
      } catch {
        setRows(null);
        setPreview({ error: 'ship.import.unreadable' });
      }
    });

  const errors = (result ?? preview)?.errors ?? [];
  const duplicates = (result ?? preview)?.duplicates ?? [];
  return (
    <details className="rounded-xl border p-4" data-testid="import-shipments">
      <summary className="cursor-pointer font-medium">{t('title')}</summary>
      <div className="mt-3 flex flex-col gap-3 text-sm">
        <p className="text-muted-foreground">{t('hint')}</p>
        <a href="/templates/dobavnice-primer.csv" download className="self-start underline underline-offset-4">
          {t('template')}
        </a>
        <div className="flex flex-wrap gap-4">
          <label className="flex flex-col gap-1">
            {tShip('mode')}
            <select className="rounded-md border px-2 py-1.5" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="submit_dds">{tShip('modes.submit_dds')}</option>
              <option value="forward_references">{tShip('modes.forward_references')}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            {tShip('activity')}
            <select className="rounded-md border px-2 py-1.5" value={activity} onChange={(e) => setActivity(e.target.value)}>
              <option value="domestic">{tShip('activities.domestic')}</option>
              <option value="export">{tShip('activities.export')}</option>
              <option value="import">{tShip('activities.import')}</option>
            </select>
          </label>
        </div>
        <input type="file" accept=".csv,.txt,.xlsx" aria-label={t('file')} disabled={busy} onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} />
        {preview?.found !== undefined && !result ? (
          <>
            <p>{t('found', { count: preview.found })}</p>
            {preview.found > 0 && rows ? (
              <Button
                type="button"
                className="self-start"
                disabled={busy}
                onClick={() => start(async () => setResult(await importShipments(rows, { mode, activity, dryRun: false })))}
              >
                {t('save', { count: preview.found })}
              </Button>
            ) : null}
          </>
        ) : null}
        {duplicates.length ? (
          <p className="text-muted-foreground text-xs">{t('duplicates', { count: duplicates.length, refs: duplicates.slice(0, 10).join(', ') })}</p>
        ) : null}
        {errors.length ? (
          <ul className="text-destructive list-disc pl-5 text-xs" data-testid="import-errors">
            {errors.slice(0, 30).map((e, i) => (
              <li key={`${e.row}-${i}`}>{t('rowError', { row: e.row, message: tAll(e.message), value: e.value ?? '' })}</li>
            ))}
            {errors.length > 30 ? <li>{t('moreErrors', { count: errors.length - 30 })}</li> : null}
          </ul>
        ) : null}
        {result?.created !== undefined ? (
          <p role="status" className="text-green-700 dark:text-green-400">
            {t('done', { created: result.created, failed: result.failed ?? 0 })}
          </p>
        ) : null}
        {(result ?? preview)?.error ? (
          <p role="alert" className="text-destructive">
            {tAll((result ?? preview)!.error!)}
          </p>
        ) : null}
      </div>
    </details>
  );
}
