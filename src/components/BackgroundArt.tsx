// Background art component — North Shore MN / BWCA / Superior Hiking Trail
// Art styles: pixel art (trees, canoe), dot art (stars), pen & ink (topo, cliffs)

// ── Dot radius helper — varies 0.30–0.42 by position for organic feel ──
const dotR = (c: number, r: number) => 0.30 + ((c * 3 + r * 5) % 5) * 0.03;

// ── Tree pixel shapes (row 0 = top; rendered bottom-aligned via transform) ──

// 7 wide × 13 tall
const TALL: [number, number][] = [
  [3,0],
  [2,1],[3,1],[4,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],
  [0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],
  [1,4],[2,4],[3,4],[4,4],[5,4],
  [0,5],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],
  [1,6],[2,6],[3,6],[4,6],[5,6],
  [0,7],[1,7],[2,7],[3,7],[4,7],[5,7],[6,7],
  [2,8],[3,8],[4,8],
  [2,9],[3,9],[4,9],
  [2,10],[3,10],[4,10],
  [3,11],[3,12],
];

// 5 wide × 10 tall
const MED: [number, number][] = [
  [2,0],
  [1,1],[2,1],[3,1],
  [0,2],[1,2],[2,2],[3,2],[4,2],
  [1,3],[2,3],[3,3],
  [0,4],[1,4],[2,4],[3,4],[4,4],
  [1,5],[2,5],[3,5],
  [1,6],[2,6],[3,6],
  [2,7],[2,8],[2,9],
];

// 7 wide × 8 tall
const SHORT: [number, number][] = [
  [3,0],
  [2,1],[3,1],[4,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],
  [0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],
  [1,4],[2,4],[3,4],[4,4],[5,4],
  [0,5],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[3,7],
];

