import { type PointerEvent, useEffect, useRef } from "react";
import { BEADS, nextBead, readMala, setMala, toBead, useMala } from "../lib/mala";
import { clickBead, ringBowl, wakeSound } from "../lib/sound";

// A close view of a mala passing over the finger. Beads are drawn towards the
// person, one for each recitation. The mala is never pulled past its guru bead.

const GAP = 62;
const SLOTS = 13;
const CENTRE = 200;
/** The string bends away above and below, as it does over a finger. */
const bend = (s: number) => CENTRE - 34 + 0.0013 * s * s;
const CORD = Array.from({ length: 41 }, (_, i) => (i - 20) * 25).map((s, i) => `${i ? "L" : "M"}${bend(s)} ${CENTRE - s}`).join(" ");

export function MalaStrand() {
  const mala = useMala();
  const svg = useRef<SVGSVGElement>(null);
  const slots = useRef<(SVGGElement | null)[]>([]);
  // `pos` is where the string is, in beads; it follows the finger, then settles on a bead.
  const move = useRef({ pos: mala.at, drag: null as null | { y: number; from: number; far: number } });

  useEffect(() => {
    const m = move.current;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!m.drag) {
        const to = readMala().at;
        // After the last bead the mala has been turned, so the string starts again from the guru bead.
        if (m.pos - to > 1.5) m.pos = 0;
        m.pos += (to - m.pos) * Math.min(1, dt * 14);
        if (Math.abs(to - m.pos) < 0.002) m.pos = to;
      }
      const base = Math.round(m.pos) - (SLOTS - 1) / 2;
      slots.current.forEach((el, j) => {
        if (!el) return;
        const i = base + j;
        const s = (i - m.pos) * GAP;
        const close = Math.max(0, 1 - Math.abs(i - m.pos));
        el.setAttribute("transform", `translate(${bend(s)} ${CENTRE - s}) scale(${1 + 0.16 * close})`);
        const kind = i === 0 || i === BEADS + 1 ? 2 : i > 0 && i < BEADS && i % 27 === 0 ? 1 : 0;
        for (let k = 0; k < 3; k++) el.children[k]?.setAttribute("visibility", k === kind ? "visible" : "hidden");
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  const down = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    move.current.drag = { y: e.clientY, from: move.current.pos, far: 0 };
  };
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    const m = move.current;
    if (!m.drag) return;
    const scale = svg.current?.getScreenCTM()?.a || 1;
    let by = (e.clientY - m.drag.y) / (GAP * scale);
    m.drag.far = Math.max(m.drag.far, Math.abs(by));
    // A new pull after the last bead turns the mala and begins the next round.
    if (m.drag.from >= BEADS - 0.01 && by > 0.15) {
      m.drag = { y: e.clientY, from: 0, far: 1 };
      by = 0;
    }
    m.pos = Math.min(BEADS + 0.3, Math.max(-0.3, m.drag.from + by));
    settle(Math.min(BEADS, Math.max(0, Math.round(m.pos))));
  };
  const up = () => {
    const m = move.current;
    if (!m.drag) return;
    wakeSound();
    const tapped = m.drag.far < 0.12;
    m.drag = null;
    if (tapped) moveOn();
  };

  return (
    <svg
      ref={svg}
      viewBox="0 0 400 400"
      role="img"
      aria-label={mala.at === 0 ? "Mala beads, resting at the guru bead" : `Mala beads, at bead ${mala.at} of ${BEADS}`}
      className="absolute inset-0 size-full cursor-grab touch-none select-none active:cursor-grabbing"
      onPointerDown={down}
      onPointerMove={drag}
      onPointerUp={up}
      onPointerCancel={() => { move.current.drag = null; }}
    >
      <defs>
        <radialGradient id="ms-room">
          <stop offset="0" stopColor="var(--wall-glow)" />
          <stop offset="1" stopColor="var(--wall-line)" />
        </radialGradient>
        <radialGradient id="ms-bead" cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="var(--flame-soft)" />
          <stop offset="0.35" stopColor="var(--fruit-line)" />
          <stop offset="1" stopColor="var(--wood-dark)" />
        </radialGradient>
        <radialGradient id="ms-mark" cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="var(--porcelain)" />
          <stop offset="0.4" stopColor="var(--porcelain-line)" />
          <stop offset="1" stopColor="var(--night)" />
        </radialGradient>
        <radialGradient id="ms-guru" cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" stopColor="var(--flame-core)" />
          <stop offset="0.45" stopColor="var(--gilt)" />
          <stop offset="1" stopColor="var(--brass-dark)" />
        </radialGradient>
      </defs>
      <rect x="-800" y="-800" width="2000" height="2000" fill="var(--wall-line)" />
      <circle cx="200" cy="200" r="330" fill="url(#ms-room)" />
      <circle cx={bend(0)} cy={CENTRE} r="58" fill="var(--flame-soft)" opacity="0.22" />
      <path d={CORD} fill="none" stroke="var(--wood-dark)" strokeWidth="5" />
      <path d={CORD} fill="none" stroke="var(--cloth)" strokeWidth="2.6" />
      {Array.from({ length: SLOTS }, (_, j) => (
        <g key={j} ref={(el) => { slots.current[j] = el; }}>
          <circle r="28" fill="url(#ms-bead)" stroke="var(--wood-dark)" strokeWidth="1" />
          <circle r="28" fill="url(#ms-mark)" stroke="var(--night)" strokeWidth="1" />
          <g>
            <path d="M30 0 C46 2 52 10 54 22" fill="none" stroke="var(--cloth)" strokeWidth="4" />
            <path d="M46 22 H62 L68 70 C60 76 48 76 40 70 Z" fill="var(--cloth)" stroke="var(--cloth-dark)" strokeWidth="1" />
            <path d="M46 34 L43 70 M54 34 V73 M62 34 L65 70" stroke="var(--cloth-dark)" strokeWidth="1.2" />
            <path d="M45 20 H63 V32 H45 Z" fill="var(--gilt)" stroke="var(--brass-dark)" strokeWidth="1" />
            <circle r="35" fill="url(#ms-guru)" stroke="var(--brass-dark)" strokeWidth="1.2" />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Marks a bead as reached, with a click, and with the bowl at the end of a round. */
function settle(at: number) {
  const before = readMala();
  if (at === before.at) return;
  setMala(toBead(before, at));
  heard(before.at, at);
}

export function moveOn() {
  const before = readMala();
  const next = nextBead(before);
  setMala(next);
  heard(before.at, next.at);
}

function heard(from: number, to: number) {
  if (to === BEADS && from !== BEADS) ringBowl(0.6);
  else clickBead();
}
