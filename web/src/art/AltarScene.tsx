import type { ReactNode } from "react";
import type { Backdrop, Buddha, Flower } from "../data/buddha";
import { BuddhaFigure } from "./BuddhaFigure";

export type Offerings = {
  candles: boolean;
  /** How much of the incense is left, from 1 (just lit) to 0 (none burning). */
  incense: number;
  flowers: "none" | "fresh" | "faded";
  water: boolean;
  fruit: boolean;
  /** A written prayer is kept on the altar. */
  prayer: boolean;
};

type Props = { buddha: Buddha; offerings: Offerings; label: string; bowing?: boolean; className?: string };

// The Buddha sits highest and in the centre; every offering is placed below.
// The room is drawn well past the 400 by 470 frame on all sides, so the picture
// fills a space of any shape while the altar itself is always shown whole.
export function AltarScene({ buddha, offerings, label, bowing = false, className }: Props) {
  const o = offerings;
  return (
    <svg viewBox="0 0 400 470" role="img" aria-label={label} className={className}>
      <defs>
        <radialGradient id="candleglow">
          <stop offset="0" stopColor="var(--flame-soft)" stopOpacity="0.75" />
          <stop offset="1" stopColor="var(--flame-soft)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--wood-light)" />
          <stop offset="1" stopColor="var(--wood-dark)" />
        </linearGradient>
        <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--cloth)" />
          <stop offset="1" stopColor="var(--cloth-dark)" />
        </linearGradient>
        <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--brass-dark)" />
          <stop offset="0.35" stopColor="var(--brass-light)" />
          <stop offset="1" stopColor="var(--brass-dark)" />
        </linearGradient>
        <linearGradient id="smoke" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--smoke)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--smoke)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <BackdropArt kind={buddha.backdrop} />
      {o.candles && <rect {...ROOM} fill="var(--flame-soft)" opacity="0.07" />}

      {/* Raised stand for the Buddha */}
      <path d="M62 330 H338 L346 344 H54 Z" fill="url(#wood)" />
      <path d="M66 344 H334 V400 H66 Z" fill="url(#cloth)" />
      <path d="M66 344 H334 V352 H66 Z" fill="var(--gilt)" opacity="0.85" />
      <path d="M66 392 H334" stroke="var(--gilt)" strokeWidth="1.6" opacity="0.7" />

      <g transform="translate(200 201) scale(0.615)">
        <BuddhaFigure buddha={buddha} />
      </g>

      {/* Offering table */}
      <path d="M-800 396 H1200 V420 H-800 Z" fill="var(--wood-light)" />
      <path d="M-800 420 H1200 V432 H-800 Z" fill="var(--wood-dark)" />
      <path d="M-800 432 H1200 V470 H-800 Z" fill="url(#cloth)" />
      <path d="M-800 469 H1200 V1000 H-800 Z" fill="var(--cloth-dark)" />
      <path d="M-800 440 H1200" stroke="var(--gilt)" strokeWidth="1.6" opacity="0.7" />
      {Array.from({ length: 25 }, (_, i) => 40 + 80 * (i - 10)).map((x) => (
        <path key={x} d={`M${x} 447 c-5 3 -9 6 -9 10 c5 1 7 -1 9 -4 c2 3 4 5 9 4 c0 -4 -4 -7 -9 -10 Z`} fill="var(--gilt)" opacity="0.6" />
      ))}

      <Vase x={46} state={o.flowers} flower={buddha.flower} />
      <Vase x={354} state={o.flowers} flower={buddha.flower} />
      <Candle x={102} lit={o.candles} />
      <Candle x={298} lit={o.candles} />
      <Incense left={o.incense} />
      <WaterBowl full={o.water} />
      <FruitPlate full={o.fruit} />
      {o.prayer && (
        <g transform="translate(-126 -13)">
          <path d="M184 426 L214 422 L218 430 L188 435 Z" fill="var(--paper-slip)" stroke="var(--wood-dark)" strokeWidth="0.8" />
          <path d="M191 428 L210 425.5 M193 431.5 L206 429.6" stroke="var(--wood-dark)" strokeWidth="0.8" opacity="0.6" />
        </g>
      )}

      {/* The room dims while bowing. */}
      <rect {...ROOM} fill="var(--night-deep)" opacity={bowing ? 0.4 : 0} className="transition-opacity duration-1000" />
    </svg>
  );
}

const ROOM = { x: -800, y: -500, width: 2000, height: 1500 };

/** Repeats a strip of the room to both sides, mirrored. The strips overlap a little, and each holds
    one colour only: with several, the lower ones show through as a line where the strips meet. */
