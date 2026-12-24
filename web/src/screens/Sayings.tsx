import { EmptyState, useToast } from "@freeappstore/sdk/ui";
import { useState } from "react";
import { SAYINGS, type Saying, THEMES, type Theme, noteFor, sayingFor, sayingId, translator } from "../data/sayings";
import { change, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { BUTTON, Choice, Icon, ScreenTitle } from "../ui";

type Filter = "all" | "kept" | Theme;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  ...THEMES.map((t) => ({ value: t.key, label: t.label })),
  { value: "kept", label: "Kept" },
];

export function Sayings() {
  const { kept } = useAltar();
  const now = useNow(60_000);
  const [filter, setFilter] = useState<Filter>("all");
  const today = sayingFor(new Date(now));
  const list = SAYINGS.filter((s) => (filter === "all" ? true : filter === "kept" ? kept.includes(sayingId(s)) : s.theme === filter));

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <ScreenTitle>Sayings</ScreenTitle>
      <section aria-labelledby="today" className="rounded-2xl border border-line-strong bg-panel p-5">
        <h2 id="today" className="mb-3 text-sm text-muted">Today’s saying</h2>
        <Quote saying={today} large />
      </section>
      <Choice legend="Show" hideLegend name="filter" value={filter} options={FILTERS} onChange={setFilter} />
      {list.length === 0 ? (
        <EmptyState title="Nothing kept yet" message="Tap the bookmark on a saying to find it here." />
      ) : (
        <ul className="grid gap-3">
          {list.map((s) => (
            <li key={sayingId(s)} className="rounded-xl border border-line bg-panel p-4">
              <Quote saying={s} />
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm leading-relaxed text-muted">
        These are the words of published translations from the Pali scriptures, in Sacred Books of the East, volume 10 (1881). The English is old, and it is given exactly as printed.
      </p>
    </div>
  );
}

function Quote({ saying, large = false }: { saying: Saying; large?: boolean }) {
  const { kept } = useAltar();
  const toast = useToast();
  const id = sayingId(saying);
  const isKept = kept.includes(id);
  const note = noteFor(saying);

  const keep = () => {
    if (!change({ kept: isKept ? kept.filter((k) => k !== id) : [...kept, id] })) toast.show("This phone didn’t save that.", { variant: "error" });
  };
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
    <figure>
      <blockquote className={large ? "font-display text-xl leading-relaxed text-ink text-pretty" : "leading-relaxed text-ink"}>{saying.text}</blockquote>
      <div className="mt-2 flex items-center justify-between gap-2">
        <figcaption className="min-w-0 text-sm text-muted">
          <span className="font-semibold">{id}</span>, {translator(saying)}
          {note && <span className="mt-1 block">{note}</span>}
        </figcaption>
        <div className="flex shrink-0 gap-1">
          <button type="button" className={`${BUTTON} size-11 px-0`} aria-pressed={isKept} aria-label={`Keep ${id}`} onClick={keep}>
            <Icon name="keep" filled={isKept} />
          </button>
          <button type="button" className={`${BUTTON} size-11 px-0`} aria-label={`Share ${id}`} onClick={() => void share()}>
            <Icon name="share" />
          </button>
        </div>
      </div>
    </figure>
  );
}
