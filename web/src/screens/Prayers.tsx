import { useToast } from "@freeappstore/sdk/ui";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { GROUPS, type Group, type Prayer } from "../data/prayers";
import { RECORDINGS } from "../data/recordings";
import { change, useAltar } from "../lib/altar";
import { keepBeat, ringBell, soundOn, stopBeat } from "../lib/sound";
import { BUTTON, Icon, Pages, ScreenTitle } from "../ui";
import { SingAlong } from "./SingAlong";

// Three steps, each one screen high: the traditions, the chants of one, and the chant itself.
// The step is kept in the address, so the phone's own Back works.

const OWN = "own";
/** The chants with a recording, together in one list as well as each in its tradition. */
const SING: Group = { title: "Sing along", prayers: GROUPS.flatMap((g) => g.prayers).filter((p) => RECORDINGS[p.id]) };
const LISTS = [SING, ...GROUPS];
const SPEEDS = [
  { rate: 0, label: "Off" },
  { rate: 40, label: "Slow" },
  { rate: 60, label: "Steady" },
  { rate: 84, label: "Quick" },
];

const place = () => new URLSearchParams(window.location.search).get("open") ?? "";

export function Prayers() {
  const [open, setOpen] = useState(place);
  useEffect(() => {
    const sync = () => setOpen(place());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  // The list a chant was opened from, so its Back button returns there.
  const from = useRef("");
  const go = (to: string) => {
    if (LISTS.some((g) => g.title === to)) from.current = to;
    window.history.pushState(null, "", to ? `/prayers?open=${encodeURIComponent(to)}` : "/prayers");
    setOpen(to);
  };

  const list = LISTS.find((g) => g.title === open);
  const home = GROUPS.find((g) => g.prayers.some((p) => p.id === open));
  const prayer = home?.prayers.find((p) => p.id === open);

  if (open === OWN) return <OwnPrayer onBack={() => go("")} />;
  if (home && prayer) return <Reader key={prayer.id} prayer={prayer} onBack={() => go(from.current || home.title)} />;
  if (list) return <ChantList key={list.title} group={list} onOpen={go} onBack={() => go("")} />;
  return <Traditions onOpen={go} />;
}

function Screen({ title, onBack, children }: { title: string; onBack?: () => void; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (onBack) heading.current?.focus();
    // Only when the step opens, so reading is not interrupted.
  }, []);
  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col gap-2">
      {onBack ? (
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className={`${BUTTON} w-11 shrink-0 px-0`} aria-label="Back" onClick={onBack}><Icon name="back" /></button>
          <h1 ref={heading} tabIndex={-1} data-fas-page-heading="" className="line-clamp-2 min-w-0 flex-1 text-lg leading-tight text-ink outline-none">{title}</h1>
        </div>
      ) : <ScreenTitle>{title}</ScreenTitle>}
      {children}
    </div>
  );
}

const ROW = `${BUTTON} w-full justify-between! px-4 text-left`;

function Traditions({ onOpen }: { onOpen: (id: string) => void }) {
  const items = useMemo(
    () => [
      ...LISTS.map((g) => ({
        key: g.title,
        node: (
          <button type="button" className={ROW} onClick={() => onOpen(g.title)}>
            <span className="flex items-center gap-2">{g === SING && <Icon name="music" size={18} />}{g.title}</span>
            <span className="text-sm font-normal text-muted">{g.prayers.length}</span>
          </button>
        ),
      })),
      { key: OWN, node: <button type="button" className={ROW} onClick={() => onOpen(OWN)}><span>Your own prayer</span><Icon name="next" size={18} /></button> },
    ],
    [],
  );
  return <Screen title="Chants"><Pages items={items} what="page" /></Screen>;
}

function ChantList({ group, onOpen, onBack }: { group: Group; onOpen: (id: string) => void; onBack: () => void }) {
  const items = useMemo(
    () => group.prayers.map((p) => ({
      key: p.id,
      node: <button type="button" className={ROW} onClick={() => onOpen(p.id)}><span>{p.title}</span>{RECORDINGS[p.id] ? <span className="flex text-accent"><Icon name="music" size={18} /><span className="sr-only">With a recording</span></span> : <Icon name="next" size={18} />}</button>,
    })),
    [group],
  );
  return <Screen title={group.title} onBack={onBack}><Pages items={items} what="page" /></Screen>;
}

const LINK = "text-accent underline underline-offset-2";

