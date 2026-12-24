import { type ReactNode, useEffect, useRef, useState } from "react";
import { MalaStrand, moveOn } from "../art/MalaStrand";
import { PrayerWheel, type WheelHandle } from "../art/PrayerWheel";
import { GROUPS } from "../data/prayers";
import { BEADS, setMala, useMala } from "../lib/mala";
import { listenToPhone } from "../lib/motion";
import { wakeSound } from "../lib/sound";
import { BUTTON, Icon, PRIMARY, Stage } from "../ui";
import { Sit } from "./Sit";

const PLACES = [
  { path: "/practice", label: "Prayer wheel", Part: Wheel },
  { path: "/practice/beads", label: "Beads", Part: Beads },
  { path: "/practice/sit", label: "Sit", Part: Sit },
];

export function Practice() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const { Part } = PLACES.find((p) => p.path === path) ?? PLACES[0]!;
  const go = (to: string) => {
    window.history.replaceState(null, "", to);
    setPath(to);
  };
  return (
    <div className="flex h-full flex-col gap-2">
      <div role="group" aria-label="Practice" className="mx-auto grid w-full max-w-2xl shrink-0 grid-cols-[1.5fr_1fr_1fr] gap-1">
        {PLACES.map((p) => (
          <button
            key={p.path}
            type="button"
            aria-pressed={p.Part === Part}
            onClick={() => go(p.path)}
            className="min-h-11 cursor-pointer rounded-xl px-1 text-sm font-semibold text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-deep"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1"><Part /></div>
    </div>
  );
}

function Reset({ onClick, label }: { onClick: () => void; label: string }): ReactNode {
  return (
    <button type="button" className={`${BUTTON} w-12 shrink-0 px-0`} aria-label={label} title={label} onClick={onClick}>
      <Icon name="reset" />
    </button>
  );
}

const HINT = "Swipe to the left. The wheel turns clockwise, so the mantra passes in the order it is read.";
// Kept while the app is open, so a look at another screen doesn't lose the place.
let turnsSoFar = 0;

function Wheel() {
  const wheel = useRef<WheelHandle>(null);
  const [turns, setTurns] = useState(turnsSoFar);
  const [words, setWords] = useState(HINT);
  const [moving, setMoving] = useState<"off" | "asking" | "on">("off");
  const stop = useRef<(() => void) | null>(null);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      stop.current?.();
    };
  }, []);

  const count = (n: number) => {
    turnsSoFar = n;
    setTurns(n);
  };
  const movePhone = async () => {
    wakeSound();
    if (moving === "on") {
      stop.current?.();
      stop.current = null;
      setMoving("off");
      setWords(HINT);
      return;
    }
    setMoving("asking");
    const got = await listenToPhone((strength) => { if (strength > 0.04) wheel.current?.push(1.5 + 7.5 * strength); });
    if (!here.current) {
      if (got.ok) got.stop();
      return;
    }
    if (got.ok) {
      stop.current = got.stop;
      setMoving("on");
      setWords("Hold the phone upright and move it in small circles, as you would a wheel in your hand.");
      return;
    }
    setMoving("off");
    setWords(got.why === "refused"
      ? "The phone didn’t allow movement, so turn the wheel with your finger. Closing and opening the app lets you choose again."
      : "This device doesn’t share its movement. Turn the wheel with your finger.");
  };

  return (
    <Stage
      title="Prayer wheel"
      scene={<PrayerWheel handle={wheel} onTurn={() => count(turnsSoFar + 1)} onWrongWay={() => setWords(HINT)} />}
    >
      <p className="text-center leading-tight">
        <span className="font-display text-lg text-ink">Om mani padme hum</span>
        <span className="block text-sm text-muted tabular-nums">{turns === 1 ? "1 turn" : `${turns} turns`}</span>
      </p>
      <div className="flex gap-2">
        <button type="button" className={`${PRIMARY} flex-1 px-2`} onClick={() => { wakeSound(); wheel.current?.push(5); }}>Turn</button>
        <button type="button" aria-pressed={moving === "on"} disabled={moving === "asking"} className={`${BUTTON} flex-[1.6] px-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-deep`} onClick={() => void movePhone()}>
          <Icon name="phone" />{moving === "on" ? "Stop moving" : "Move the phone"}
        </button>
        <Reset label="Count from zero" onClick={() => count(0)} />
      </div>
      <p role="status" className={`${words === HINT ? "huge:sr-only short:sr-only" : ""} min-h-[3.7rem] text-center text-sm leading-snug text-muted text-balance`}>{words}</p>
    </Stage>
  );
}

/** The short chants, which are the ones repeated on beads. */
const MANTRAS = GROUPS.flatMap((g) => g.prayers).filter((p) => p.lines.length === 1);

function Beads() {
  const mala = useMala();
  const mantra = MANTRAS.find((m) => m.id === mala.mantra);
  const line = mantra?.lines[0];
  const ended = mala.at === BEADS;
  return (
    <Stage title="Beads" scene={<MalaStrand />}>
      <div className="flex min-h-[4.4rem] flex-col huge:min-h-0 short:min-h-0 items-center justify-center text-center leading-tight">
        {line && <p lang={line.spoken ? mantra.spokenLang : mantra.lang} className="font-display text-lg text-ink text-balance">{line.spoken ?? line.original}</p>}
        <p role="status" className="text-sm text-muted text-balance tabular-nums">
          {ended
            ? "One round, counted as 100. By custom the large bead isn’t crossed: pull again to turn the mala and go back."
            : mala.at === 0 && mala.rounds === 0
              ? "Pull a bead down for each recitation."
              : mala.at === 0
                ? "The mala is turned. The next round begins here."
                : `Bead ${mala.at} of ${BEADS}${mala.rounds ? `, after ${mala.rounds} ${mala.rounds === 1 ? "round" : "rounds"}` : ""}`}
        </p>
      </div>
      <div className="flex gap-2">
        <button type="button" className={`${PRIMARY} flex-1 px-2`} onClick={moveOn}>{ended ? "Turn and go on" : "Next bead"}</button>
        <Reset label="Start again at the large bead" onClick={() => setMala({ ...mala, at: 0, rounds: 0 })} />
      </div>
      <label className="flex items-center gap-3">
        <span className="text-sm font-semibold text-muted">Recite</span>
        <select value={mantra ? mantra.id : ""} onChange={(e) => setMala({ ...mala, mantra: e.target.value })} className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-xl border border-line-strong bg-panel px-3 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-accent">
          {MANTRAS.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          <option value="">My own words</option>
        </select>
      </label>
    </Stage>
  );
}
