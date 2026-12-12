// Background art — BWCA night lake scene
// Viewpoint: looking across still water at a forested shore/island
// Pixel-art inspired: solid tree silhouette, sparkle stars, gold reflections

const W = 1200, H = 700;
const HORIZON = 440;   // y where sky meets water

// ── Treeline silhouette path ─────────────────────────────────────
// A solid dark mass across the horizon; spires suggest individual trees.
// Coordinates: top of path is jagged (tree tops), bottom is at HORIZON.
const TREELINE =
  `M 0,${HORIZON}` +
  // rocky cliff / promontory on the left
  " L 0,370 L 20,350 L 40,330 L 60,320 L 80,330 L 95,318 L 110,310" +
  " L 125,318 L 140,305 L 155,295 L 165,308 L 178,298 L 195,285" +
  // transition into forest — first trees
  " L 208,275 L 218,262 L 228,275 L 238,258 L 250,268 L 260,250" +
  " L 272,265 L 282,245 L 294,258 L 305,240 L 316,255 L 328,238" +
  // main forest mass — tall central spires
  " L 340,228 L 350,242 L 362,225 L 374,240 L 384,222 L 396,236" +
  " L 408,218 L 418,232 L 430,214 L 442,228 L 452,212 L 464,226" +
  " L 476,210 L 488,224 L 500,216 L 510,228 L 522,210 L 534,222" +
  " L 546,208 L 558,220 L 570,212 L 580,224 L 592,215 L 602,228" +
  // right side — thinning toward edge
  " L 614,222 L 626,235 L 638,222 L 650,236 L 662,224 L 674,238" +
  " L 686,228 L 698,240 L 710,230 L 722,245 L 734,232 L 748,246" +
  " L 762,235 L 776,248 L 790,238 L 804,250 L 818,240 L 832,255" +
  " L 848,245 L 862,258 L 878,248 L 895,262 L 912,255 L 930,268" +
  " L 948,258 L 965,272 L 982,264 L 1000,278 L 1020,268 L 1040,282" +
  " L 1060,274 L 1082,290 L 1105,282 L 1128,298 L 1152,308 L 1178,320" +
  ` L ${W},335 L ${W},${HORIZON}` +
  " Z";

// Shorter secondary treeline (depth layer, slightly lighter)
const TREELINE2 =
  `M 0,${HORIZON}` +
  " L 0,385 L 50,372 L 110,360 L 165,355 L 200,348 L 240,345" +
  " L 280,350 L 320,342 L 360,348 L 400,340 L 440,345 L 480,338" +
  " L 520,344 L 560,336 L 600,342 L 640,338 L 680,344 L 720,348" +
  " L 760,355 L 800,360 L 850,368 L 900,375 L 960,382 L 1020,392" +
  ` L 1100,400 L ${W},410 L ${W},${HORIZON}` +
  " Z";

// ── Stars ────────────────────────────────────────────────────────
// Big sparkle stars [x, y] — rendered with 4-pointed cross shape
const SPARKLE: [number, number][] = [
  [82, 42], [214, 28], [520, 18], [685, 35], [810, 22],
  [945, 15], [1085, 38], [352, 55], [638, 48], [755, 32],
  [1148, 25], [178, 72], [470, 62], [888, 55],
];

// Bright dots [x, y, r, gold?] — mix of gold and cyan
const BRIGHT: [number, number, number, boolean][] = [
  [45,25,2.2,true],[128,18,1.8,false],[268,42,1.6,true],[310,16,1.4,false],
  [398,38,2.0,true],[440,22,1.5,false],[578,32,1.8,true],[615,15,1.4,false],
  [722,55,1.6,true],[765,28,1.5,false],[850,42,1.7,true],[912,18,1.4,false],
  [990,35,1.8,true],[1035,22,1.5,false],[1115,48,1.6,true],[1162,32,1.4,false],
  [25,55,1.6,true],[162,38,1.4,false],[235,65,1.5,true],[302,52,1.3,false],
  [445,72,1.6,false],[508,45,1.4,true],[565,68,1.3,false],[642,55,1.5,true],
  [705,72,1.4,false],[748,45,1.6,true],[838,62,1.3,false],[875,38,1.5,true],
  [932,65,1.4,false],[1012,52,1.5,true],[1058,38,1.3,false],[1098,62,1.4,true],
  [1138,45,1.3,false],[1178,65,1.5,true],
];

