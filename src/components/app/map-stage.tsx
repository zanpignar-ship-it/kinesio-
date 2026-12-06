import type { ReactNode } from 'react';

/**
 * Page layout with the map as the stage. Large screens: the map fills the window and the panels float above it
 * (only the panels catch the pointer, the map stays usable between them). Phones: header, then the map as a block,
 * then the panels – no text ever sits on the picture.
 */
export function MapStage({ header, map, side, children }: { header?: ReactNode; map: ReactNode | null; side: ReactNode; children?: ReactNode }) {
  return (
    <div className="map-stage flex flex-col gap-5 lg:pointer-events-none lg:grid lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[minmax(0,1fr)_27rem] lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:[&>.stage-part>*]:pointer-events-auto">
      {header ? <div className="stage-part relative z-10 flex lg:col-start-1 lg:row-start-1">{header}</div> : null}
      {map ? (
        <div className="pointer-events-auto relative h-[45vh] min-h-72 overflow-hidden rounded-2xl border lg:fixed lg:inset-0 lg:z-0 lg:h-auto lg:rounded-none lg:border-0">
          {map}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{ background: 'linear-gradient(90deg, oklch(0.14 0.03 160 / 0.6), oklch(0.14 0.03 160 / 0.05) 30%, oklch(0.14 0.03 160 / 0.3))' }}
          />
        </div>
      ) : null}
      <div className="stage-part relative z-10 flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">{side}</div>
      <div className="stage-part relative z-10 flex flex-col gap-5 lg:col-start-1 lg:row-start-2 lg:justify-between">{children}</div>
    </div>
  );
}