function Wide({ id, children }: { id: string; children: ReactNode }) {
  return (
    <g>
      <clipPath id={`${id}-clip`}><rect width="400" height="470" /></clipPath>
      <g id={id} clipPath={`url(#${id}-clip)`}>{children}</g>
      <use href={`#${id}`} transform="translate(1 0) scale(-1 1)" />
      <use href={`#${id}`} transform="translate(799 0) scale(-1 1)" />
      <use href={`#${id}`} transform="translate(-798 0)" />
      <use href={`#${id}`} transform="translate(798 0)" />
    </g>
  );
}

function BackdropArt({ kind }: { kind: Backdrop }) {
  if (kind === "tree") {
    return (
      <g>
        <rect {...ROOM} fill="var(--sky-warm)" />
        <circle cx="200" cy="130" r="170" fill="var(--sky-glow)" opacity="0.6" />
        <Wide id="tree-hill"><path d="M0 330 C90 300 310 300 400 330 V470 H0 Z" fill="var(--hill-near)" /></Wide>
        <path d="M168 340 C182 260 176 180 150 90 L250 90 C224 180 218 260 232 340 C250 356 150 356 168 340 Z" fill="var(--bark)" />
        <rect x="-800" y="-500" width="2000" height="501" fill="var(--leaf-dark)" />
        <Wide id="tree-crown">
          <g fill="var(--leaf-dark)">
            <ellipse cx="200" cy="26" rx="250" ry="84" />
            <ellipse cx="40" cy="70" rx="86" ry="46" />
            <ellipse cx="360" cy="70" rx="86" ry="46" />
          </g>
        </Wide>
        <Wide id="tree-leaves">
          {LEAVES.map(([x, y, r]) => (
            <path key={`${x}-${y}`} d="M0 -10 C10 -12 14 0 0 12 L0 20 L0 12 C-14 0 -10 -12 0 -10 Z" transform={`translate(${x} ${y}) rotate(${r})`} fill="var(--leaf)" stroke="var(--leaf-dark)" strokeWidth="0.8" />
          ))}
        </Wide>
      </g>
    );
  }
  if (kind === "mountain") {
    return (
      <g>
        <rect {...ROOM} fill="var(--mist)" />
        <circle cx="306" cy="78" r="26" fill="var(--sun)" opacity="0.8" />
        <Wide id="hills-1"><path d="M0 190 L56 120 L96 164 L150 84 L214 170 L262 116 L326 186 L368 146 L400 178 V470 H0 Z" fill="var(--hill-far)" /></Wide>
        <Wide id="hills-2"><path d="M0 226 C60 196 110 232 168 206 C230 180 290 232 400 200 V470 H0 Z" fill="color-mix(in srgb, var(--mist) 75%, var(--hill-far))" /></Wide>
        <Wide id="hills-3"><path d="M0 280 C50 236 104 250 150 274 C220 236 300 232 400 288 V470 H0 Z" fill="var(--hill-mid)" /></Wide>
        <Wide id="hills-4"><path d="M0 316 C100 290 300 292 400 318 V470 H0 Z" fill="var(--hill-near)" /></Wide>
      </g>
    );
  }
  if (kind === "night") {
    return (
      <g>
        <rect {...ROOM} fill="var(--night)" />
        <circle cx="200" cy="124" r="118" fill="var(--moon)" opacity="0.14" />
        <circle cx="200" cy="124" r="92" fill="var(--moon)" opacity="0.92" />
        <Wide id="night-sky">
          {STARS.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="var(--moon)" opacity="0.8" />
          ))}
          <path d="M0 300 C70 256 130 276 190 290 C260 262 330 250 400 296 V470 H0 Z" fill="var(--night-hill)" />
        </Wide>
      </g>
    );
  }
  return (
    <g>
      <rect {...ROOM} fill="var(--wall)" />
      <circle cx="200" cy="140" r="190" fill="var(--wall-glow)" opacity="0.55" />
      <Wide id="hall">
        {/* Lattice panels */}
        <g stroke="var(--wall-line)" strokeWidth="2" fill="none" opacity="0.55">
          {[52, 74, 96].map((x) => <path key={x} d={`M${x} 46 V340 M${400 - x} 46 V340`} />)}
          {[80, 130, 180, 230, 280].map((y) => <path key={y} d={`M36 ${y} H112 M288 ${y} H364`} />)}
        </g>
        {[4, 368].map((x) => (
          <g key={x}>
            <rect x={x} y="37" width="28" height="360" fill="var(--pillar)" />
            <rect x={x + 5} y="37" width="4" height="360" fill="var(--pillar-light)" opacity="0.6" />
            <rect x={x - 3} y="37" width="34" height="9" fill="var(--gilt)" opacity="0.8" />
          </g>
        ))}
      </Wide>
      <path d="M-800 -500 H1200 V30 H-800 Z" fill="var(--wood-dark)" />
      <path d="M-800 30 H1200 V37 H-800 Z" fill="var(--gilt)" opacity="0.8" />
    </g>
  );
}