// Canoe side-view  15 wide × 6 tall
const CANOE_PX: [number, number][] = [
  [6,0],[7,0],[8,0],
  [7,1],
  [3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],
  [2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],[12,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[10,4],[11,4],[12,4],
  [3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5],[10,5],[11,5],
];

// Row count per type (for bottom-align: y = row - numRows)
const NR = { tall: 13, med: 10, short: 8 } as const;
type TType = keyof typeof NR;
const SH: Record<TType, [number,number][]> = { tall: TALL, med: MED, short: SHORT };

// Treeline placements [type, leftX, pixelScale] in 1440-unit viewBox
const TREES: [TType, number, number][] = [
  ['tall',   0,   9],['med',   56,  7],['short', 100, 7],
  ['tall',  138,  8],['med',  192,  7],['tall',  232, 10],
  ['short', 308,  6],['med',  342,  8],['tall',  390,  9],
  ['short', 462,  7],['med',  500,  7],['tall',  548, 10],
  ['short', 626,  6],['med',  660,  7],['tall',  708,  9],
  ['med',   768,  8],['tall', 816, 10],['short', 892,  7],
  ['med',   928,  7],['tall', 975,  9],['short',1046,  6],
  ['med',  1078,  8],['tall',1128,  8],['short',1198,  7],
  ['med',  1232,  7],['tall',1280,  9],['short',1352,  6],
  ['med',  1385,  7],
];

const BASE_Y = 590; // treeline bottom in 900-unit viewport height
const W = 1440, H = 900;

// Stars [xPct, yPct, r]
const STARS: [number, number, number][] = [
  [3.2,2.1,1.5],[8.7,5.4,1.0],[15.3,1.8,2.0],[22.1,7.2,0.8],[28.6,3.5,1.2],
  [35.9,6.8,1.8],[42.3,2.4,1.0],[48.8,8.1,1.5],[55.2,4.7,0.7],[61.7,1.3,2.2],
  [68.4,7.9,1.0],[74.9,3.1,1.6],[81.3,6.4,0.9],[87.8,2.8,1.8],[93.5,8.5,1.1],
  [96.7,4.2,0.7],[5.8,12.3,0.6],[11.4,15.7,1.4],[18.9,11.2,1.0],[25.4,18.6,0.8],
  [32.7,13.9,2.0],[39.2,16.4,0.7],[45.8,10.8,1.3],[52.3,19.2,1.0],[58.9,14.6,1.7],
  [65.4,11.3,0.9],[71.9,17.8,1.2],[78.5,12.1,0.6],[85.1,16.5,1.5],[91.6,10.4,1.0],
  [4.3,22.1,0.8],[9.8,25.6,1.6],[16.2,28.9,0.7],[23.7,23.4,1.1],[30.1,27.8,0.9],
  [37.6,21.3,1.8],[44.2,29.5,0.6],[50.7,24.7,1.3],[57.3,27.1,1.0],[63.8,22.6,1.5],
  [70.4,28.3,0.8],[76.9,23.9,1.2],[83.4,26.7,0.7],[89.9,21.4,1.4],[2.1,33.2,0.9],
  [7.6,36.8,1.1],[14.3,31.6,0.6],[20.8,38.4,1.7],[27.3,32.9,0.8],[33.9,37.5,1.0],
  [40.4,31.3,1.4],[47.0,39.8,0.7],[53.5,33.6,1.2],[60.1,36.1,0.9],[66.6,32.7,1.6],
  [73.2,38.9,0.8],[79.7,34.4,1.1],[86.3,37.2,0.6],[92.8,31.8,1.5],[19.4,44.1,0.8],
  [38.6,46.7,0.6],[57.8,43.5,0.9],[76.9,47.2,0.7],[12.1,50.3,0.5],[44.8,52.8,0.6],
  [67.3,49.1,0.7],[88.5,51.4,0.5],
];

// Big Dipper [xPct, yPct] + connecting segments
const DIPPER: [number, number][] = [
  [8.5,7.5],[10.2,10.8],[13.1,9.6],[11.4,6.3],[14.8,4.5],[17.9,3.4],[21.5,1.8],
];
const DSEGS: [number, number][] = [[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]];

// Topographic contour lines (topo map / pen & ink style)
const TOPO = [
  "M-20,440 C200,418 400,458 600,436 C800,414 1000,452 1200,440 C1320,434 1400,448 1460,440",
  "M-20,468 C150,450 350,482 550,465 C750,448 950,478 1150,467 C1280,460 1390,473 1460,466",
  "M-20,490 C180,474 380,502 580,490 C780,478 980,504 1180,492 C1300,486 1400,497 1460,492",
  "M-20,508 C160,495 360,518 560,508 C760,498 960,520 1160,510 C1290,504 1400,514 1460,510",
];

// Water ripple y-offsets from BASE_Y
const RIPPLES = [0, 8, 16, 24, 32, 40, 50, 62];

// Pen & ink hatch lines (pre-computed)
const LH = Array.from({ length: 40 }, (_, i) => ({ x1: -80 + i*8, x2: i*8 - 20 }));
const RH = Array.from({ length: 40 }, (_, i) => ({ x1: 1270 + i*8, x2: 1300 + i*8 }));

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
          {/* Reusable tree shapes (1-unit dots, bottom edge at y=0) */}
          {(["tall", "med", "short"] as TType[]).map((id) => (
            <g key={id} id={`t${id}`}>
              {SH[id].map(([c, r], i) => (
                <circle key={i}
                  cx={c + 0.5} cy={r - NR[id] + 0.5}
                  r={dotR(c, r)}
                />
              ))}
            </g>
          ))}

          {/* Canoe (1-unit dots, top-left origin) */}
          <g id="canoe">
            {CANOE_PX.map(([c, r], i) => (
              <circle key={i}
                cx={c + 0.5} cy={r + 0.5}
                r={dotR(c, r)}
              />
            ))}
          </g>

          {/* Stipple dot pattern — granite / rocky shore texture */}
          <pattern id="stipple" x="0" y="0" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="0.7" fill="#2a6b4a" />
            <circle cx="6"   cy="4.5" r="0.5" fill="#2a6b4a" />
            <circle cx="3"   cy="7.5" r="0.6" fill="#2a6b4a" />
          </pattern>

          {/* Clip paths for cliff face hatching */}
          <clipPath id="cL">
            <path d="M-10,920 L-10,640 L60,622 L90,600 L130,615 L165,920 Z" />
          </clipPath>
          <clipPath id="cR">
            <path d="M1450,920 L1450,648 L1375,630 L1348,608 L1308,622 L1275,920 Z" />
          </clipPath>

          {/* Clip reflection to water surface band */}
          <clipPath id="ref">
            <rect x="0" y={BASE_Y} width={W} height="88" />
          </clipPath>

          {/* Sky radial glow */}
          <radialGradient id="sky" cx={W / 2} cy="0" r="950" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#122018" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#070c09" stopOpacity="0" />
          </radialGradient>

          {/* Lake water gradient */}
          <linearGradient id="watergrad" x1="0" y1={BASE_Y} x2="0" y2={BASE_Y + 130}
            gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#0a1f28" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#070c09" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sky glow (radial gradient wash) */}
        <rect x="0" y="0" width={W} height={BASE_Y + 60} fill="url(#sky)" />

        {/* Stars — dot art */}
        <g fill="#8ab5c2">
          {STARS.map(([xp, yp, r], i) => (
            <circle key={i}
              cx={xp * W / 100}
              cy={yp * H / 100}
              r={r}
              opacity={0.25 + r * 0.15}
            />
          ))}
        </g>

        {/* Big Dipper — dot + pen-ink dashed segments */}
        <g>
          {DSEGS.map(([a, b], i) => (
            <line key={i}
              x1={DIPPER[a][0] * W / 100} y1={DIPPER[a][1] * H / 100}
              x2={DIPPER[b][0] * W / 100} y2={DIPPER[b][1] * H / 100}
              stroke="#8ab5c2" strokeWidth="0.5" strokeDasharray="3 3" opacity="0.3"
            />
          ))}
          {DIPPER.map(([x, y], i) => (
            <circle key={i}
              cx={x * W / 100} cy={y * H / 100}
              r={i === 0 || i === 6 ? 2.8 : 1.8}
              fill="#c0d8e8" opacity="0.65"
            />
          ))}
        </g>

        {/* Topographic contour lines — pen & ink style */}
        <g fill="none" stroke="#2a6b4a" strokeWidth="0.9" opacity="0.12">
          {TOPO.map((d, i) => <path key={i} d={d} />)}
        </g>

        {/* Lake Superior water tint */}
        <rect x="0" y={BASE_Y} width={W} height="140" fill="url(#watergrad)" />

        {/* Treeline — pixel art spruces */}
        <g fill="#0d1f14" opacity="0.92">
          {TREES.map(([type, bx, ps], i) => (
            <use key={i}
              href={`#t${type}`}
              transform={`translate(${bx},${BASE_Y}) scale(${ps})`}
            />
          ))}
        </g>

        {/* Treeline water reflection (flipped, faded, clipped) */}
        <g fill="#0d2018" opacity="0.22"
          clipPath="url(#ref)"
          transform={`translate(0,${2 * BASE_Y}) scale(1,-1)`}
        >
          {TREES.map(([type, bx, ps], i) => (
            <use key={i}
              href={`#t${type}`}
              transform={`translate(${bx},${BASE_Y}) scale(${ps})`}
            />
          ))}
        </g>

        {/* Water ripples — pen & ink horizontal strokes */}
        {RIPPLES.map((off, i) => {
          const y = BASE_Y + off;
          return (
            <path key={i}
              d={`M0,${y} Q360,${y - 2} 720,${y} Q1080,${y + 2} 1440,${y}`}
              fill="none" stroke="#1e4535" strokeWidth="0.9"
              opacity={Math.max(0.02, 0.14 - i * 0.015)}
            />
          );
        })}

        {/* Canoe — pixel art, floating at water surface */}
        <use
          href="#canoe"
          fill="#2a6b4a"
          opacity="0.55"
          transform={`translate(652,${BASE_Y - 6 * 4}) scale(4)`}
        />

        {/* Stipple texture — granite shore, left and right margins */}
        <rect x="0"    y={BASE_Y - 25} width="145" height="260" fill="url(#stipple)" opacity="0.2" />
        <rect x="1295" y={BASE_Y - 25} width="145" height="260" fill="url(#stipple)" opacity="0.2" />

        {/* Cliff outlines — pen & ink */}
        <path d="M-10,920 L-10,640 L60,622 L90,600 L130,615 L165,920 Z"
          fill="none" stroke="#2a6b4a" strokeWidth="0.9" opacity="0.22" />
        <path d="M1450,920 L1450,648 L1375,630 L1348,608 L1308,622 L1275,920 Z"
          fill="none" stroke="#2a6b4a" strokeWidth="0.9" opacity="0.22" />

        {/* Cliff hatching — pen & ink diagonal strokes */}
        <g clipPath="url(#cL)" opacity="0.1">
          {LH.map((h, i) => (
            <line key={i} x1={h.x1} y1="588" x2={h.x2} y2="920"
              stroke="#3d9068" strokeWidth="0.6" />
          ))}
        </g>
        <g clipPath="url(#cR)" opacity="0.1">
          {RH.map((h, i) => (
            <line key={i} x1={h.x1} y1="588" x2={h.x2} y2="920"
              stroke="#3d9068" strokeWidth="0.6" />
          ))}
        </g>

      </svg>
    </div>
  );
}
