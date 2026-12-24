import { useToast } from "@freeappstore/sdk/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { GROUPS, type Prayer } from "../data/prayers";
import { change, useAltar } from "../lib/altar";
import { keepBeat, ringBell, soundOn, stopBeat } from "../lib/sound";
import { BUTTON, Choice, Icon, ScreenTitle } from "../ui";

const SPEEDS = [
  { value: 40, label: "Slow" },
  { value: 60, label: "Steady" },
  { value: 84, label: "Quick" },
];

export function Prayers() {
  const { prayer } = useAltar();
  const toast = useToast();
  const [speed, setSpeed] = useState(60);
  const [beating, setBeating] = useState(false);
  const warned = useRef(false);

  // The beat stops when the person leaves this screen or puts the phone away.
  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === "hidden") {
        stopBeat();
        setBeating(false);
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stopBeat();
    };
  }, []);

  const needSound = useCallback(() => {
    if (soundOn()) return false;
    toast.show("Sound is off. You can turn it on in Settings.", { variant: "info" });
    return true;
  }, [toast]);

  const toggleBeat = () => {
    if (beating) {
      stopBeat();
      setBeating(false);
    } else if (!needSound()) {
      keepBeat(speed);
      setBeating(true);
    }
  };
  const bell = () => {
    if (!needSound()) ringBell();
  };
  const write = (text: string) => {
    const saved = change({ prayer: text });
    if (!saved && !warned.current) toast.show("This phone didn’t save your prayer. Copy it somewhere safe.", { variant: "error" });
    warned.current = !saved;
  };

  const instruments = (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={BUTTON} aria-pressed={beating} onClick={toggleBeat}>
        <Icon name="fish" /> {beating ? "Stop the wooden fish" : "Wooden fish"}
      </button>
      <button type="button" className={BUTTON} onClick={bell}>
        <Icon name="bell" /> Bell
      </button>
    </div>
  );

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <ScreenTitle>Prayers</ScreenTitle>
      <section aria-label="Keeping time" className="grid gap-3">
        {instruments}
        <Choice
          legend="Beat of the wooden fish"
          name="speed"
          value={speed}
          options={SPEEDS}
          onChange={(v) => {
            setSpeed(v);
            if (beating) keepBeat(v);
          }}
        />
      </section>

      {GROUPS.map((g) => (
        <section key={g.title} className="grid gap-2">
          <h2 className="text-lg text-ink">{g.title}</h2>
          {g.prayers.map((p) => (
            <PrayerCard key={p.id} prayer={p} instruments={instruments} />
          ))}
        </section>
      ))}

      <section className="grid gap-2">
        <h2 className="text-lg text-ink"><label htmlFor="own">Your own prayer</label></h2>
        <textarea
          id="own"
          rows={5}
          maxLength={4000}
          value={prayer}
          onChange={(e) => write(e.target.value)}
          aria-describedby="own-note"
          className="w-full rounded-xl border border-line-strong bg-panel p-3 leading-relaxed text-ink focus-visible:outline-2 focus-visible:outline-accent"
        />
        <p id="own-note" className="text-sm text-muted">It stays on this phone, and a folded slip appears on your altar.</p>
      </section>
    </div>
  );
}

function PrayerCard({ prayer, instruments }: { prayer: Prayer; instruments: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="group rounded-xl border border-line bg-panel" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-2 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        {prayer.title}
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted transition-transform group-open:rotate-180">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      {open && (
        <div className="grid gap-4 px-4 pb-4">
          <p className="text-sm text-muted">{prayer.about}</p>
          <ol className="grid gap-4">
            {prayer.lines.map((l) => (
              <li key={l.original + l.english}>
                {l.original && <p lang={prayer.lang} className="text-lg leading-relaxed text-ink">{l.original}</p>}
                {l.spoken && <p lang={prayer.spokenLang} className="text-ink">{l.spoken}</p>}
                <p className={l.original ? "text-sm text-muted" : "leading-relaxed text-ink"}>{l.english}</p>
              </li>
            ))}
          </ol>
          {instruments}
        </div>
      )}
    </details>
  );
}
