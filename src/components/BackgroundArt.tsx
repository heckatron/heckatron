// Background art — BWCA night scene
// Viewpoint: standing at the lake shore, looking out over still water
// Pine trees (dot art) frame left and right; stars and Big Dipper above;
// lake reflects the night sky below.

// W × H viewport
const W = 1200, H = 700;
// Shoreline y — sky above, lake below
const SHORE = 430;

// ── Deterministic pseudo-random in [0,1) based on (x, y, seed) ────────────
function prng(x: number, y: number, s: number = 0): number {
  const v = Math.sin(x * 12.9898 + y * 78.233 + s * 43.21) * 43758.5453;
  return v - Math.floor(v);
}

// ── Dot-art pine tree ──────────────────────────────────────────────────────
// cx    = centre x
// by    = base y (shoreline)
// h     = height (extends upward)
// bw    = base width
// color = fill color
// seed  = seed for dot variation
function buildTree(
  cx: number, by: number, h: number, bw: number,
  color: string, seed: number
): { x: number; y: number; r: number; o: number }[] {
  const dots: { x: number; y: number; r: number; o: number }[] = [];
  const sp = 5; // dot grid spacing (px)

  const rows = Math.ceil(h / sp);
  for (let row = 0; row <= rows; row++) {
    const py = by - row * sp;
    const frac = (row * sp) / h;
    if (frac > 1) break;

    // Triangular silhouette with slight periodic bough tiers
    const tierBulge = Math.max(0, Math.sin(frac * Math.PI * 7) * 0.08);
    const halfW = (bw / 2) * (1 - frac) * (1 + tierBulge);
    if (halfW < 0.5) continue;

    const cols = Math.ceil((halfW * 2) / sp);
    for (let col = 0; col <= cols; col++) {
      const px = cx - halfW + col * sp;
      if (px < cx - halfW - 1 || px > cx + halfW + 1) continue;

      const rng = prng(px, py, seed);
      dots.push({
        x: Math.round(px * 10) / 10,
        y: Math.round(py * 10) / 10,
        r: 0.75 + rng * 1.0,
        o: 0.52 + rng * 0.4,
      });
    }
  }
  return dots;
}

// ── Tree placements [cx, h, bw, seed] ─────────────────────────────────────
// Left cluster: tallest on left, shorter toward center
const LEFT_TREES: [number, number, number, number][] = [
  [  8, 370, 118, 1],
  [ 68, 320, 100, 2],
  [128, 278,  85, 3],
  [182, 240,  72, 4],
  [232, 205,  60, 5],
  [275, 173,  50, 6],
];

// Right cluster: mirrored
const RIGHT_TREES: [number, number, number, number][] = [
  [1192, 358, 115, 7],
  [1132, 308,  97, 8],
  [1072, 265,  83, 9],
  [1017, 228,  70,10],
  [ 967, 194,  58,11],
  [ 924, 162,  48,12],
];

const ALL_TREES = [...LEFT_TREES, ...RIGHT_TREES];

// Pre-build all tree dots at module level (runs once, never re-randomised)
const TREE_COLOR = "#0b1a0b";
const TREE_DOTS = ALL_TREES.map(([cx, h, bw, seed]) =>
  buildTree(cx, SHORE, h, bw, TREE_COLOR, seed)
);

