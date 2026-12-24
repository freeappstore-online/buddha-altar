import { useId } from "react";
import type { Buddha } from "../data/buddha";

// An original drawing of a seated Buddha, built from the choices on the
// My Buddha screen. Colours come from the --fig-* tokens that data-material
// sets in index.css. Drawn around x = 0: crown near y = -210, seat at y = 150,
// foot of the pedestal at y = 214.

const LINE = "var(--fig-line)";
const mirror = "scale(-1 1)";

export function BuddhaFigure({ buddha }: { buddha: Buddha }) {
  const id = useId().replace(/:/g, "");
  const skin = `url(#${id}skin)`;
  const robe = `url(#${id}robe)`;
  const seat = `url(#${id}seat)`;
  const covered = buddha.robe === "covered";

  return (
    <g data-material={buddha.material} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${id}skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--fig-light)" />
          <stop offset="0.55" stopColor="var(--fig-base)" />
          <stop offset="1" stopColor="var(--fig-shade)" />
        </linearGradient>
        <linearGradient id={`${id}robe`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--robe-light)" />
          <stop offset="0.5" stopColor="var(--robe-base)" />
          <stop offset="1" stopColor="var(--robe-shade)" />
        </linearGradient>
        <linearGradient id={`${id}seat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--fig-light)" />
          <stop offset="1" stopColor="var(--fig-shade)" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="var(--halo)" stopOpacity="0.75" />
          <stop offset="0.7" stopColor="var(--halo)" stopOpacity="0.32" />
          <stop offset="1" stopColor="var(--halo)" stopOpacity="0.12" />
        </radialGradient>
      </defs>

      <Halo kind={buddha.halo} fill={`url(#${id}glow)`} />
      {buddha.seat === "lotus" ? <LotusSeat fill={seat} /> : <PlinthSeat fill={seat} />}

      {/* Neck and torso */}
      <path d="M-19 -86 C-19 -64 -28 -55 -46 -51 C-78 -46 -92 -34 -90 -10 C-86 24 -64 44 -62 92 L62 92 C64 44 86 24 90 -10 C92 -34 78 -46 46 -51 C28 -55 19 -64 19 -86 Z" fill={skin} stroke={LINE} strokeWidth="1.8" />
      <path d="M-15 -68 Q0 -62 15 -68 M-17 -60 Q0 -53 17 -60" fill="none" stroke={LINE} strokeWidth="1.2" opacity="0.6" />

      {covered ? <CoveredRobe fill={robe} /> : <OpenRobe fill={robe} />}
      <Legs robe={robe} skin={skin} />

      {/* His left arm, on the viewer's right, rests in the lap in every gesture. */}
      <g transform={mirror}>
        <LapArm fill={robe} />
      </g>
      <RightArm gesture={buddha.gesture} fill={covered ? robe : skin} skin={skin} cuff={covered} />
      <LapHands both={buddha.gesture === "meditation"} fill={skin} bowl={buddha.bowl} />

      <Head form={buddha.form} fill={skin} />
    </g>
  );
}

function Halo({ kind, fill }: { kind: Buddha["halo"]; fill: string }) {
  if (kind === "none") return null;
  const edge = { fill: "none", stroke: "var(--halo)", strokeWidth: 2.4 };
  if (kind === "flames") {
    return (
      <g>
        {FLAMES.map((f) => (
          <path key={`${f.x},${f.y}`} d="M-8 3 C-12 -8 -7 -18 1 -29 C1 -19 11 -12 8 3 Z" transform={`translate(${f.x} ${f.y}) rotate(${f.r}) scale(${f.s})`} fill="var(--halo)" fillOpacity="0.55" stroke="var(--halo)" strokeWidth="1.2" />
        ))}
        <path d={MANDORLA} fill={fill} />
        <path d={MANDORLA} {...edge} />
        <circle cx="0" cy="-126" r="76" {...edge} strokeWidth="1.6" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="0" cy="22" rx="158" ry="152" fill={fill} />
      <ellipse cx="0" cy="22" rx="158" ry="152" {...edge} />
      <circle cx="0" cy="-126" r="88" fill={fill} />
      <circle cx="0" cy="-126" r="88" {...edge} />
      <circle cx="0" cy="-126" r="80" {...edge} strokeWidth="1" />
      {kind === "rays" &&
        RAYS.map((a) => (
          <path key={a} d={a % 20 === 0 ? "M-3.4 -94 L0 -122 L3.4 -94 Z" : "M-2.4 -94 L0 -109 L2.4 -94 Z"} transform={`translate(0 -126) rotate(${a})`} fill="var(--halo)" />
        ))}
    </g>
  );
}

const RAYS = Array.from({ length: 25 }, (_, i) => -120 + i * 10);

const MANDORLA = "M0 -238 C54 -206 128 -128 138 -28 C146 58 122 112 96 150 L-96 150 C-122 112 -146 58 -138 -28 C-128 -128 -54 -206 0 -238 Z";

// Small flames set along the edge of the pointed halo, leaning outward.
const FLAMES = (() => {
  const curves: [number, number][][] = [
    [[0, -238], [54, -206], [128, -128], [138, -28]],
    [[138, -28], [146, 58], [122, 112], [96, 150]],
  ];
  const right = curves.flatMap((c, n) =>
    (n === 0 ? [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.94] : [0.12, 0.3, 0.48, 0.66]).map((t) => {
      const u = 1 - t;
      const at = (i: 0 | 1) => u ** 3 * c[0]![i] + 3 * u * u * t * c[1]![i] + 3 * u * t * t * c[2]![i] + t ** 3 * c[3]![i];
      return { x: Math.round(at(0)), y: Math.round(at(1)), r: n === 0 ? 12 + t * 22 : 34, s: n === 0 ? 1 : 0.92 - t * 0.2 };
    }),
  );
  return [{ x: 0, y: -236, r: 0, s: 1.15 }, ...right, ...right.map((f) => ({ ...f, x: -f.x, r: -f.r }))];
})();

function LotusSeat({ fill }: { fill: string }) {
  const petal = "M0 0 C-20 -10 -24 -32 0 -48 C24 -32 20 -10 0 0 Z";
  const back = [-138, -104, -69, -35, 0, 35, 69, 104, 138];
  const front = [-122, -87, -52, -17, 17, 52, 87, 122];
  return (
    <g stroke={LINE} strokeWidth="1.5">
      <path d="M-128 200 C-128 192 128 192 128 200 L136 214 L-136 214 Z" fill={fill} />
      <path d="M-150 150 C-150 138 150 138 150 150 C146 178 120 196 96 200 L-96 200 C-120 196 -146 178 -150 150 Z" fill={fill} />
      {back.map((x) => (
        <path key={x} d={petal} transform={`translate(${x * 0.96} ${190 - Math.abs(x) * 0.07}) rotate(${x * 0.16}) scale(0.98 1)`} fill={fill} />
      ))}
      {front.map((x) => (
        <g key={x} transform={`translate(${x * 0.9} ${203 - Math.abs(x) * 0.05}) rotate(${x * 0.14}) scale(1.02 0.92)`}>
          <path d={petal} fill={fill} />
          <path d="M0 -6 C-10 -14 -12 -28 0 -38 C12 -28 10 -14 0 -6 Z" fill="none" strokeWidth="1" opacity="0.6" />
        </g>
      ))}
    </g>
  );
}

function PlinthSeat({ fill }: { fill: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.6">
      <path d="M-150 144 L150 144 L156 162 L-156 162 Z" fill={fill} />
      <path d="M-138 162 L138 162 L130 192 L-130 192 Z" fill={fill} />
      <path d="M-150 192 L150 192 L160 214 L-160 214 Z" fill={fill} />
      {[-96, -48, 0, 48, 96].map((x) => (
        <path key={x} d={`M${x} 168 L${x + 11} 177 L${x} 186 L${x - 11} 177 Z`} fill="none" strokeWidth="1.2" />
      ))}
    </g>
  );
}

function Legs({ robe, skin }: { robe: string; skin: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.8">
      {/* His left leg lies beneath. */}
      <path d="M-20 86 C40 72 112 74 140 98 C160 116 152 142 128 149 C80 158 10 154 -40 148 Z" fill={robe} />
      {/* The right shin rests on top, in half lotus. */}
      <path d="M20 86 C-40 72 -112 74 -140 98 C-162 118 -152 146 -122 150 C-70 154 0 142 66 126 C74 116 62 96 20 86 Z" fill={robe} />
      {/* Upturned sole of the right foot */}
      <path d="M40 113 C48 104 76 100 96 104 C104 106 106 114 100 119 C82 128 56 132 44 127 C36 124 35 118 40 113 Z" fill={skin} />
      {[[99, 104, 5], [103.5, 110, 3.8], [103.5, 115.5, 3.5], [101, 120.5, 3.2], [96.5, 124, 2.9]].map(([x, y, r]) => (
        <circle key={y} cx={x} cy={y} r={r} fill={skin} strokeWidth="1.2" />
      ))}
      <path d="M54 118 C64 114 78 113 88 114" fill="none" strokeWidth="1" opacity="0.5" />
      <g fill="none" strokeWidth="1.2" opacity="0.65">
        <path d="M-138 108 C-108 92 -60 92 -16 100" />
        <path d="M-144 122 C-110 104 -52 106 6 112" />
        <path d="M-140 136 C-100 120 -40 122 30 122" />
        <path d="M140 110 C128 100 112 96 100 96" />
        <path d="M146 124 C134 112 118 110 108 112" />
        <path d="M140 138 C120 126 96 132 74 138" />
      </g>
      {/* Hem of the robe spreading on the seat */}
      <path d="M-34 149 C-22 138 22 138 34 149 C24 158 12 155 0 159 C-12 155 -24 158 -34 149 Z" fill={robe} />
      <path d="M-14 147 L-8 155 M0 145 L0 157 M14 147 L8 155" fill="none" strokeWidth="1.1" opacity="0.7" />
    </g>
  );
}

function OpenRobe({ fill }: { fill: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.8">
      <path d="M30 -54 C52 -50 80 -46 90 -28 C92 10 64 44 62 94 L-62 94 C-62 66 -70 44 -78 26 C-44 14 4 -18 30 -54 Z" fill={fill} />
      <path d="M36 -53 C10 -12 -38 22 -75 35" fill="none" strokeWidth="1.3" opacity="0.75" />
      <g fill="none" strokeWidth="1.2" opacity="0.6">
        <path d="M48 -40 C30 8 -18 40 -66 56" />
        <path d="M58 -20 C42 26 0 58 -58 74" />
        <path d="M64 8 C54 44 26 68 -20 86" />
      </g>
      {/* Folded outer cloth over the left shoulder */}
      <path d="M44 -54 C58 -52 66 -50 70 -46 L64 44 L55 38 L46 46 L38 40 Z" fill={fill} />
      <path d="M54 -48 L49 38" fill="none" strokeWidth="1.1" opacity="0.6" />
    </g>
  );
}

function CoveredRobe({ fill }: { fill: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.8">
      <path d="M-34 -56 C-62 -50 -92 -46 -92 -14 C-88 24 -66 44 -62 94 L62 94 C66 44 88 24 92 -14 C92 -46 62 -50 34 -56 C36 -14 22 22 0 26 C-22 22 -36 -14 -34 -56 Z" fill={fill} />
      <path d="M-40 -53 C-42 -8 -26 32 0 36 C26 32 42 -8 40 -53" fill="none" strokeWidth="1.3" opacity="0.75" />
      <g fill="none" strokeWidth="1.2" opacity="0.6">
        <path d="M-54 -46 C-54 10 -30 50 0 54 C30 50 54 10 54 -46" />
        <path d="M-68 -36 C-66 24 -34 66 0 70 C34 66 66 24 68 -36" />
        <path d="M-76 -4 C-68 44 -36 80 0 84 C36 80 68 44 76 -4" />
      </g>
      {/* Inner garment, tied across the chest */}
      <path d="M-24 6 C-10 0 10 0 24 6 C18 18 10 24 0 26 C-10 24 -18 18 -24 6 Z" fill={fill} strokeWidth="1.3" />
    </g>
  );
}

/** An arm bent into the lap. Drawn for the viewer's left; mirrored for the right. */
function LapArm({ fill }: { fill: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.8">
      <path d="M-68 -46 C-94 -42 -108 -20 -116 18 C-124 52 -120 76 -100 90 C-80 100 -54 104 -34 102 L-30 86 C-56 82 -80 72 -84 54 C-84 32 -76 14 -72 0 Z" fill={fill} />
      <path d="M-104 24 C-110 48 -106 66 -92 76" fill="none" strokeWidth="1.1" opacity="0.5" />
    </g>
  );
}

function RightArm({ gesture, fill, skin, cuff }: { gesture: Buddha["gesture"]; fill: string; skin: string; cuff: boolean }) {
  if (gesture === "meditation") return <LapArm fill={fill} />;
  if (gesture === "earth") {
    return (
      <g stroke={LINE} strokeWidth="1.8">
        {/* Hand laid over the knee, fingers toward the earth */}
        <g transform="translate(-112 92) rotate(5)">
          <path d="M-12 -8 C-15 8 -14 20 -11 28 L12 28 C15 18 13 4 10 -8 Z" fill={skin} />
          {[-9.5, -3.2, 3.2, 9.4].map((x, i) => (
            <rect key={x} x={x - 3.5} y={20} width="7" height={[24, 29, 27, 21][i]} rx="3.5" fill={skin} strokeWidth="1.3" />
          ))}
          <path d="M9 0 C18 6 19 18 16 27 C14 30 10 28 10 24 C10 16 10 10 6 6 Z" fill={skin} strokeWidth="1.3" />
        </g>
        <path d="M-68 -46 C-94 -42 -110 -20 -118 16 C-126 44 -128 66 -126 88 L-99 88 C-97 68 -88 48 -82 28 C-78 14 -74 6 -72 0 Z" fill={fill} />
        {cuff && <path d="M-132 84 C-118 92 -104 92 -94 84 L-93 74 C-104 80 -120 80 -131 74 Z" fill={fill} />}
      </g>
    );
  }
  return (
    <g stroke={LINE} strokeWidth="1.8">
      {/* Upper arm hangs to the elbow, then the forearm rises in front of it. */}
      <path d="M-68 -46 C-94 -42 -110 -20 -118 14 C-126 42 -132 62 -122 74 C-110 84 -92 74 -86 54 C-82 38 -78 14 -72 0 Z" fill={fill} />
      <RaisedHand teaching={gesture === "teaching"} skin={skin} />
      <path d="M-125 62 C-128 44 -124 22 -113 -2 L-85 0 C-82 24 -84 48 -96 68 C-106 80 -121 76 -125 62 Z" fill={cuff ? skin : fill} />
      {cuff && <path d="M-124 34 C-112 26 -96 26 -84 32 C-82 48 -86 60 -96 72 C-108 86 -124 82 -128 66 C-129 54 -128 44 -124 34 Z" fill={fill} />}
      {cuff && <path d="M-118 42 C-122 54 -120 66 -112 74 M-104 38 C-106 52 -104 62 -100 68" fill="none" strokeWidth="1.1" opacity="0.6" />}
    </g>
  );
}

/** The raised right hand, palm out, with the wrist at about (-99, 0). */
function RaisedHand({ teaching, skin }: { teaching: boolean; skin: string }) {
  return (
    <g transform="translate(-99 -2) scale(1.18)">
      {teaching ? (
        <g strokeWidth="1.3">
          {[-9.5, -3.2, 3.2].map((x, i) => (
            <rect key={x} x={x - 3.6} y={[-50, -56, -53][i]} width="7.2" height="32" rx="3.6" fill={skin} />
          ))}
          <path d="M-13 -26 C-14 -12 -11 0 -10 6 L11 6 C13 -4 14 -14 13 -26 Z" fill={skin} strokeWidth="1.8" />
          {/* Forefinger and thumb meeting in a circle */}
          <path d="M9 -25 C11 -39 26 -41 27 -28 C27 -18 21 -10 12 -6" fill="none" stroke={LINE} strokeWidth="9" />
          <path d="M9 -25 C11 -39 26 -41 27 -28 C27 -18 21 -10 12 -6" fill="none" stroke="var(--fig-base)" strokeWidth="6.4" />
        </g>
      ) : (
        <g strokeWidth="1.3">
          {[-9.8, -3.3, 3.3, 9.8].map((x, i) => (
            <rect key={x} x={x - 3.6} y={[-49, -55, -53, -46][i]} width="7.2" height="32" rx="3.6" fill={skin} />
          ))}
          <path d="M10 -8 C20 -14 24 -24 22 -31 C20 -35 15 -33 15 -28 C15 -22 12 -20 8 -18 Z" fill={skin} />
          <path d="M-13.5 -25 C-14 -12 -11 0 -10 6 L11 6 C13 -4 14 -14 13.5 -25 Z" fill={skin} strokeWidth="1.8" />
          <path d="M-9 -14 C-3 -10 5 -10 9 -15" fill="none" strokeWidth="1" opacity="0.6" />
        </g>
      )}
    </g>
  );
}

function LapHands({ both, fill, bowl }: { both: boolean; fill: string; bowl: boolean }) {
  return (
    <g stroke={LINE} strokeWidth="1.5">
      {/* The left hand, palm up */}
      <path d="M44 86 C28 88 4 92 -18 97 C-30 100 -30 108 -18 108 C4 110 30 108 46 101 Z" fill={fill} />
      <path d="M-22 102 C-8 100 8 98 20 98" fill="none" strokeWidth="1" opacity="0.6" />
      {both && (
        <>
          <path d="M-44 82 C-28 84 -4 88 18 92 C30 95 30 103 18 103 C-4 105 -30 104 -46 97 Z" fill={fill} />
          <path d="M22 98 C8 96 -8 94 -20 94" fill="none" strokeWidth="1" opacity="0.6" />
          {/* Thumbs just touching */}
          <path d="M-30 86 C-24 74 -10 72 0 75 C2 78 1 81 -2 81 C-12 80 -18 84 -22 90 Z" fill={fill} />
          <path d="M30 88 C24 74 10 72 0 75 C-2 78 -1 81 2 81 C12 80 18 84 22 91 Z" fill={fill} />
        </>
      )}
      {!both && !bowl && <path d="M34 90 C26 80 12 78 4 82 C2 85 4 88 8 87 C16 86 22 90 26 95 Z" fill={fill} />}
      {bowl && (
        <g>
          <path d="M-28 62 C-30 84 -18 97 0 97 C18 97 30 84 28 62 Z" fill="var(--bowl)" />
          <ellipse cx="0" cy="62" rx="28" ry="6.5" fill="var(--bowl-in)" />
        </g>
      )}
    </g>
  );
}

const CURLS: { x: number; y: number }[] = (() => {
  const out: { x: number; y: number }[] = [];
  for (let row = 0; row < 7; row++) {
    for (let col = -6; col <= 6; col++) out.push({ x: col * 8.2 + (row % 2 ? 4.1 : 0), y: -182 + row * 7.4 });
  }
  return out;
})();

function Head({ form, fill }: { form: Buddha["form"]; fill: string }) {
  const id = useId().replace(/:/g, "");
  const hair = "M-42 -124 C-50 -168 -28 -186 0 -186 C28 -186 50 -168 42 -124 C40 -144 26 -152 0 -157 C-26 -152 -40 -144 -42 -124 Z";
  const bump = form === "theravada" ? "M-21 -182 C-19 -204 19 -204 21 -182 Z" : "M-24 -180 C-24 -210 24 -210 24 -180 Z";
  return (
    <g stroke={LINE} strokeWidth="1.8">
      <clipPath id={`${id}hair`}>
        <path d={hair} />
        <path d={bump} />
      </clipPath>
      {/* Long earlobes */}
      {[1, -1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path d="M39 -134 C50 -140 54 -128 50 -114 C47 -102 49 -92 47 -82 C45 -74 38 -76 38 -84 C38 -98 37 -112 39 -134 Z" fill={fill} />
          <path d="M44 -128 C48 -122 44 -112 43 -104 M43.5 -92 L43 -84" fill="none" strokeWidth="1.1" opacity="0.7" />
        </g>
      ))}
      {form === "theravada" && (
        <path d="M0 -252 C5 -238 14 -230 12 -215 C11 -206 7 -201 0 -197 C-7 -201 -11 -206 -12 -215 C-14 -230 -5 -238 0 -252 Z M0 -236 C3 -226 6 -221 5 -213 C4 -208 2 -206 0 -204 C-2 -206 -4 -208 -5 -213 C-6 -221 -3 -226 0 -236 Z" fill={fill} strokeWidth="1.4" />
      )}
      {form === "tibetan" && (
        <g strokeWidth="1.4">
          <path d="M-9 -200 L9 -200 L7 -207 L-7 -207 Z" fill={fill} />
          <path d="M0 -224 C8 -216 9 -211 0 -206 C-9 -211 -8 -216 0 -224 Z" fill={fill} />
        </g>
      )}
      <path d={bump} fill="var(--hair)" />
      {/* Face */}
      <path d="M-41 -128 C-42 -100 -26 -73 0 -72 C26 -73 42 -100 41 -128 C41 -152 24 -166 0 -166 C-24 -166 -41 -152 -41 -128 Z" fill={fill} />
      <path d={hair} fill="var(--hair)" />
      <g clipPath={`url(#${id}hair)`} fill="none" stroke="var(--hair-line)" strokeWidth="1.1">
        {form === "tibetan" ? (
          <path d="M-40 -140 C-30 -168 -14 -178 0 -180 C14 -178 30 -168 40 -140 M-34 -140 C-26 -160 -12 -168 0 -170 C12 -168 26 -160 34 -140 M-18 -184 C-14 -200 14 -200 18 -184" />
        ) : (
          CURLS.concat([{ x: -12, y: -190 }, { x: 0, y: -190 }, { x: 12, y: -190 }, { x: -6, y: -198 }, { x: 6, y: -198 }]).map((c) => <circle key={`${c.x},${c.y}`} cx={c.x} cy={c.y} r="3.7" />)
        )}
      </g>
      {/* Lowered eyes, brows, nose and a faint smile */}
      <g fill="none" strokeWidth="1.7">
        <path d="M-33 -131 C-27 -140 -14 -140 -5 -131 M33 -131 C27 -140 14 -140 5 -131" strokeWidth="1.5" />
        <path d="M-30 -120 C-24 -114 -14 -114 -8 -118 M30 -120 C24 -114 14 -114 8 -118" />
        <path d="M-30 -121 C-24 -127 -14 -126 -8 -119 M30 -121 C24 -127 14 -126 8 -119" strokeWidth="1.1" opacity="0.75" />
        <path d="M-5 -131 C-3 -122 -4 -114 -8 -107 C-6 -102 -3 -104 0 -102 C3 -104 6 -102 8 -107" strokeWidth="1.3" />
        <path d="M-7 -82 C-3 -80 3 -80 7 -82" strokeWidth="1" opacity="0.6" />
      </g>
      <path d="M-12 -92 C-8 -95 -3 -97 0 -95 C3 -97 8 -95 12 -92 C7 -86 -7 -86 -12 -92 Z" fill="var(--lip)" strokeWidth="1" />
      <path d="M-12 -92 C-6 -91 6 -91 12 -92" fill="none" strokeWidth="1.1" />
      <circle cx="0" cy="-142" r="2.6" fill="var(--halo)" strokeWidth="1" />
    </g>
  );
}
