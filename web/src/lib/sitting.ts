import { useSyncExternalStore } from "react";
import { setBusy } from "./rest";
import { ringBowl } from "./sound";

// A quiet sitting, timed by the clock so it stays right if the phone is busy.
// It lives outside the screens, so moving to another tab does not end it.

export type Sitting = { state: "idle" } | { state: "sitting"; endsAt: number; minutes: number } | { state: "done"; minutes: number };

let now: Sitting = { state: "idle" };
let timer: number | undefined;
let lock: { release: () => Promise<void> } | null = null;
const listeners = new Set<() => void>();

function set(next: Sitting) {
  now = next;
  setBusy("sitting", next.state === "sitting");
  for (const l of listeners) l();
}

async function keepAwake() {
  // Some browsers have no wake lock, and a low battery can refuse it. The sitting goes on either way.
  if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
  try {
    const got = await navigator.wakeLock.request("screen");
    if (now.state === "sitting") lock = got;
    else void got.release();
  } catch {
    lock = null;
  }
}

function check() {
  if (now.state !== "sitting") return;
  if (Date.now() >= now.endsAt) {
    ringBowl(0.8);
    stop();
    set({ state: "done", minutes: now.minutes });
  }
}

function onVisible() {
  check();
  if (now.state === "sitting") void keepAwake();
}

function stop() {
  window.clearInterval(timer);
  document.removeEventListener("visibilitychange", onVisible);
  void lock?.release().catch(() => undefined);
  lock = null;
}

export function beginSitting(minutes: number) {
  stop();
  ringBowl(0.8);
  set({ state: "sitting", endsAt: Date.now() + minutes * 60_000, minutes });
  timer = window.setInterval(check, 500);
  document.addEventListener("visibilitychange", onVisible);
  void keepAwake();
}

export function endSitting() {
  stop();
  set({ state: "idle" });
}

export function useSitting(): Sitting {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, () => now);
}