// Faint scatter [x, y, r] — tiny pale dots
const SCATTER: [number, number, number][] = [
  [15,32,0.8],[58,48,0.7],[92,22,0.9],[135,58,0.7],[185,32,0.8],
  [222,48,0.7],[258,28,0.9],[295,65,0.7],[335,42,0.8],[372,58,0.7],
  [415,28,0.9],[455,52,0.8],[492,38,0.7],[545,62,0.8],[582,22,0.9],
  [618,48,0.7],[655,32,0.8],[692,62,0.7],[728,38,0.9],[762,52,0.8],
  [795,28,0.7],[825,58,0.8],[858,38,0.9],[892,65,0.7],[922,32,0.8],
  [955,52,0.7],[985,22,0.9],[1018,58,0.8],[1048,38,0.7],[1072,65,0.8],
  [1108,28,0.9],[1128,52,0.7],[1158,38,0.8],[1185,22,0.9],
  // second band
  [35,78,0.6],[75,92,0.7],[115,78,0.6],[158,98,0.7],[198,82,0.6],
  [242,95,0.7],[282,78,0.6],[322,105,0.7],[362,88,0.6],[405,112,0.7],
  [445,95,0.6],[488,108,0.7],[528,88,0.6],[568,118,0.7],[608,98,0.6],
  [648,112,0.7],[688,95,0.6],[728,122,0.7],[768,105,0.6],[808,118,0.7],
  [848,95,0.6],[888,128,0.7],[928,108,0.6],[968,122,0.7],[1008,105,0.6],
  [1048,132,0.7],[1088,112,0.6],[1128,125,0.7],[1168,108,0.6],
  // faint near treeline
  [280,145,0.5],[340,162,0.6],[420,138,0.5],[500,155,0.6],
  [580,145,0.5],[660,158,0.6],[740,145,0.5],[820,162,0.6],
  [900,148,0.5],[980,158,0.6],[1060,148,0.5],[1140,162,0.6],
];

// Big Dipper [xPct of W, yPct of HORIZON]
const DIPPER: [number, number][] = [
  [42.0,15.0],[40.5,10.0],[35.5,9.2],[37.0,14.5],
  [30.0,8.0],[25.0,6.5],[20.5,7.2],
];
const DSEGS: [number,number][] = [[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6]];

