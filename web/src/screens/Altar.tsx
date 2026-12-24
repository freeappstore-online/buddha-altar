import { Modal, useSetting, useToast } from "@freeappstore/sdk/ui";
import { useEffect, useState } from "react";
import { AltarScene, type Offerings } from "../art/AltarScene";
import { describeBuddha } from "../data/buddha";
import { BOWS, VERSES } from "../data/prayers";
import { noteFor, sayingFor, sayingId, translator } from "../data/sayings";
import { type Altar as AltarState, change, offeringsAt, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { knock, ringBell, soundOn } from "../lib/sound";
import { BUTTON, Icon, Stage } from "../ui";

const BOW_MS = 5000;

function describeAltar(o: Offerings): string {
  const on = [
    o.candles && "two lit candles",
    o.incense > 0 && "burning incense",
    o.flowers === "fresh" && "fresh flowers",
    o.flowers === "faded" && "faded flowers",
    o.water && "a bowl of water",
    o.fruit && "a plate of fruit",
    o.prayer && "your written prayer",
  ].filter(Boolean);
  return on.length ? `On the altar: ${on.join(", ")}.` : "The altar is waiting for its first offering.";
}

export function Altar() {
  const altar = useAltar();
  const now = useNow();
  const toast = useToast();
  const [incenseMinutes] = useSetting<number>("incenseMinutes");
  const [caption, setCaption] = useState("");
  const [bow, setBow] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const o = offeringsAt(altar, Math.max(now, altar.incenseAt ?? 0, altar.flowersAt ?? 0, altar.candlesAt ?? 0, altar.waterAt ?? 0, altar.fruitAt ?? 0));
  const saying = sayingFor(new Date(now));

  // Three slow bows, one after another. Leaving the screen ends them.
  useEffect(() => {
    if (bow === null) return;
    ringBell(0.45);
    setCaption(BOWS[bow]!);
    const t = window.setTimeout(() => {
      if (bow < 2) setBow(bow + 1);
      else {
        setBow(null);
        setCaption("");
      }
    }, BOW_MS);
    return () => window.clearTimeout(t);
  }, [bow]);

  // A verse stays long enough to read slowly, then the line goes back to rest.
  useEffect(() => {
    if (!caption || bow !== null) return;
    const t = window.setTimeout(() => setCaption(""), 12_000);
    return () => window.clearTimeout(t);
  }, [caption, bow]);

  const save = (patch: Partial<AltarState>, words: string) => {
    if (!change(patch)) toast.show("This phone didn’t save the altar. Private browsing or full storage can cause that.", { variant: "error" });
    setCaption(words);
  };
  const sounded = (play: () => boolean) => {
    if (play()) return;
    toast.show(soundOn() ? "This phone couldn’t play the sound." : "Sound is off. You can turn it on in Settings.", { variant: "info" });
  };

  const flowersWord = o.flowers === "faded" ? "Fresh flowers" : "Flowers";
  const items = [
    { icon: "candle", label: "Candles", on: o.candles, act: () => save({ candlesAt: o.candles ? null : Date.now() }, o.candles ? "The candles are out." : VERSES.candles) },
    {
      icon: "incense", label: "Incense", on: o.incense > 0,
      act: () => save(o.incense > 0 ? { incenseAt: null } : { incenseAt: Date.now(), incenseMinutes: incenseMinutes || 15 }, o.incense > 0 ? "The incense is out." : VERSES.incense),
    },
    { icon: "flower", label: flowersWord, on: o.flowers === "fresh", act: () => save({ flowersAt: o.flowers === "fresh" ? null : Date.now() }, o.flowers === "fresh" ? "The vases are empty." : VERSES.flowers) },
    { icon: "water", label: "Water", on: o.water, act: () => save({ waterAt: o.water ? null : Date.now() }, o.water ? "The bowl is empty." : VERSES.water) },
    { icon: "fruit", label: "Fruit", on: o.fruit, act: () => save({ fruitAt: o.fruit ? null : Date.now() }, o.fruit ? "The plate is empty." : VERSES.fruit) },
    { icon: "bell", label: "Bell", act: () => sounded(ringBell) },
    { icon: "fish", label: "Wooden fish", act: () => sounded(knock) },
    { icon: "bow", label: bow === null ? "Bow" : "Stop", on: undefined, act: () => { if (bow !== null) setCaption(""); setBow(bow === null ? 0 : null); } },
  ] as const;

  return (
    <Stage
      title="Altar"
      scene={
        <AltarScene
          buddha={altar.buddha}
          offerings={o}
          bowing={bow !== null}
          label={`${describeBuddha(altar.buddha)}. ${describeAltar(o)}`}
          className="absolute inset-0 size-full"
        />
      }
    >
      <div className="flex min-h-[4.1rem] items-center huge:min-h-11 justify-center gap-3">
        <p role="status" className="text-center font-display leading-snug text-ink text-balance">
          {caption && <span key={caption} className="motion-safe:animate-sdk-fade-in">{caption}</span>}
          {!caption && <span className="text-muted">{o.flowers === "faded" ? "The flowers have faded, as all things do." : "Make an offering, or rest here a while."}</span>}
        </p>
        {!caption && <button type="button" className={`${BUTTON} shrink-0 px-3 text-sm`} aria-haspopup="dialog" onClick={() => setReading(true)}>Today’s saying</button>}
      </div>
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Offerings and sounds">
        {items.map((item) => (
          <button
            key={item.icon}
            type="button"
            onClick={item.act}
            aria-pressed={"on" in item ? item.on : undefined}
            className="flex min-h-14 huge:min-h-11 min-w-0 cursor-pointer touch-manipulation flex-col items-center justify-center gap-0.5 rounded-xl border border-line-strong bg-panel px-0.5 py-1 text-center text-xs font-semibold text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-accent-soft aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-deep"
          >
            <Icon name={item.icon} />
            {item.label}
          </button>
        ))}
      </div>
      <Modal open={reading} onClose={() => setReading(false)} title="Today’s saying">
        <blockquote className="font-display text-xl leading-relaxed text-ink text-pretty">{saying.text}</blockquote>
        <p className="mt-3 text-sm text-muted">{sayingId(saying)}, {translator(saying)}</p>
        {noteFor(saying) && <p className="mt-1 text-sm text-muted">{noteFor(saying)}</p>}
      </Modal>
    </Stage>
  );
}
