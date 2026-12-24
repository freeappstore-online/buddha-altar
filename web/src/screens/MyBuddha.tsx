import { useToast } from "@freeappstore/sdk/ui";
import { useState } from "react";
import { AltarScene } from "../art/AltarScene";
import {
  BACKDROPS, type Buddha, DEFAULT_BUDDHA, FLOWERS, FORMS, GESTURES, HALOS, MATERIALS, type Option, ROBES, SEATS, describeBuddha,
} from "../data/buddha";
import { change, offeringsAt, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { BUTTON, Choice, ScreenTitle } from "../ui";

type Part = Exclude<keyof Buddha, "bowl">;
const PARTS: { key: Part; label: string; options: Option<string>[] }[] = [
  { key: "form", label: "Style", options: FORMS },
  { key: "gesture", label: "Hands", options: GESTURES },
  { key: "robe", label: "Robe", options: ROBES },
  { key: "material", label: "Material", options: MATERIALS },
  { key: "halo", label: "Halo", options: HALOS },
  { key: "seat", label: "Seat", options: SEATS },
  { key: "backdrop", label: "Place", options: BACKDROPS },
  { key: "flower", label: "Flowers", options: FLOWERS },
];

export function MyBuddha() {
  const altar = useAltar();
  const now = useNow(60_000);
  const toast = useToast();
  const [open, setOpen] = useState<Part>("form");
  const { buddha } = altar;
  const part = PARTS.find((p) => p.key === open)!;
  const chosen = part.options.find((o) => o.value === buddha[open]);
  const holdsBowl = buddha.gesture === "earth" || buddha.gesture === "meditation";

  const set = (patch: Partial<Buddha>) => {
    if (!change({ buddha: { ...buddha, ...patch } })) toast.show("This phone didn’t save your Buddha.", { variant: "error" });
  };
  const offerings = offeringsAt(altar, now);

  return (
    <div className="mx-auto grid w-full max-w-md gap-4 lg:max-w-4xl lg:grid-cols-2 lg:items-start lg:gap-8">
      <ScreenTitle>My Buddha</ScreenTitle>
      <AltarScene
        buddha={buddha}
        // Flowers are always shown while choosing them.
        offerings={open === "flower" ? { ...offerings, flowers: "fresh" } : offerings}
        label={describeBuddha(buddha)}
        className="mx-auto max-h-[42svh] w-full rounded-2xl lg:max-h-[78svh]"
      />
      <div className="grid gap-4">
        <div role="group" aria-label="What to change" className="grid grid-cols-[repeat(auto-fit,minmax(4.75rem,1fr))] gap-1.5">
          {PARTS.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={p.key === open}
              onClick={() => setOpen(p.key)}
              className="min-h-11 cursor-pointer rounded-xl px-1 text-sm font-semibold text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-deep"
            >
              {p.label}
            </button>
          ))}
        </div>
        <Choice legend={part.label} hideLegend name={part.key} value={buddha[open] as string} options={part.options} onChange={(v) => set({ [open]: v })} />
        {open === "gesture" && holdsBowl && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" className="size-5 accent-accent" checked={buddha.bowl} onChange={(e) => set({ bowl: e.target.checked })} />
            Holding an alms bowl
          </label>
        )}
        {chosen?.note && <p className="text-sm leading-relaxed text-muted">{chosen.note}</p>}
        <div>
          <button type="button" className={BUTTON} onClick={() => set(DEFAULT_BUDDHA)}>Start again</button>
        </div>
      </div>
    </div>
  );
}
