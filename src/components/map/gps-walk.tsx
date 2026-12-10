'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type * as GeoJSON from 'geojson';
import { Footprints, LocateFixed, Square } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import type { DrawMode } from '@/lib/map/draw-state';
import { judgeFix } from '@/lib/map/gps-walk';

type Status = { kind: 'idle' } | { kind: 'waiting' } | { kind: 'tracking'; accuracy: number } | { kind: 'inaccurate'; accuracy: number } | { kind: 'denied' };

const noop = () => () => undefined;

type WakeLockSentinelLike = { release: () => Promise<void> };

/**
 * Field capture with the phone's GPS: a point at the current position, or the outline recorded while walking
 * along the boundary (a corner every few metres, only from accurate fixes). The screen stays on while walking.
 */
export function GpsWalk({ mode, vertices, onAdd }: { mode: DrawMode; vertices: readonly GeoJSON.Position[]; onAdd: (p: GeoJSON.Position) => void }) {
  const t = useTranslations('draw');
  const supported = useSyncExternalStore(
    noop,
    () => 'geolocation' in navigator,
    () => false,
  );
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const watch = useRef<number | null>(null);
  const wake = useRef<WakeLockSentinelLike | null>(null);
  const latest = useRef(vertices);
  useEffect(() => {
    latest.current = vertices;
  }, [vertices]);

  const stop = () => {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null;
    void wake.current?.release().catch(() => undefined);
    wake.current = null;
    setStatus({ kind: 'idle' });
  };
  // Leaving the page (or switching point/outline, which remounts this component via its key) ends a walk.
  useEffect(
    () => () => {
      if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
      void wake.current?.release().catch(() => undefined);
    },
    [],
  );

  const start = async () => {
    stop();
    setStatus({ kind: 'waiting' });
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } };
      wake.current = (await nav.wakeLock?.request('screen')) ?? null;
    } catch {
      // The screen may still turn off; walking works anyway while the page stays open.
    }
    watch.current = navigator.geolocation.watchPosition(
      (pos) => {
        const fix = { lon: pos.coords.longitude, lat: pos.coords.latitude, accuracy: pos.coords.accuracy };
        const verdict = judgeFix(mode === 'point' ? [] : latest.current, fix);
        const accuracy = Math.round(fix.accuracy);
        if (verdict === 'inaccurate') return setStatus({ kind: 'inaccurate', accuracy });
        if (verdict === 'add') onAdd([fix.lon, fix.lat]);
        if (mode === 'point') return stop();
        setStatus({ kind: 'tracking', accuracy });
      },
      (err) => {
        // A lost signal (under trees, in a valley) is temporary: keep watching. Only a refused permission ends the walk.
        if (err.code !== err.PERMISSION_DENIED) return setStatus((st) => (st.kind === 'tracking' ? st : { kind: 'waiting' }));
        if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
        watch.current = null;
        setStatus({ kind: 'denied' });
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 120_000 },
    );
  };

  if (!supported) return null;
  const active = status.kind === 'waiting' || status.kind === 'tracking' || status.kind === 'inaccurate';
  return (
    <div className="flex flex-col gap-2" data-testid="gps-walk">
      <div className="flex flex-wrap gap-2">
        {active && mode === 'polygon' ? (
          <Button type="button" variant="highlight" className="h-11" onClick={stop}>
            <Square aria-hidden />
            {t('gpsStop')}
          </Button>
        ) : (
          <Button type="button" variant="outline" className="h-11" onClick={() => void start()} disabled={active}>
            {mode === 'point' ? <LocateFixed aria-hidden /> : <Footprints aria-hidden />}
            {mode === 'point' ? t('gpsHere') : t('gpsWalk')}
          </Button>
        )}
      </div>
      <p className="text-muted-foreground text-xs" aria-live="polite">
        {status.kind === 'waiting'
          ? t('gpsWaiting')
          : status.kind === 'inaccurate'
            ? t('gpsInaccurate', { accuracy: status.accuracy })
            : status.kind === 'tracking'
              ? t('gpsStatus', { count: vertices.length, accuracy: status.accuracy })
              : status.kind === 'denied'
                ? t('gpsDenied')
                : mode === 'polygon'
                  ? t('gpsHint')
                  : null}
      </p>
    </div>
  );
}
