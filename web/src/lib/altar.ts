import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import { useSyncExternalStore } from "react";
import { type Buddha, DEFAULT_BUDDHA, isBuddha } from "../data/buddha";
import type { Offerings } from "../art/AltarScene";

// The altar is kept on this device only. Each offering is stored as the time
// it was made, so incense burns down and flowers fade while the app is closed.

export type Altar = {
  buddha: Buddha;
  prayer: string;
  candlesAt: number | null;
  incenseAt: number | null;
  incenseMinutes: number;
  flowersAt: number | null;
  waterAt: number | null;
  fruitAt: number | null;
  kept: string[];
};

const EMPTY: Altar = {
  buddha: DEFAULT_BUDDHA, prayer: "", candlesAt: null, incenseAt: null, incenseMinutes: 15,
  flowersAt: null, waterAt: null, fruitAt: null, kept: [],
};
const NAMESPACE = "buddha-altar";
const KEY = "altar";

const time = (v: unknown) => v === null || (typeof v === "number" && Number.isFinite(v));

export function isAltar(v: unknown): v is Altar {
  if (typeof v !== "object" || v === null) return false;
  const a = v as Record<string, unknown>;
  return (
    isBuddha(a.buddha) &&
    typeof a.prayer === "string" &&
    typeof a.incenseMinutes === "number" &&
    [a.candlesAt, a.incenseAt, a.flowersAt, a.waterAt, a.fruitAt].every(time) &&
    Array.isArray(a.kept) &&
    a.kept.every((k) => typeof k === "string")
  );
}

let current: Altar | null = null;
const listeners = new Set<() => void>();

function read(): Altar {
  if (current) return current;
  const saved = getPreference(NAMESPACE, KEY, isAltar);
  current = saved.ok && saved.value ? saved.value : EMPTY;
  return current;
}

/** Changes the altar. Returns false if this device refused to save it. */
export function change(patch: Partial<Altar>): boolean {
  current = { ...read(), ...patch };
  const saved = setPreference(NAMESPACE, KEY, current, isAltar);
  for (const l of listeners) l();
  return saved.ok;
}

export function useAltar(): Altar {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, read);
}

const DAY = 86_400_000;
const sameDay = (at: number | null, now: number) => at !== null && at <= now && new Date(at).toDateString() === new Date(now).toDateString();

/** What is on the altar at this moment. */
export function offeringsAt(a: Altar, now: number): Offerings {
  const burnt = a.incenseAt === null ? 1 : (now - a.incenseAt) / (a.incenseMinutes * 60_000);
  const age = a.flowersAt === null ? null : now - a.flowersAt;
  return {
    candles: sameDay(a.candlesAt, now),
    incense: burnt >= 1 || burnt < 0 ? 0 : 1 - burnt,
    flowers: age === null ? "none" : age < 3 * DAY ? "fresh" : "faded",
    water: sameDay(a.waterAt, now),
    fruit: sameDay(a.fruitAt, now),
    prayer: a.prayer.trim() !== "",
  };
}
