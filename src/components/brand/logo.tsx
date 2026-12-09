/**
 * IZVOR logo: the word set in Unbounded ExtraBold (converted to outlines, no font needed) with the O drawn
 * as a cross-section of a log. The rings are slightly irregular like real wood; the yellow pith is the origin.
 */

const PITH = '#f2cf3c';

/** Tree rings in a 100 × 100 box; stroke colour comes from the parent. */
function Rings() {
  return (
    <>
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path strokeWidth="11" d="M50 6c25 0 44 19 43 44-1 24-20 44-44 44C25 94 6 75 7 50 8 26 26 6 50 6Z" />
        <path strokeWidth="6" d="M49 29c12-.4 21 9 21 21-.3 12-10 20-22 20-11-.3-19-9-19-21 .4-11 9-19.6 20-20Z" />
      </g>
      <circle cx="49" cy="49.5" r="8" fill={PITH} />
    </>
  );
}

const WORD_WIDTH = 3855;
const LETTERS =
  'M65 0H298V750H65Z M414 750V583L884 135L1057 180H418V-1H1145V166L676 615L529 570H1148V750Z M1728 644H1631L1909 0H2153L1809 750H1544L1200 0H1449Z M3218 324H3480Q3524 324 3548.5 304Q3573 284 3573 246Q3573 208 3548.5 188Q3524 168 3480 168H3185L3290 60V750H3057V0H3515Q3602 0 3668 31Q3734 62 3771 117Q3808 172 3808 246Q3808 318 3771 373.5Q3734 429 3668 459.5Q3602 490 3515 490H3218ZM3318 399H3577L3835 750H3568Z';

/** The full word. Colour follows currentColor (e.g. text-primary); set the height with className (e.g. h-6). */
export function Logo({ className = 'h-6 w-auto', title = 'IZVOR' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 3855 750" className={className} role="img" aria-label={title}>
      <path d={LETTERS} fill="currentColor" />
      <g transform="translate(2202 10) scale(7.4)">
        <Rings />
      </g>
    </svg>
  );
}

/** The O on its own, on a rounded tile: app icon, favicon and small spaces. */
export function LogoMark({ className = 'size-7', variant = 'dark' }: { className?: string; variant?: 'dark' | 'light' }) {
  const tile = variant === 'light' ? '#d1fae5' : '#14532d';
  const ring = variant === 'light' ? '#14532d' : '#a4e6bb';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill={tile} />
      <g transform="translate(11 11) scale(.42)" style={{ color: ring }}>
        <Rings />
      </g>
    </svg>
  );
}

export const LOGO_WORD_WIDTH = WORD_WIDTH;
