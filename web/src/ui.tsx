import { type PointerEvent, type ReactNode, useLayoutEffect, useRef, useState } from "react";

// Class strings shared by the screens, on the app's colour tokens.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export const BUTTON = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-strong bg-panel px-4 py-2 font-semibold text-ink hover:border-accent ${FOCUS}`;
export const PRIMARY = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-5 py-2 font-semibold text-on-accent hover:bg-accent-hover ${FOCUS}`;
const CHIP = "flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line-strong bg-panel px-3 py-2 text-center text-sm font-semibold text-ink hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

type ChoiceProps<T extends string | number> = {
  legend: string;
  hideLegend?: boolean;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

/** One choice from a few, as native radio buttons drawn as chips. */
export function Choice<T extends string | number>({ legend, hideLegend = false, name, value, options, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? "sr-only" : "mb-2 text-sm font-semibold text-muted"}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className={CHIP}>
            <input type="radio" name={name} className="sr-only" checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The screen's heading. The tab bar already names the screen, so it is for screen readers only. */
export function ScreenTitle({ children }: { children: ReactNode }) {
  return <h1 className="sr-only" tabIndex={-1} data-fas-page-heading="">{children}</h1>;
}

/** The picture takes whatever height the controls leave, so the screen always fits. */
export function Stage({ title, scene, children }: { title: string; scene: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col gap-2 wide:max-w-6xl wide:flex-row wide:gap-6">
      <ScreenTitle>{title}</ScreenTitle>
      <div className="relative min-h-[8rem] min-w-0 flex-1 overflow-hidden rounded-2xl huge:min-h-[120px]">{scene}</div>
      <div className="flex shrink-0 flex-col gap-2 wide:w-[47%] wide:justify-center">{children}</div>
    </div>
  );
}

/** Turns sideways swipes into steps. Up and down stay with the browser. */
export function useSwipe(step: (by: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: PointerEvent) => { from.current = { x: e.clientX, y: e.clientY }; },
    onPointerCancel: () => { from.current = null; },
    onPointerUp: (e: PointerEvent) => {
      const start = from.current;
      from.current = null;
      if (!start) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 2 * Math.abs(e.clientY - start.y)) step(dx < 0 ? 1 : -1);
    },
  };
}

type BarProps = { page: number; count: number; onStep: (by: 1 | -1) => void; what: string; left?: ReactNode; right?: ReactNode };

/** Previous and next at the thumbs, with room for two tools beside the page number. */
export function PagerBar({ page, count, onStep, what, left, right }: BarProps) {
  // One page needs no arrows, but tools beside them keep their places.
  if (count < 2 && !left && !right) return null;
  const arrow = `${count < 2 ? "invisible" : ""} ${BUTTON} w-14 shrink-0 px-0 disabled:cursor-default disabled:opacity-35`;
  return (
    <div className="flex shrink-0 items-center justify-between gap-2">
      <button type="button" className={arrow} disabled={page === 0} aria-label={`Previous ${what}`} onClick={() => onStep(-1)}><Icon name="back" /></button>
      {left}
      <p role="status" className="min-w-0 text-center text-sm whitespace-nowrap text-muted tabular-nums">{count > 1 ? `${page + 1} of ${count}` : ""}</p>
      {right}
      <button type="button" className={arrow} disabled={page >= count - 1} aria-label={`Next ${what}`} onClick={() => onStep(1)}><Icon name="next" /></button>
    </div>
  );
}

/** Splits items over as many pages as the space needs, going by their measured heights. */
export function splitPages(heights: number[], room: number, gap: number): number[][] {
  const pages: number[][] = [];
  let used = 0;
  heights.forEach((h, i) => {
    const last = pages[pages.length - 1];
    if (last && used + gap + h <= room) {
      last.push(i);
      used += gap + h;
    } else {
      pages.push([i]);
      used = h;
    }
  });
  return pages.length ? pages : [[]];
}

const PAGE_GAP = 12;

/** A list shown a page at a time instead of scrolling. Give it a new key to start again at the first page. */
export function Pages({ items, what, left, right }: { items: { key: string; node: ReactNode }[]; what: string; left?: ReactNode; right?: ReactNode }) {
  const room = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][]>([[]]);
  const [first, setFirst] = useState(0);
  // The page is found by its first item, so turning the phone keeps the place.
  const page = Math.max(0, pages.findIndex((p) => p.includes(first)));

  useLayoutEffect(() => {
    const box = room.current;
    const measure = ruler.current;
    if (!box || !measure) return;
    const fit = () => {
      const heights = Array.from(measure.children, (c) => c.getBoundingClientRect().height);
      const next = splitPages(heights, box.clientHeight - 1, PAGE_GAP);
      setPages((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    // Watching each item too, since a font that arrives late changes their heights.
    for (const item of measure.children) watch.observe(item);
    return () => watch.disconnect();
  }, [items]);

  const step = (by: 1 | -1) => {
    const to = pages[page + by]?.[0];
    if (to !== undefined) setFirst(to);
  };
  const swipe = useSwipe(step);

  return (
    <>
      <div ref={room} className="relative min-h-32 flex-1 touch-pan-y overflow-y-auto" {...swipe}>
        <div ref={ruler} aria-hidden="true" inert className="invisible absolute inset-x-0 top-0 h-0 overflow-hidden">
          {items.map((i) => <div key={i.key} className="flow-root">{i.node}</div>)}
        </div>
        <ul key={page} className="grid motion-safe:animate-sdk-fade-in" style={{ gap: PAGE_GAP }}>
          {pages[page]?.map((n) => items[n] && <li key={items[n].key} className="flow-root min-w-0">{items[n].node}</li>)}
        </ul>
      </div>
      <PagerBar page={page} count={pages.length} onStep={step} what={what} left={left} right={right} />
    </>
  );
}

const PATHS = {
  back: "M14.5 5.500L8 12l6.500 6.500",
  next: "M9.5 5.500L16 12l-6.500 6.500",
  reset: "M5 5v5h5M5.500 10a7.500 7.500 0 1 1-1 4",
  altar: "M4 21h16M6 21v-5h12v5M8 16c0-4 1.5-6 4-6s4 2 4 6M12 10V8M12 3c1.5 1.7 1.5 3.3 0 5c-1.5-1.7-1.5-3.3 0-5Z",
  buddha: "M12 3.500a2.8 2.8 0 1 0 0 5.600a2.8 2.8 0 0 0 0-5.600ZM7 17c-.5-4 1.5-6.5 5-6.500s5.5 2.5 5 6.500M3.5 18.500c1.5-2.5 5-2.5 8.5-1.500c3.5-1 7-1 8.5 1.500c-2 2.5-15 2.5-17 0Z",
  prayers: "M12 20.500C9 18 7.5 16 7.5 13.500V8.500L11 3.500c.6-.8 1-.4 1 .4v16.600c3-2.5 4.5-4.5 4.5-7V8.500L13 3.500c-.6-.8-1-.4-1 .4M7.5 16L4 19M16.5 16L20 19",
  sayings: "M12 6C10 4.5 7 4 3.5 4.500V19c3.5-.5 6.5 0 8.5 1.500c2-1.5 5-2 8.5-1.500V4.500C17 4 14 4.5 12 6ZM12 6v14.5",
  sit: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM12 7.500V12l3 2",
  practice: "M7.500 8.500h9v7h-9ZM9 8.500L12 4.500l3 4M12 4.500V3M12 15.500V21.500M16.500 11c2.500-.5 4-.5 4.500 1M21 12a1 1 0 1 0 0 2a1 1 0 0 0 0-2Z",
  phone: "M8.500 4.500h7v15h-7ZM11 17h2M5 8c-1.300 2.500-1.300 5.500 0 8M19 8c1.300 2.500 1.300 5.500 0 8",
  candle: "M9 21h6M9.5 21V11h5v10M12 11V9M12 2.500c2 2.3 2 4.5 0 6.500c-2-2-2-4.2 0-6.500Z",
  incense: "M5 16h14c-.5 3-3 5-7 5s-6.5-2-7-5ZM9 16V9.500M12 16V7.500M15 16V9.500M12 5.500c-1.5-1.2 1.5-2 0-3.5",
  flower: "M12 20C8.5 18 7 14.5 8 10c1.5.3 3 1.2 4 3c1-1.8 2.5-2.7 4-3c1 4.5-.5 8-4 10ZM9 10.500C9 8 10 6 12 4c2 2 3 4 3 6.500M8 13c-2-.8-3.7-.7-5 0c1 4 4 7 9 7c5 0 8-3 9-7c-1.3-.7-3-.8-5 0",
  water: "M4 11h16c0 5-3 9-8 9s-8-4-8-9ZM7 11c1.7-1 3.3-1 5 0s3.3 1 5 0M12 3c1.3 1.6 2 2.6 2 3.500a2 2 0 0 1-4 0c0-.9.7-1.9 2-3.500Z",
  fruit: "M12 8c-4-2-7 .5-7 5c0 4 2.5 8 5 8c1 0 1.3-.5 2-.5s1 .5 2 .5c2.5 0 5-4 5-8c0-4.5-3-7-7-5ZM12 8c0-2.5 1-4 3-5",
  bell: "M12 3v2M7 17c1-2 1-4 1-6a4 4 0 0 1 8 0c0 2 0 4 1 6ZM5 17h14M10.5 20.500h3",
  fish: "M4 13c0-4.5 3.5-8 8.5-8S20 8 20 12s-3 7-8 7s-8-2-8-6ZM4 13h9M13 11.500v3M16 3.500l4-1.5",
  bow: "M6 6.500a2.3 2.3 0 1 0 0 4.600a2.3 2.3 0 0 0 0-4.600ZM8 10.500c3-2 7-1.5 9.5 1.500c1.5 2 2 4 2 6.500M8.5 12.500L6 18.500H20.500M12 13l-1 5.5",
  music: "M9 18.500V5.500l10-2v13M9 18.500a2.7 2.3 0 1 1-5.4 0a2.7 2.3 0 0 1 5.4 0ZM19 16.500a2.7 2.3 0 1 1-5.4 0a2.7 2.3 0 0 1 5.4 0Z",
  keep: "M6.5 3.500h11V21L12 16.500L6.5 21Z",
  play: "M8 5.500v13l10.500-6.500Z",
  pause: "M7.500 5.500h2.500v13H7.500ZM14 5.500h2.500v13H14Z",
  repeat: "M4.500 11V9.500a3 3 0 0 1 3-3h11.500M16 3.500l3 3l-3 3M19.500 13v1.500a3 3 0 0 1-3 3H5M8 20.500l-3-3l3-3",
  share: "M12 15V3.500M8 7l4-3.500L16 7M6 11H5v9.500h14V11h-1",
} as const;

export function Icon({ name, size = 22, filled = false }: { name: keyof typeof PATHS; size?: number; filled?: boolean }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={PATHS[name]} />
    </svg>
  );
}
