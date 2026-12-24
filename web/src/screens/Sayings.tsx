import { useToast } from "@freeappstore/sdk/ui";
import { useState } from "react";
import { SAYINGS, type Saying, THEMES, type Theme, noteFor, sayingFor, sayingId, translator } from "../data/sayings";
import { change, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { BUTTON, Icon, PagerBar, ScreenTitle, useSwipe } from "../ui";

type Filter = "all" | "kept" | Theme;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All sayings" },
  ...THEMES.map((t) => ({ value: t.key, label: t.label })),
  { value: "kept", label: "Kept" },
];

export function Sayings() {
  const { kept } = useAltar();
  const now = useNow(60_000);
  const toast = useToast();
  const today = sayingFor(new Date(now));
  const [filter, setFilter] = useState<Filter>("all");
  const [at, setAt] = useState(() => SAYINGS.indexOf(today));
  // The kept list is fixed while it is open, so letting one go doesn't pull the page away.
  const [keptList, setKeptList] = useState<string[]>([]);
  const list = SAYINGS.filter((s) => (filter === "all" ? true : filter === "kept" ? keptList.includes(sayingId(s)) : s.theme === filter));
  const saying = list[at];

  const show = (f: Filter) => {
    setKeptList(kept);
    setFilter(f);
    setAt(f === "all" ? SAYINGS.indexOf(today) : 0);
  };
  const step = (by: 1 | -1) => setAt((i) => Math.min(list.length - 1, Math.max(0, i + by)));
  const swipe = useSwipe(step);

  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col gap-2">
      <ScreenTitle>Sayings</ScreenTitle>
      <label className="flex shrink-0 items-center gap-3">
        <span className="text-sm font-semibold text-muted">Show</span>
        <select value={filter} onChange={(e) => show(e.target.value as Filter)} className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-xl border border-line-strong bg-panel px-3 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-accent">
          {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </label>
      <div className="flex min-h-40 flex-1 touch-pan-y overflow-y-auto rounded-2xl border border-line-strong bg-panel p-5" {...swipe}>
        {saying ? <Quote key={sayingId(saying)} saying={saying} today={saying === today} /> : (
          <p className="m-auto text-center text-muted">Nothing kept yet. Tap the bookmark on a saying to find it here.</p>
        )}
      </div>
      <PagerBar
        page={at}
        count={list.length}
        onStep={step}
        what="saying"
        left={saying && <KeepButton saying={saying} onFail={() => toast.show("This phone didn’t save that.", { variant: "error" })} />}
        right={saying && <ShareButton saying={saying} />}
      />
    </div>
  );
}

function Quote({ saying, today }: { saying: Saying; today: boolean }) {
  const note = noteFor(saying);
  const size = saying.text.length > 170 ? "text-lg" : saying.text.length > 100 ? "text-xl" : "text-2xl";
  return (
    <figure className="m-auto max-w-prose text-center motion-safe:animate-sdk-fade-in">
      {today && <p className="mb-3 text-sm font-semibold text-accent">Today’s saying</p>}
      <blockquote className={`font-display leading-relaxed text-ink text-pretty ${size}`}>{saying.text}</blockquote>
      <figcaption className="mt-3 text-sm text-muted">
        <span className="font-semibold">{sayingId(saying)}</span>, {translator(saying)}
        {note && <span className="mt-1 block">{note}</span>}
      </figcaption>
    </figure>
  );
}

function KeepButton({ saying, onFail }: { saying: Saying; onFail: () => void }) {
  const { kept } = useAltar();
  const id = sayingId(saying);
  const isKept = kept.includes(id);
  const keep = () => {
    if (!change({ kept: isKept ? kept.filter((k) => k !== id) : [...kept, id] })) onFail();
  };
  return (
    <button type="button" className={`${BUTTON} w-14 px-0`} aria-pressed={isKept} aria-label={`Keep ${id}`} onClick={keep}>
      <Icon name="keep" filled={isKept} />
    </button>
  );
}

function ShareButton({ saying }: { saying: Saying }) {
  const toast = useToast();
  const id = sayingId(saying);
  const share = async () => {
    const text = `${saying.text}\n${id}, ${translator(saying)}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast.show("Copied", { variant: "success" });
      }
    } catch (e) {
      // Closing the share sheet is a choice, not a fault.
      if (!(e instanceof DOMException && e.name === "AbortError")) toast.show("That couldn’t be shared.", { variant: "error" });
    }
  };
  return (
    <button type="button" className={`${BUTTON} w-14 px-0`} aria-label={`Share ${id}`} onClick={() => void share()}>
      <Icon name="share" />
    </button>
  );
}
