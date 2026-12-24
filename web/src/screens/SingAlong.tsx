import { useSetting, useToast } from "@freeappstore/sdk/ui";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Recording } from "../data/recordings";
import { type Marks, clock, jumpFrom, tapMark } from "../lib/marks";
import { setBusy } from "../lib/rest";
import { soundOn } from "../lib/sound";
import { BUTTON, Icon, PRIMARY, Pages } from "../ui";

const RATES = [1, 0.85, 0.7];
const BACK = 5;
/** A small button with a picture over one word. The marks win over the padding in BUTTON. */
export const TOOL = `${BUTTON} w-16 flex-col gap-0.5! px-0! py-1! text-xs leading-tight whitespace-nowrap`;

type Props = { recording: Recording; items: { key: string; node: ReactNode }[]; left: ReactNode; right: ReactNode };

/** The words of a chant over a real recording of it, with the tools for learning it by ear. */
export function SingAlong({ recording, items, left, right }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const toast = useToast();
  const [volume] = useSetting<number>("volume");
  const [begun, setBegun] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);
  const [rate, setRate] = useState(1);
  const [marks, setMarks] = useState<Marks>({});
  const long = begun && !recording.loop;

  useEffect(() => {
    const el = audio.current;
    return () => el?.pause();
  }, []);

  // The screen stays lit while someone reads along, and an update waits until they have finished.
  useEffect(() => {
    setBusy("chant", playing);
    if (!playing) return;
    let lock: { release: () => Promise<void> } | undefined;
    let over = false;
    const hold = async () => {
      if (document.visibilityState !== "visible") return;
      const got = await navigator.wakeLock?.request("screen").catch(() => undefined);
      if (over) void got?.release();
      else lock = got;
    };
    void hold();
    document.addEventListener("visibilitychange", hold);
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", hold);
      void lock?.release().catch(() => undefined);
      setBusy("chant", false);
    };
  }, [playing]);

  const failed = () => {
    setPlaying(false);
    setWaiting(false);
    setBegun(false);
    toast.show("The recording didn’t load. Check your internet and try again.", { variant: "error" });
  };

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) return el.pause();
    if (!soundOn()) {
      toast.show("Sound is off. You can turn it on in Settings.", { variant: "info" });
      return;
    }
    window.dispatchEvent(new Event("chant-begins"));
    // After a failure the same address has to be asked for again.
    if (el.error) el.load();
    el.volume = (volume ?? 80) / 100;
    el.playbackRate = rate;
    setBegun(true);
    setWaiting(true);
    // A recording that can't load is reported by onError.
    el.play().catch(() => setWaiting(false));
  };

  const seek = (to: number) => {
    if (!audio.current) return;
    audio.current.currentTime = to;
    setAt(to);
  };
  const tick = () => {
    const now = audio.current?.currentTime ?? 0;
    const back = jumpFrom(marks, now);
    if (back === undefined) setAt(now);
    else seek(back);
  };
  const slower = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length]!;
    if (audio.current) audio.current.playbackRate = next;
    setRate(next);
  };
  const mark = () => {
    const next = tapMark(marks, audio.current?.currentTime ?? 0);
    setMarks(next);
    if (next.to !== undefined) seek(next.from ?? 0);
  };

  return (
    <>
      <Pages
        items={items}
        what="page"
        left={long ? <button type="button" className={TOOL} aria-label={`Back ${BACK} seconds`} onClick={() => seek(Math.max(marks.from ?? 0, at - BACK))}><Icon name="reset" size={20} />{BACK} sec</button> : left}
        right={long ? (
          <button type="button" onClick={mark} className={`${TOOL} ${marks.from === undefined ? "" : "border-accent bg-accent-soft text-accent-deep"}`}>
            <Icon name="repeat" size={20} />{marks.from === undefined ? "Repeat" : marks.to === undefined ? "To here" : "Stop"}
          </button>
        ) : right}
      />
      <div role="group" aria-label="Recording" className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={toggle} aria-label={begun ? (playing ? "Pause" : "Play") : undefined} className={`${PRIMARY} ${begun ? "w-14 shrink-0 px-0" : "flex-1"}`}>
          <Icon name={playing ? "pause" : "play"} size={20} filled />{!begun && (recording.loop ? "Chant along" : "Play and sing along")}
        </button>
        {begun && (
          <>
            {recording.loop ? (
              <p className="min-w-0 flex-1 text-center text-sm text-muted">{waiting ? "Loading" : playing ? "Repeats until you pause" : "Paused"}</p>
            ) : (
              <>
                <input
                  type="range"
                  aria-label="Place in the recording"
                  aria-valuetext={clock(at)}
                  min={0}
                  max={length || 1}
                  step={0.5}
                  value={Math.min(at, length || 1)}
                  disabled={!length}
                  onChange={(e) => {
                    setMarks({});
                    seek(Number(e.target.value));
                  }}
                  className="h-11 min-w-0 flex-1 cursor-pointer accent-accent"
                />
                <p className="shrink-0 text-center text-xs text-muted tabular-nums">{waiting ? "Loading" : <>{clock(at)}<br />{clock(length)}</>}</p>
              </>
            )}
            <button type="button" className={`${TOOL} shrink-0`} aria-label={`Speed ${rate}`} onClick={slower}><span className="text-sm">{rate}×</span>Speed</button>
          </>
        )}
      </div>
      {/* Said, not shown: a message on screen would cover the button to tap next. */}
      <p role="status" className="sr-only">{marks.from !== undefined && marks.to === undefined && "The start is marked. Tap again where the line ends."}</p>
      <audio
        ref={audio}
        src={recording.src}
        preload="none"
        loop={recording.loop}
        onPlaying={(e) => {
          e.currentTarget.playbackRate = rate;
          setPlaying(true);
          setWaiting(false);
        }}
        onWaiting={() => setWaiting(true)}
        onPause={() => {
          setPlaying(false);
          setWaiting(false);
        }}
        onEnded={() => seek(marks.from ?? 0)}
        onTimeUpdate={tick}
        onDurationChange={(e) => setLength(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onError={() => begun && failed()}
      />
    </>
  );
}
