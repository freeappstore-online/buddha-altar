import { useToast } from "@freeappstore/sdk/ui";
import { useState } from "react";
import { AltarScene } from "../art/AltarScene";
import {
  BACKDROPS, type Buddha, DEFAULT_BUDDHA, FLOWERS, FORMS, GESTURES, HALOS, MATERIALS, type Option, ROBES, SEATS, describeBuddha,
} from "../data/buddha";
import { change, offeringsAt, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { BUTTON, Icon, Stage, useSwipe } from "../ui";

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
  const at = Math.max(0, part.options.findIndex((o) => o.value === buddha[open]));
  const chosen = part.options[at]!;
  const holdsBowl = buddha.gesture === "earth" || buddha.gesture === "meditation";

  const set = (patch: Partial<Buddha>) => {
    if (!change({ buddha: { ...buddha, ...patch } })) toast.show("This phone didn’t save your Buddha.", { variant: "error" });
  };
  const offerings = offeringsAt(altar, now);
  // The choices go round, so either arrow reaches all of them.
  const step = (by: 1 | -1) => set({ [open]: part.options[(at + by + part.options.length) % part.options.length]!.value });
  const swipe = useSwipe(step);

  return (
    <Stage
      title="My Buddha"
      scene={
        <div className="absolute inset-0 touch-pan-y" {...swipe}>
          <AltarScene
            buddha={buddha}
            // Flowers are always shown while choosing them.
            offerings={open === "flower" ? { ...offerings, flowers: "fresh" } : offerings}
            label={describeBuddha(buddha)}
            className="size-full"
          />
          <button type="button" className={`${BUTTON} absolute top-2 right-2 size-11 px-0`} aria-label="Start again with the first Buddha" title="Start again" onClick={() => set(DEFAULT_BUDDHA)}>
            <Icon name="reset" />
          </button>
          {open === "gesture" && holdsBowl && (
            <label className={`${BUTTON} absolute top-2 left-2 text-sm`}>
              <input type="checkbox" className="size-5 accent-accent" checked={buddha.bowl} onChange={(e) => set({ bowl: e.target.checked })} />
              Alms bowl
            </label>
          )}
        </div>
      }
    >
      <div role="group" aria-label="What to change" className="grid grid-cols-4 gap-1">
        {PARTS.map((p) => (
          <button
            key={p.key}
            type="button"
            aria-pressed={p.key === open}
            onClick={() => setOpen(p.key)}
            className="min-h-11 cursor-pointer rounded-xl px-0.5 text-sm font-semibold text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-deep"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={`${BUTTON} w-14 shrink-0 px-0`} aria-label={`Previous choice for ${part.label.toLowerCase()}`} onClick={() => step(-1)}><Icon name="back" /></button>
        <p role="status" className="min-w-0 flex-1 text-center leading-tight font-semibold text-ink">
          {chosen.label}
          <span className="block text-xs font-normal text-muted tabular-nums">{at + 1} of {part.options.length}</span>
        </p>
        <button type="button" className={`${BUTTON} w-14 shrink-0 px-0`} aria-label={`Next choice for ${part.label.toLowerCase()}`} onClick={() => step(1)}><Icon name="next" /></button>
      </div>
      <p className="min-h-[3.7rem] text-center text-sm leading-snug text-muted text-balance">{chosen.note}</p>
    </Stage>
  );
}