const LEAVES: [number, number, number][] = [
  [18, 60, 20], [52, 92, -12], [84, 66, 8], [112, 96, 24], [30, 118, 6], [74, 122, -18], [140, 58, -8], [262, 58, 10], [288, 96, -22],
  [318, 66, -6], [350, 92, 14], [384, 62, -18], [370, 120, -8], [326, 124, 18], [168, 34, 12], [232, 34, -12], [104, 34, -20], [298, 34, 18], [8, 146, 14], [392, 148, -14],
];
const STARS: [number, number, number][] = [
  [30, 40, 1.4], [70, 96, 1], [48, 176, 1.3], [92, 24, 1.1], [22, 238, 1], [350, 34, 1.3], [374, 110, 1.1], [332, 172, 1], [382, 214, 1.4], [308, 22, 1], [84, 224, 1],
];

function Candle({ x, lit }: { x: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} 408)`}>
      {lit && <circle cx="0" cy="-54" r="46" fill="url(#candleglow)" className="motion-safe:animate-glow" />}
      <path d="M-13 4 C-13 -2 13 -2 13 4 L9 8 H-9 Z" fill="url(#brass)" />
      <path d="M-3 -10 H3 V0 H-3 Z" fill="url(#brass)" />
      <path d="M-10 -14 H10 L6 -8 H-6 Z" fill="url(#brass)" />
      <path d="M-5.5 -44 C-5.5 -46 5.5 -46 5.5 -44 V-14 H-5.5 Z" fill="var(--wax)" />
      <path d="M0 -45 V-50" stroke="var(--wood-dark)" strokeWidth="1.4" />
      {lit && (
        <g transform="translate(0 -49)">
          <g className="origin-bottom [transform-box:fill-box] motion-safe:animate-flicker">
            <path d="M0 2 C-7 -2 -5 -10 0 -19 C5 -10 7 -2 0 2 Z" fill="var(--flame)" />
            <path d="M0 1 C-3 -1 -3 -5 0 -10 C3 -5 3 -1 0 1 Z" fill="var(--flame-core)" />
          </g>
        </g>
      )}
    </g>
  );
}

function Incense({ left }: { left: number }) {
  const burning = left > 0;
  const top = -(16 + 34 * left);
  return (
    <g transform="translate(200 410)">
      {burning &&
        [[-8, -5], [0, 0], [8, 5]].map(([x, lean]) => (
          <g key={x}>
            <path d={`M${x} -12 L${x! + lean! * (-top / 50)} ${top}`} stroke="var(--incense)" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx={x! + lean! * (-top / 50)} cy={top} r="1.9" fill="var(--ember)" className="motion-safe:animate-glow" />
          </g>
        ))}
      {burning && (
        <g fill="none" stroke="url(#smoke)" strokeLinecap="round" transform={`translate(0 ${top})`}>
          <path d="M-13 -2 C-22 -22 -4 -36 -15 -58 C-24 -78 -8 -92 -16 -114" strokeWidth="3" className="motion-safe:animate-smoke" />
          <path d="M0 -2 C9 -26 -9 -44 3 -70 C12 -92 -5 -108 4 -134" strokeWidth="3.6" className="motion-safe:animate-smoke [animation-delay:-3s]" />
          <path d="M13 -2 C22 -20 6 -38 17 -58 C25 -76 10 -94 18 -112" strokeWidth="3" className="motion-safe:animate-smoke [animation-delay:-5s]" />
        </g>
      )}
      <path d="M-24 -12 C-26 6 -14 10 -10 10 H10 C14 10 26 6 24 -12 Z" fill="url(#brass)" />
      <path d="M-27 -15 H27 V-10 H-27 Z" fill="url(#brass)" />
      <path d="M-12 10 l-3 6 M12 10 l3 6" stroke="var(--brass-dark)" strokeWidth="4" strokeLinecap="round" />
      <path d="M-14 -4 C-6 1 6 1 14 -4" stroke="var(--brass-dark)" strokeWidth="1.4" fill="none" />
    </g>
  );
}

function Vase({ x, state, flower }: { x: number; state: Offerings["flowers"]; flower: Flower }) {
  const stems: [number, number, number][] = [[-15, -62, -16], [14, -58, 16], [0, -80, 0]];
  const faded = state === "faded";
  return (
    <g transform={`translate(${x} 412)`}>
      {state !== "none" &&
        stems.map(([sx, sy, r]) => (
          <g key={sx} data-flower={faded ? "faded" : flower}>
            <path d={`M0 -26 C${sx * 0.2} -40 ${sx} ${sy + 24} ${sx} ${sy + 4}`} stroke={faded ? "var(--petal-line)" : "var(--leaf)"} strokeWidth="2.2" fill="none" />
            <g transform={`translate(${sx} ${sy}) rotate(${faded ? r * 4 + 12 : r}) scale(${faded ? 0.88 : 1})`}>
              {flower === "gold" ? <Mum /> : <Lotus />}
            </g>
          </g>
        ))}
      <path d="M-8 -30 C-8 -20 -17 -16 -16 -4 C-15 6 -8 8 -7 10 H7 C8 8 15 6 16 -4 C17 -16 8 -20 8 -30 Z" fill="var(--porcelain)" stroke="var(--porcelain-line)" strokeWidth="1" />
      <path d="M-10 -31 H10 V-28 H-10 Z" fill="var(--porcelain)" stroke="var(--porcelain-line)" strokeWidth="1" />
      <path d="M-13 -10 C-6 -6 6 -6 13 -10 M-13 0 C-6 4 6 4 13 0" stroke="var(--porcelain-line)" strokeWidth="1.3" fill="none" />
    </g>
  );
}

function Lotus() {
  return (
    <g stroke="var(--petal-line)" strokeWidth="0.9">
      <path d="M0 6 C-22 4 -22 -8 -20 -12 C-10 -12 -4 -4 0 6 Z" fill="var(--petal)" />
      <path d="M0 6 C22 4 22 -8 20 -12 C10 -12 4 -4 0 6 Z" fill="var(--petal)" />
      <path d="M0 6 C-14 0 -15 -14 -11 -20 C-4 -16 0 -6 0 6 Z" fill="var(--petal-light)" />
      <path d="M0 6 C14 0 15 -14 11 -20 C4 -16 0 -6 0 6 Z" fill="var(--petal-light)" />
      <path d="M0 6 C-9 -4 -8 -18 0 -24 C8 -18 9 -4 0 6 Z" fill="var(--petal)" />
    </g>
  );
}

function Mum() {
  return (
    <g transform="translate(0 -6)" stroke="var(--petal-line)" strokeWidth="0.6">
      {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((a) => (
        <ellipse key={a} cx="0" cy="-10" rx="3" ry="7.5" transform={`rotate(${a})`} fill="var(--petal)" />
      ))}
      {[12, 57, 102, 147, 192, 237, 282, 327].map((a) => (
        <ellipse key={a} cx="0" cy="-5.5" rx="2.6" ry="5" transform={`rotate(${a})`} fill="var(--petal-light)" />
      ))}
    </g>
  );
}

function WaterBowl({ full }: { full: boolean }) {
  return (
    <g transform="translate(150 416)">
      <path d="M-15 -11 C-14 1 -6 4 0 4 C6 4 14 1 15 -11 Z" fill="var(--porcelain)" stroke="var(--porcelain-line)" strokeWidth="1" />
      <ellipse cx="0" cy="-11" rx="15" ry="3.6" fill={full ? "var(--water)" : "var(--porcelain-in)"} stroke="var(--porcelain-line)" strokeWidth="1" />
      {full && <path d="M-7 -11.5 C-3 -13 2 -13 5 -12" stroke="var(--porcelain)" strokeWidth="1" fill="none" />}
    </g>
  );
}

function FruitPlate({ full }: { full: boolean }) {
  return (
    <g transform="translate(250 416)">
      {full && (
        <g stroke="var(--fruit-line)" strokeWidth="0.8">
          <circle cx="-9" cy="-11" r="7" fill="var(--fruit)" />
          <circle cx="9" cy="-11" r="7" fill="var(--fruit)" />
          <circle cx="0" cy="-11" r="7.5" fill="var(--fruit)" />
          <circle cx="0" cy="-21" r="7" fill="var(--fruit)" />
          <path d="M0 -28 C2 -33 8 -33 9 -30 C6 -27 3 -27 0 -28 Z" fill="var(--leaf)" />
        </g>
      )}
      <path d="M-19 -6 H19 C17 0 8 1 6 1 V4 H-6 V1 C-8 1 -17 0 -19 -6 Z" fill="var(--porcelain)" stroke="var(--porcelain-line)" strokeWidth="1" />
    </g>
  );
}
