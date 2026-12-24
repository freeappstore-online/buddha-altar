import { useState } from "react";
import { AltarScene } from "../art/AltarScene";
import { describeBuddha } from "../data/buddha";
import { offeringsAt, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { beginSitting, endSitting, useSitting } from "../lib/sitting";
import { BUTTON, PRIMARY, Stage } from "../ui";

const LENGTHS = [5, 10, 15, 20, 30, 45];

export function Sit() {
  const altar = useAltar();
  const sitting = useSitting();
  const now = useNow(1000);
  const [minutes, setMinutes] = useState(10);
  const left = sitting.state === "sitting" ? Math.min(sitting.minutes * 60, Math.max(0, Math.ceil((sitting.endsAt - now) / 1000))) : 0;

  return (
    <Stage
      title="Sit"
      scene={<AltarScene buddha={altar.buddha} offerings={offeringsAt(altar, now)} label={describeBuddha(altar.buddha)} className="absolute inset-0 size-full" />}
    >
      {sitting.state === "sitting" ? (
        <>
          <p className="text-center font-display text-4xl text-ink tabular-nums" role="timer" aria-label="Time left">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </p>
          <p className="text-center text-sm text-muted">Keep the app open. The bowl will sound when the time is up.</p>
          <button type="button" className={BUTTON} onClick={endSitting}>End early</button>
        </>
      ) : (
        <>
          {sitting.state === "done" && <p role="status" className="text-center font-display text-xl text-ink">Your {sitting.minutes} minutes are complete.</p>}
          <fieldset className="min-w-0">
            <legend className="mb-1 w-full text-center text-sm font-semibold text-muted">How many minutes will you sit?</legend>
            <div className="grid grid-cols-6 gap-1.5">
              {LENGTHS.map((m) => (
                <label key={m} className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line-strong bg-panel font-semibold text-ink tabular-nums hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                  <input type="radio" name="minutes" className="sr-only" checked={m === minutes} onChange={() => setMinutes(m)} />
                  {m}<span className="sr-only"> minutes</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className={PRIMARY} onClick={() => beginSitting(minutes)}>Begin with the bowl</button>
          <p className="text-center text-sm text-muted short:sr-only">A singing bowl sounds at the start and at the end.</p>
        </>
      )}
    </Stage>
  );
}
