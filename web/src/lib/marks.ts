// The stretch of a recording that the learner asked to hear again and again.
export type Marks = { from?: number; to?: number };

/** A thumb is a little late, so the start is set back slightly. */
const LATE = 0.4;

/** Each tap moves on: mark the start, mark the end, then clear. */
export function tapMark({ from, to }: Marks, at: number): Marks {
  if (to !== undefined) return {};
  if (from === undefined || at - from < 1) return { from: Math.max(0, at - LATE) };
  return { from, to: at };
}

/** Where to jump to, if the recording has run past the end of the marked stretch. */
export const jumpFrom = ({ from, to }: Marks, at: number): number | undefined => (from !== undefined && to !== undefined && at >= to ? from : undefined);

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
