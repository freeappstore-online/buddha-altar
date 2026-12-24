import { useState } from "react";
import { AltarScene } from "../art/AltarScene";
import { describeBuddha } from "../data/buddha";
import { offeringsAt, useAltar } from "../lib/altar";
import { useNow } from "../lib/now";
import { beginSitting, endSitting, useSitting } from "../lib/sitting";
import { BUTTON, Choice, PRIMARY, ScreenTitle } from "../ui";

const LENGTHS = [5, 10, 15, 20, 30, 45].map((m) => ({ value: m, label: `${m} min` }));

export function Sit() {
  const altar = useAltar();
  const sitting = useSitting();
  const now = useNow(1000);
  const [minutes, setMinutes] = useState(10);
  const left = sitting.state === "sitting" ? Math.min(sitting.minutes * 60, Math.max(0, Math.ceil((sitting.endsAt - now) / 1000))) : 0;

  return (
    <div className="mx-auto grid w-full max-w-sm gap-5 text-center">
      <ScreenTitle>Sit</ScreenTitle>
      <AltarScene buddha={altar.buddha} offerings={offeringsAt(altar, now)} label={describeBuddha(altar.buddha)} className="mx-auto max-h-[42svh] w-full rounded-2xl" />
      {sitting.state === "sitting" ? (
        <>
          <p className="font-display text-4xl text-ink tabular-nums" role="timer" aria-label="Time left">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </p>
          <p className="text-sm text-muted">Keep the app open. The bowl will sound when the time is up.</p>
          <div><button type="button" className={BUTTON} onClick={endSitting}>End early</button></div>
        </>
      ) : (
        <>
          {sitting.state === "done" && <p role="status" className="font-display text-xl text-ink">Your {sitting.minutes} minutes are complete.</p>}
          <div className="text-left">
            <Choice legend="How long will you sit?" name="minutes" value={minutes} options={LENGTHS} onChange={setMinutes} />
          </div>
          <div><button type="button" className={PRIMARY} onClick={() => beginSitting(minutes)}>Begin with the bowl</button></div>
          <p className="text-sm text-muted">A singing bowl sounds at the start and at the end.</p>
        </>
      )}
    </div>
  );
}