// ── Stars [xPct, yPct, r, opacity] — gold tones ───────────────────────────
const STARS: [number, number, number, number][] = [
  // Bright anchor stars
  [50.0,  5.0, 2.4, 0.9], [72.0,  3.5, 2.0, 0.85], [28.0,  6.0, 1.9, 0.8],
  [61.5,  8.5, 1.7, 0.75],[38.0,  2.5, 2.1, 0.88],  [84.0,  7.0, 1.8, 0.78],
  // Mid-range
  [5.5,  4.2, 1.4, 0.65], [15.0,  2.8, 1.5, 0.7],   [23.0,  9.5, 1.3, 0.6],
  [33.0,  5.5, 1.6, 0.68],[45.0, 11.0, 1.2, 0.58],  [55.0,  2.0, 1.4, 0.65],
  [67.0, 10.5, 1.3, 0.62],[78.0,  4.8, 1.5, 0.7],   [88.0,  2.2, 1.6, 0.72],
  [94.0,  8.0, 1.2, 0.58],[7.0,  13.5, 1.0, 0.52],  [18.0, 15.0, 1.3, 0.6],
  [29.0, 18.0, 1.1, 0.5], [41.0, 13.0, 1.4, 0.62],  [52.0, 17.5, 0.9, 0.48],
  [63.0, 12.5, 1.2, 0.56],[74.0, 16.0, 1.0, 0.5],   [85.0, 14.0, 1.3, 0.6],
  [93.0, 18.5, 0.9, 0.46],[3.0,  22.0, 1.1, 0.5],   [12.0, 25.5, 1.3, 0.58],
  [24.0, 21.0, 0.9, 0.46],[36.0, 27.0, 1.2, 0.54],  [47.0, 23.5, 1.0, 0.5],
  [58.0, 26.0, 1.1, 0.52],[69.0, 22.5, 0.9, 0.46],  [80.0, 28.0, 1.0, 0.5],
  [91.0, 24.0, 1.2, 0.55],[6.0,  31.0, 0.8, 0.44],  [17.0, 34.5, 1.1, 0.52],
  [27.0, 30.0, 0.9, 0.46],[39.0, 37.0, 1.0, 0.5],   [49.0, 32.0, 0.8, 0.44],
  [60.0, 35.5, 1.1, 0.52],[71.0, 30.5, 0.9, 0.46],  [82.0, 33.0, 1.0, 0.5],
  [92.0, 38.0, 0.8, 0.42],[11.0, 41.0, 0.7, 0.4],   [22.0, 44.5, 0.9, 0.46],
  [34.0, 40.0, 0.8, 0.42],[46.0, 46.0, 0.7, 0.38],  [57.0, 42.0, 0.9, 0.46],
  [68.0, 47.5, 0.7, 0.38],[79.0, 43.0, 0.8, 0.42],  [90.0, 48.0, 0.7, 0.36],
  // Faint scatter near treeline
  [25.0, 52.0, 0.6, 0.32],[43.0, 55.0, 0.5, 0.28],  [62.0, 51.5, 0.6, 0.32],
  [76.0, 56.0, 0.5, 0.26],[88.0, 53.0, 0.6, 0.3],
];

// ── Big Dipper [xPct, yPct] — centred upper sky ───────────────────────────
const DIPPER: [number, number][] = [
  [42.5, 15.5],  // Merak  (bowl bottom-right)
  [41.0, 10.0],  // Dubhe  (bowl top-right)
  [36.0,  9.2],  // Megrez (bowl top-left / handle joint)
  [37.5, 14.5],  // Phecda (bowl bottom-left)
  [30.5,  8.0],  // Alioth (handle 1)
  [25.5,  6.5],  // Mizar  (handle 2)
  [21.0,  7.0],  // Alkaid (handle end)
];
// Connection segments
const DSEGS: [number, number][] = [
  [0,1],[1,2],[2,3],[3,0], // bowl
  [2,4],[4,5],[5,6],       // handle
];

// ── Water ripples — y offsets below SHORE ─────────────────────────────────
const RIPPLES = [4, 14, 26, 40, 56, 76, 98, 124, 155, 192, 234];