// Water ripples
const RIPPLES = [6,18,32,48,66,88,114,145,180,220,265,315];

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
          {/* Sky gradient — rich dark teal, lighter at top */}
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#1a5262" />
            <stop offset="45%"  stopColor="#124455" />
            <stop offset="100%" stopColor="#0d3545" />
          </linearGradient>

          {/* Water gradient */}
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#0a2838" />
            <stop offset="100%" stopColor="#061820" />
          </linearGradient>

          {/* Warm glow at treeline waterline */}
          <radialGradient id="glow" cx="55%" cy="0%" r="60%" gradientUnits="objectBoundingBox">
            <stop offset="0%"   stopColor="#c8820a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#c8820a" stopOpacity="0" />
          </radialGradient>

          {/* Halftone dot pattern on sky */}
          <pattern id="halftone" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="0.9" fill="#6bccd8" opacity="0.07" />
          </pattern>

          {/* Clip reflection to water zone */}
          <clipPath id="waterClip">
            <rect x="0" y={HORIZON} width={W} height={H - HORIZON} />
          </clipPath>
        </defs>

        {/* ── Sky ───────────────────────────────────────────────── */}
        <rect x="0" y="0" width={W} height={HORIZON + 10} fill="url(#sky)" />
        {/* Halftone dot texture over sky */}
        <rect x="0" y="0" width={W} height={HORIZON} fill="url(#halftone)" />

        {/* ── Faint scatter stars ────────────────────────────────── */}
        <g fill="#b0e0d8" opacity="0.55">
          {SCATTER.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>

        {/* ── Bright stars — gold and cyan ──────────────────────── */}
        {BRIGHT.map(([x, y, r, gold], i) => (
          <circle key={i} cx={x} cy={y} r={r}
            fill={gold ? "#f0d060" : "#90e8d8"}
            opacity={gold ? 0.88 : 0.72}
          />
        ))}

        {/* ── 4-pointed sparkle stars ───────────────────────────── */}
        {SPARKLE.map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y})`}>
            <line x1="-4" y1="0" x2="4" y2="0"
              stroke="#f8e070" strokeWidth="1.0" opacity="0.9" />
            <line x1="0" y1="-4" x2="0" y2="4"
              stroke="#f8e070" strokeWidth="1.0" opacity="0.9" />
            <line x1="-2.2" y1="-2.2" x2="2.2" y2="2.2"
              stroke="#f8e070" strokeWidth="0.5" opacity="0.5" />
            <line x1="2.2" y1="-2.2" x2="-2.2" y2="2.2"
              stroke="#f8e070" strokeWidth="0.5" opacity="0.5" />
            <circle r="1.4" fill="#fff8c0" opacity="0.95" />
          </g>
        ))}

        {/* ── Big Dipper ────────────────────────────────────────── */}
        <g>
          {DSEGS.map(([a, b], i) => (
            <line key={i}
              x1={DIPPER[a][0]*W/100} y1={DIPPER[a][1]*HORIZON/100}
              x2={DIPPER[b][0]*W/100} y2={DIPPER[b][1]*HORIZON/100}
              stroke="#f0d060" strokeWidth="0.6" strokeDasharray="3 4" opacity="0.3"
            />
          ))}
          {DIPPER.map(([x, y], i) => (
            <circle key={i}
              cx={x*W/100} cy={y*HORIZON/100}
              r={i===1||i===4 ? 2.5 : 1.8}
              fill="#f8e070" opacity={i===1||i===4 ? 0.95 : 0.78}
            />
          ))}
        </g>

        {/* ── Water ─────────────────────────────────────────────── */}
        <rect x="0" y={HORIZON} width={W} height={H - HORIZON} fill="url(#water)" />

        {/* Warm glow on water where trees meet shore */}
        <rect x="0" y={HORIZON - 20} width={W} height={80} fill="url(#glow)" />

        {/* Thin horizon line */}
        <line x1="0" y1={HORIZON} x2={W} y2={HORIZON}
          stroke="#2a7888" strokeWidth="0.8" opacity="0.4" />

        {/* ── Treeline silhouettes ─────────────────────────────── */}
        {/* Background layer (depth, slightly lighter) */}
        <path d={TREELINE2} fill="#0a1e18" opacity="0.7" />
        {/* Main treeline */}
        <path d={TREELINE} fill="#071510" />
        {/* Warm amber glow on tree bases */}
        <path d={TREELINE} fill="url(#glow)" opacity="0.35" />

        {/* ── Reflections in water ──────────────────────────────── */}
        {/* Gold reflections under treeline */}
        <g clipPath="url(#waterClip)">
          {/* Reflected star spots */}
          {SPARKLE.slice(0, 8).map(([x, _y], i) => (
            <ellipse key={i}
              cx={x} cy={HORIZON + 20 + i * 8}
              rx="2" ry="4"
              fill="#c89028" opacity="0.12"
            />
          ))}
          {/* Gold light streaks under treeline */}
          {[180, 350, 480, 620, 780, 950, 1080].map((x, i) => (
            <ellipse key={i}
              cx={x} cy={HORIZON + 15}
              rx={18 + i * 2} ry="3"
              fill="#c89028" opacity="0.14"
            />
          ))}
        </g>

        {/* ── Water ripples ─────────────────────────────────────── */}
        {RIPPLES.map((off, i) => {
          const y = HORIZON + off;
          const amp = 1.2 + i * 0.4;
          const op = Math.max(0.03, 0.18 - i * 0.013);
          return (
            <path key={i}
              d={`M 0,${y} Q ${W/4},${y - amp} ${W/2},${y} Q ${3*W/4},${y + amp} ${W},${y}`}
              fill="none" stroke="#2a7888" strokeWidth="0.7" opacity={op}
            />
          );
        })}

      </svg>
    </div>
  );
}
