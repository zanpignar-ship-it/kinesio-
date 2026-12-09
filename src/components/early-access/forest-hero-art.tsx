/** Aerial forest drawn as SVG (no map tiles): a repeating canopy tile, a clearing and a forest road. Deterministic, so server and client agree. */

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CROWNS = ['#163a22', '#1b4529', '#12321d', '#204e2d', '#264c27', '#2c5730', '#1e3d1f'];
const TILE = 360;

type Tree = { x: number; y: number; r: number; c: string };

function makeTrees(): Tree[] {
  const rand = rng(1115);
  const trees: Tree[] = [];
  const step = 26;
  for (let gy = 0; gy < TILE; gy += step) {
    for (let gx = 0; gx < TILE; gx += step) {
      const r = 12 + rand() * 12;
      const x = gx + rand() * step;
      const y = gy + rand() * step;
      const c = CROWNS[Math.floor(rand() * CROWNS.length)] ?? '#235634';
      // Copies across the tile edges keep the repeat seamless.
      const dxs = [0, ...(x < r ? [TILE] : x > TILE - r ? [-TILE] : [])];
      const dys = [0, ...(y < r ? [TILE] : y > TILE - r ? [-TILE] : [])];
      for (const dx of dxs) for (const dy of dys) trees.push({ x: x + dx, y: y + dy, r, c });
    }
  }
  return trees;
}

const TREES = makeTrees();

export function ForestCanopy({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="izv-canopy" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <rect width={TILE} height={TILE} fill="#0e2616" />
          {TREES.map((t, i) => (
            <circle key={`s${i}`} cx={t.x + 3} cy={t.y + 4} r={t.r} fill="#04100a" opacity="0.8" />
          ))}
          {TREES.map((t, i) => (
            <g key={`t${i}`}>
              <circle cx={t.x} cy={t.y} r={t.r} fill={t.c} />
              <circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.3} r={t.r * 0.5} fill="#5c8f4f" opacity="0.18" />
            </g>
          ))}
        </pattern>
        <radialGradient id="izv-shade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#020a05" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#020a05" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="izv-light" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9ccf7a" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#9ccf7a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#izv-canopy)" />
      <ellipse cx="300" cy="760" rx="520" ry="340" fill="url(#izv-shade)" />
      <ellipse cx="1250" cy="420" rx="520" ry="380" fill="url(#izv-light)" />
      <path d="M1440 0 C1380 140 1460 260 1380 380 S1200 560 1260 700" fill="#3d4f2a" opacity="0.55" stroke="none" />
      <path
        d="M-20 610 C220 560 420 690 640 640 S1000 520 1180 610 S1460 760 1640 700"
        fill="none"
        stroke="#a89a72"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M-20 610 C220 560 420 690 640 640 S1000 520 1180 610 S1460 760 1640 700"
        fill="none"
        stroke="#06140b"
        strokeWidth="2"
        strokeDasharray="2 14"
        opacity="0.4"
      />
    </svg>
  );
}

const PLOT: [number, number][] = [
  [46, 78],
  [214, 34],
  [356, 102],
  [334, 236],
  [172, 270],
  [64, 210],
];

/** The plot boundary that traces itself once on load (see .izv-plot-* in globals.css). */
export function TracedPlot({ className }: { className?: string }) {
  const points = PLOT.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <svg aria-hidden className={className} viewBox="0 0 400 300">
      <polygon points={points} className="izv-plot-fill" fill="#f2cf3c" fillOpacity="0.18" />
      <polygon points={points} pathLength={1} className="izv-plot-edge" fill="none" stroke="#f2cf3c" strokeWidth="3" strokeLinejoin="round" />
      {PLOT.map(([x, y], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" className="izv-plot-vertex" style={{ ['--i' as string]: i }} fill="#fff" stroke="#f2cf3c" strokeWidth="2.5" />
      ))}
    </svg>
  );
}
