import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import { useSyncExternalStore } from "react";

// A mala has 108 beads and a larger guru bead, which is not counted and not crossed.
// At the end of a round the mala is turned, and the next round goes back the other way.

export const BEADS = 108;

/** `at` is the bead under the thumb, 0 being the guru bead. `rounds` counts full rounds. */
export type Mala = { at: number; rounds: number; mantra: string };

const EMPTY: Mala = { at: 0, rounds: 0, mantra: "mani" };
const whole = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;

export function isMala(v: unknown): v is Mala {
  if (typeof v !== "object" || v === null) return false;
  const m = v as Record<string, unknown>;
  return whole(m.at) && m.at <= BEADS && whole(m.rounds) && typeof m.mantra === "string";
}

/** Moves one bead on. After the last bead the mala is turned and a new round begins. */
export function nextBead(m: Mala): Mala {
  return toBead(m, m.at === BEADS ? 1 : m.at + 1);
}

/** Puts a bead under the thumb. Slipping back off the last bead takes its round back too. */
export function toBead(m: Mala, at: number): Mala {
  if (at === m.at) return m;
  const rounds = at === BEADS ? m.rounds + 1 : m.at === BEADS && at > BEADS / 2 ? Math.max(0, m.rounds - 1) : m.rounds;
  return { ...m, at, rounds };
}

let current: Mala | null = null;
const listeners = new Set<() => void>();

export function readMala(): Mala {
  if (!current) {
    const saved = getPreference("buddha-altar", "mala", isMala);
    current = saved.ok && saved.value ? saved.value : EMPTY;
  }
  return current;
}

export function setMala(next: Mala): void {
  if (next === current) return;
  current = next;
  // If the phone refuses to save, the count still goes on until the app is closed.
  setPreference("buddha-altar", "mala", next, isMala);
  for (const l of listeners) l();
}

export function useMala(): Mala {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, readMala);
}
