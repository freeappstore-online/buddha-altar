import { type PointerEvent, type RefObject, useEffect, useRef } from "react";
import { chime, wakeSound } from "../lib/sound";

// A hand-held Tibetan prayer wheel. It turns clockwise seen from above, so its
// near side moves to the left and the mantra passes in the order it is read.

const R = 88;
const FULL = 2 * Math.PI;
// Om ma ni pad me hum, twice round.
const SYLLABLES = ["ཨོཾ", "མ", "ཎི", "པ", "དྨེ", "ཧཱུྃ"];
const LETTERS = [...SYLLABLES, ...SYLLABLES];
const PETALS = 18;
const TOP_SPEED = 9;

export type WheelHandle = { push: (speed: number) => void };

type Props = { handle: RefObject<WheelHandle | null>; onTurn: () => void; onWrongWay: () => void };

export function PrayerWheel({ handle, onTurn, onWrongWay }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const letters = useRef<(SVGGElement | null)[]>([]);
  const petals = useRef<(SVGGElement | null)[]>([]);
  const near = useRef<SVGGElement>(null);
  const far = useRef<SVGGElement>(null);
  const state = useRef({ angle: 0.26, speed: 0, turned: 0, fly: 0, drag: null as null | { x: number; at: number; left: number; right: number }, rang: 0 });
  const turnDone = useRef(onTurn);
  turnDone.current = onTurn;

  useEffect(() => {
    const s = state.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    handle.current = { push: (speed) => { s.speed = Math.max(s.speed, Math.min(TOP_SPEED, speed)); } };
    let frame = 0;
    let last = performance.now();

    const draw = () => {
      const place = (el: SVGGElement | null, turn: number) => {
        if (!el) return;
        const a = turn - s.angle;
        const facing = Math.cos(a);
        el.setAttribute("visibility", facing > 0.06 ? "visible" : "hidden");
        el.setAttribute("transform", `translate(${R * Math.sin(a)} ${10 * facing}) scale(${Math.max(0.06, facing)} 1)`);
        el.setAttribute("opacity", String(Math.min(1, 0.25 + facing)));
      };
      letters.current.forEach((el, i) => place(el, (i * FULL) / LETTERS.length));
      petals.current.forEach((el, i) => place(el, (i * FULL) / PETALS));

      // The weight hangs beside the wheel at rest and swings out as it speeds up.
      const a = 1.1 - s.angle;
      const facing = Math.cos(a);
      const x0 = R * Math.sin(a);
      const y0 = 10 * facing;
      const reach = R + 14 + 62 * s.fly;
      const x1 = reach * Math.sin(a);
      const y1 = 84 - 66 * s.fly + 22 * facing * (0.4 + s.fly);
      const front = facing >= 0;
      for (const [el, shown] of [[near.current, front], [far.current, !front]] as const) {
        if (!el) continue;
        el.setAttribute("visibility", shown ? "visible" : "hidden");
        el.children[0]?.setAttribute("d", `M${x0} ${y0} Q${(x0 + x1) / 2 + 6 * Math.sin(a)} ${(y0 + y1) / 2 + 10 * (1 - s.fly)} ${x1} ${y1}`);
        el.children[1]?.setAttribute("transform", `translate(${x1} ${y1})`);
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!s.drag) {
        s.angle += s.speed * dt;
        s.turned += s.speed * dt;
        s.speed *= Math.exp(-dt / (calm ? 0.5 : 3.2));
        if (s.speed < 0.04) s.speed = 0;
      }
      s.fly += (Math.min(1, s.speed / 6) - s.fly) * Math.min(1, dt * 3);
      while (s.turned >= FULL) {
        s.turned -= FULL;
        turnDone.current();
        if (now - s.rang > 1800) {
          s.rang = now;
          chime();
        }
      }
      draw();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      handle.current = null;
    };
  }, [handle]);

  const down = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    state.current.drag = { x: e.clientX, at: e.timeStamp, left: 0, right: 0 };
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const s = state.current;
    if (!s.drag) return;
    const scale = svg.current?.getScreenCTM()?.a || 1;
    const by = (s.drag.x - e.clientX) / (R * scale);
    const dt = Math.max(1, e.timeStamp - s.drag.at) / 1000;
    s.drag.x = e.clientX;
    s.drag.at = e.timeStamp;
    // Only clockwise. A finger going the other way slides over the wheel without turning it.
    if (by > 0) {
      s.angle += by;
      s.turned += by;
      s.drag.left += by;
      s.speed += (Math.min(TOP_SPEED, by / dt) - s.speed) * 0.4;
    } else s.drag.right -= by;
  };
  const up = (e: PointerEvent<SVGSVGElement>) => {
    const s = state.current;
    if (!s.drag) return;
    wakeSound();
    // A finger that stopped before lifting holds the wheel still.
    if (e.timeStamp - s.drag.at > 120) s.speed = 0;
    if (s.drag.right > 0.5 && s.drag.left < 0.2) onWrongWay();
    s.drag = null;
  };

  const weight = (
    <>
      <path fill="none" stroke="var(--brass-light)" strokeWidth="2.4" strokeDasharray="3.5 2" strokeLinecap="round" />
      <g>
        <circle r="9.5" fill="url(#pw-ball)" stroke="var(--brass-dark)" strokeWidth="0.8" />
        <path d="M-9 0 H9" stroke="var(--brass-dark)" strokeWidth="1.2" />
      </g>
    </>
  );

  return (
    <svg
      ref={svg}
      viewBox="0 0 400 400"
      role="img"
      aria-label="A hand-held prayer wheel with the mantra Om mani padme hum around it"
      className="absolute inset-0 size-full cursor-grab touch-none select-none active:cursor-grabbing"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => { state.current.drag = null; }}
    >
      <defs>
        <radialGradient id="pw-room">
          <stop offset="0" stopColor="var(--wall-glow)" />
          <stop offset="1" stopColor="var(--wall-line)" />
        </radialGradient>
        <linearGradient id="pw-brass">
          <stop offset="0" stopColor="var(--brass-dark)" />
          <stop offset="0.3" stopColor="var(--brass-light)" />
          <stop offset="0.62" stopColor="var(--gilt)" />
          <stop offset="1" stopColor="var(--brass-dark)" />
        </linearGradient>
        <linearGradient id="pw-band">
          <stop offset="0" stopColor="var(--cloth-dark)" />
          <stop offset="0.38" stopColor="var(--cloth)" />
          <stop offset="1" stopColor="var(--cloth-dark)" />
        </linearGradient>
        <linearGradient id="pw-wood">
          <stop offset="0" stopColor="var(--wood-dark)" />
          <stop offset="0.35" stopColor="var(--wood-light)" />
          <stop offset="1" stopColor="var(--wood-dark)" />
        </linearGradient>
        <radialGradient id="pw-ball" cx="0.36" cy="0.32">
          <stop offset="0" stopColor="var(--flame-core)" />
          <stop offset="0.45" stopColor="var(--gilt)" />
          <stop offset="1" stopColor="var(--brass-dark)" />
        </radialGradient>
      </defs>
      <rect x="-800" y="-500" width="2000" height="1500" fill="var(--wall-line)" />
      <circle cx="200" cy="170" r="330" fill="url(#pw-room)" />

      {/* Behind the wheel */}
      <g ref={far} transform="translate(200 156)" visibility="hidden">{weight}</g>

      {/* Handle */}
      <path d="M192 240 H208 L211 384 Q200 394 189 384 Z" fill="url(#pw-wood)" stroke="var(--wood-dark)" strokeWidth="1" />
      <path d="M187 243 H213 L210 262 H190 Z M188 366 H212 L211 384 Q200 394 189 384 Z" fill="url(#pw-brass)" />

      {/* Lid and finial */}
      <path d="M112 104 C128 74 176 72 190 52 H210 C224 72 272 74 288 104 Z" fill="url(#pw-brass)" stroke="var(--brass-dark)" strokeWidth="1" />
      <path d="M190 52 C184 40 192 32 200 18 C208 32 216 40 210 52 Z" fill="url(#pw-brass)" stroke="var(--brass-dark)" strokeWidth="1" />
      <path d="M140 87 C170 96 230 96 260 87" fill="none" stroke="var(--brass-dark)" strokeWidth="1.2" opacity="0.6" />

      {/* Drum */}
      <path d={`M${200 - R} 104 V228 A${R} 14 0 0 0 ${200 + R} 228 V104 Z`} fill="url(#pw-brass)" stroke="var(--brass-dark)" strokeWidth="1" />
      <path d={`M${200 - R - 5} 98 V108 A${R + 5} 14 0 0 0 ${200 + R + 5} 108 V98 A${R + 5} 14 0 0 1 ${200 - R - 5} 98 Z`} fill="url(#pw-brass)" stroke="var(--brass-dark)" strokeWidth="1" />
      <path d={`M${200 - R} 130 A${R} 14 0 0 0 ${200 + R} 130 V200 A${R} 14 0 0 1 ${200 - R} 200 Z`} fill="url(#pw-band)" stroke="var(--brass-light)" strokeWidth="1.6" />
      <path d={`M${200 - R - 4} 224 A${R + 4} 14 0 0 0 ${200 + R + 4} 224 V233 A${R + 4} 14 0 0 1 ${200 - R - 4} 233 Z`} fill="url(#pw-brass)" stroke="var(--brass-dark)" strokeWidth="1" />

      <g transform="translate(200 0)" fill="var(--brass-dark)" opacity="0.75">
        {Array.from({ length: PETALS }, (_, i) => (
          <g key={i} ref={(el) => { petals.current[i] = el; }}>
            <path d="M0 113 C9 118 9 124 0 127 C-9 124 -9 118 0 113 Z M0 205 C9 210 9 216 0 219 C-9 216 -9 210 0 205 Z" />
          </g>
        ))}
      </g>
      <g transform="translate(200 0)" fill="var(--flame-soft)" textAnchor="middle" fontSize="40" aria-hidden="true">
        {LETTERS.map((l, i) => (
          <g key={i} ref={(el) => { letters.current[i] = el; }}>
            <text lang="bo" y="166">{l}</text>
          </g>
        ))}
      </g>

      {/* In front of the wheel */}
      <g ref={near} transform="translate(200 156)">{weight}</g>
    </svg>
  );
}