export default function BackgroundArt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: -1 }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Sky gradient: deep purple → dark teal at horizon */}
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#18002a" />
            <stop offset="25%"  stopColor="#4D0043" stopOpacity="0.75" />
            <stop offset="75%"  stopColor="#001f1b" />
            <stop offset="100%" stopColor="#001410" />
          </linearGradient>

          {/* Lake gradient: dark at horizon, deeper below */}
          <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#001812" />
            <stop offset="100%" stopColor="#000a08" />
          </linearGradient>

          {/* Faint horizon glow */}
          <radialGradient id="horizGlow" cx="50%" cy="100%" r="60%" gradientUnits="objectBoundingBox">
            <stop offset="0%"   stopColor="#004D47" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#004D47" stopOpacity="0" />
          </radialGradient>

          {/* Moon glow (top-right sky) */}
          <radialGradient id="moon" cx="82%" cy="12%" r="18%" gradientUnits="objectBoundingBox">
            <stop offset="0%"   stopColor="#CCB966" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#CCB966" stopOpacity="0" />
          </radialGradient>

          {/* Clip lake reflection to water zone */}
          <clipPath id="lakeClip">
            <rect x="0" y={SHORE} width={W} height={H - SHORE} />
          </clipPath>
        </defs>

        {/* ── Sky ─────────────────────────────────────────────────── */}
        <rect x="0" y="0" width={W} height={SHORE} fill="url(#sky)" />

        {/* Moon glow wash */}
        <rect x="0" y="0" width={W} height={SHORE} fill="url(#moon)" />

        {/* ── Stars ───────────────────────────────────────────────── */}
        <g fill="#CCB966">
          {STARS.map(([xp, yp, r, o], i) => (
            <circle
              key={i}
              cx={xp * W / 100}
              cy={yp * SHORE / 100}
              r={r}
              opacity={o}
            />
          ))}
        </g>

        {/* ── Big Dipper ──────────────────────────────────────────── */}
        <g>
          {/* Connecting lines — dashed, faint gold */}
          {DSEGS.map(([a, b], i) => (
            <line key={i}
              x1={DIPPER[a][0] * W / 100} y1={DIPPER[a][1] * SHORE / 100}
              x2={DIPPER[b][0] * W / 100} y2={DIPPER[b][1] * SHORE / 100}
              stroke="#CCB966" strokeWidth="0.6" strokeDasharray="3 4" opacity="0.28"
            />
          ))}
          {/* Star dots */}
          {DIPPER.map(([x, y], i) => (
            <circle key={i}
              cx={x * W / 100} cy={y * SHORE / 100}
              r={i === 1 || i === 6 ? 2.8 : 2.0}
              fill="#CCB966"
              opacity={i === 1 || i === 6 ? 0.92 : 0.78}
            />
          ))}
        </g>

        {/* ── Lake ────────────────────────────────────────────────── */}
        <rect x="0" y={SHORE} width={W} height={H - SHORE} fill="url(#lake)" />

        {/* Horizon glow band */}
        <rect x="0" y={SHORE - 60} width={W} height={120} fill="url(#horizGlow)" />
        {/* Horizon line */}
        <line x1="0" y1={SHORE} x2={W} y2={SHORE}
          stroke="#36A299" strokeWidth="0.5" opacity="0.18" />

        {/* ── Star reflections in lake ─────────────────────────────── */}
        <g fill="#CCB966" clipPath="url(#lakeClip)">
          {STARS.slice(0, 20).map(([xp, yp, r, o], i) => {
            const starY = yp * SHORE / 100;
            const reflY = SHORE + (SHORE - starY) * 0.22; // compressed reflection
            return (
              <ellipse key={i}
                cx={xp * W / 100} cy={reflY}
                rx={r * 0.8} ry={r * 1.4}
                opacity={o * 0.18}
              />
            );
          })}
        </g>

        {/* ── Water ripples ────────────────────────────────────────── */}
        {RIPPLES.map((off, i) => {
          const y = SHORE + off;
          const amp = 1.5 + i * 0.3;
          const op = Math.max(0.03, 0.14 - i * 0.012);
          // Skip over tree zones: draw three segments (left gap, centre, right gap)
          return (
            <path key={i}
              d={`M270,${y} Q${W/2},${y - amp} ${W - 270},${y}`}
              fill="none" stroke="#36A299" strokeWidth="0.7" opacity={op}
            />
          );
        })}

        {/* ── Pine trees — left cluster ────────────────────────────── */}
        {TREE_DOTS.map((dots, ti) =>
          dots.map((d, di) => (
            <circle key={`${ti}-${di}`}
              cx={d.x} cy={d.y} r={d.r}
              fill={TREE_COLOR} opacity={d.o}
            />
          ))
        )}

      </svg>
    </div>
  );
}
