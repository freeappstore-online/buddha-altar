import type { ReactNode } from "react";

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

const PATHS = {
  altar: "M4 21h16M6 21v-5h12v5M8 16c0-4 1.5-6 4-6s4 2 4 6M12 10V8M12 3c1.5 1.7 1.5 3.3 0 5c-1.5-1.7-1.5-3.3 0-5Z",
  buddha: "M12 3.500a2.8 2.8 0 1 0 0 5.600a2.8 2.8 0 0 0 0-5.600ZM7 17c-.5-4 1.5-6.5 5-6.500s5.5 2.5 5 6.500M3.5 18.500c1.5-2.5 5-2.5 8.5-1.500c3.5-1 7-1 8.5 1.500c-2 2.5-15 2.5-17 0Z",
  prayers: "M12 20.500C9 18 7.5 16 7.5 13.500V8.500L11 3.500c.6-.8 1-.4 1 .4v16.600c3-2.5 4.5-4.5 4.5-7V8.500L13 3.500c-.6-.8-1-.4-1 .4M7.5 16L4 19M16.5 16L20 19",
  sayings: "M12 6C10 4.5 7 4 3.5 4.500V19c3.5-.5 6.5 0 8.5 1.500c2-1.5 5-2 8.5-1.500V4.500C17 4 14 4.5 12 6ZM12 6v14.5",
  sit: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM12 7.500V12l3 2",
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
  share: "M12 15V3.500M8 7l4-3.500L16 7M6 11H5v9.500h14V11h-1",
} as const;

export function Icon({ name, size = 22, filled = false }: { name: keyof typeof PATHS; size?: number; filled?: boolean }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={PATHS[name]} />
    </svg>
  );
}