/** Who made what is shown or heard, as their licences ask. */
function Credits({ prayer }: { prayer: Prayer }) {
  const recording = RECORDINGS[prayer.id];
  const notes = [
    ...(recording ? [{ text: `Recording: ${recording.by}.`, ...recording }] : []),
    ...(prayer.credit ? [prayer.credit] : []),
  ];
  return (
    <div className="grid gap-1 text-xs leading-snug text-muted">
      {recording && !recording.loop && <p>To learn a line, tap Repeat where it starts and again where it ends. Speed slows it down.</p>}
      {notes.map((n) => (
        <p key={n.text}>
          {n.text} <a className={LINK} href={n.page} target="_blank" rel="noreferrer">Source</a>, <a className={LINK} href={n.licenceUrl} target="_blank" rel="noreferrer">{n.licence}</a>
        </p>
      ))}
    </div>
  );
}

function Reader({ prayer, onBack }: { prayer: Prayer; onBack: () => void }) {
  const recording = RECORDINGS[prayer.id];
  const items = useMemo(
    () => [
      { key: "about", node: <p className="text-sm leading-snug text-muted">{prayer.about}</p> },
      ...(recording || prayer.credit ? [{ key: "credits", node: <Credits prayer={prayer} /> }] : []),
      ...prayer.lines.map((l, i) => ({
        key: String(i),
        node: (
          <>
            {l.original && <p lang={prayer.lang} className="text-lg leading-snug text-ink">{l.original}</p>}
            {l.spoken && <p lang={prayer.spokenLang} className="leading-snug text-ink">{l.spoken}</p>}
            {l.english && <p className={l.original ? "text-sm leading-snug text-muted" : "leading-relaxed text-ink"}>{l.english}</p>}
          </>
        ),
      })),
    ],
    [prayer],
  );
  return (
    <Screen title={prayer.title} onBack={onBack}>
      {recording
        ? <SingAlong recording={recording} items={items} left={<WoodenFish />} right={<Bell />} />
        : <Pages items={items} what="page" left={<WoodenFish />} right={<Bell />} />}
    </Screen>
  );
}

/** Each tap goes on to the next speed, and then to silence. */
function WoodenFish() {
  const toast = useToast();
  const [speed, setSpeed] = useState(0);
  // The beat stops when the person leaves the chant or puts the phone away.
  useEffect(() => {
    const hide = () => {
      if (document.visibilityState !== "hidden") return;
      stopBeat();
      setSpeed(0);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stopBeat();
    };
  }, []);
  const tap = () => {
    const next = (speed + 1) % SPEEDS.length;
    if (next && !soundOn()) {
      toast.show("Sound is off. You can turn it on in Settings.", { variant: "info" });
      return;
    }
    if (next) keepBeat(SPEEDS[next]!.rate);
    else stopBeat();
    setSpeed(next);
  };
  return (
    <button type="button" aria-label={`Wooden fish beat: ${SPEEDS[speed]!.label}`} onClick={tap} className={`${BUTTON} w-16 flex-col gap-0 px-0 py-1 text-xs ${speed ? "border-accent bg-accent-soft text-accent-deep" : ""}`}>
      <Icon name="fish" size={20} />{speed ? SPEEDS[speed]!.label : "Beat"}
    </button>
  );
}

function Bell() {
  const toast = useToast();
  const tap = () => {
    if (!ringBell()) toast.show(soundOn() ? "This phone couldn’t play the sound." : "Sound is off. You can turn it on in Settings.", { variant: "info" });
  };
  return (
    <button type="button" onClick={tap} className={`${BUTTON} w-16 flex-col gap-0 px-0 py-1 text-xs`}>
      <Icon name="bell" size={20} />Bell
    </button>
  );
}

function OwnPrayer({ onBack }: { onBack: () => void }) {
  const { prayer } = useAltar();
  const toast = useToast();
  const warned = useRef(false);
  const write = (text: string) => {
    const saved = change({ prayer: text });
    if (!saved && !warned.current) toast.show("This phone didn’t save your prayer. Copy it somewhere safe.", { variant: "error" });
    warned.current = !saved;
  };
  return (
    <Screen title="Your own prayer" onBack={onBack}>
      <textarea
        maxLength={4000}
        value={prayer}
        onChange={(e) => write(e.target.value)}
        aria-label="Your own prayer"
        aria-describedby="own-note"
        className="min-h-32 w-full flex-1 resize-none rounded-xl border border-line-strong bg-panel p-3 leading-relaxed text-ink focus-visible:outline-2 focus-visible:outline-accent"
      />
      <p id="own-note" className="shrink-0 text-sm text-muted">It stays on this phone, and a folded slip appears on your altar.</p>
    </Screen>
  );
}
