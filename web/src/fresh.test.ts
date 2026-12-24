import { expect, it } from "vitest";
import { FRESH_MS, updateOnOpen } from "./lib/fresh";

function setup() {
  const on: Record<string, () => void> = {};
  const page = { visibilityState: "visible" as DocumentVisibilityState, addEventListener: (k: string, f: () => void) => { on[k] = f; } };
  const s = { now: 0, waiting: false, started: 0 };
  const consider = updateOnOpen(page as never, () => s.waiting, () => { s.started++; return true; }, () => s.now);
  return { on, page, s, consider };
}

it("starts a waiting update once, just after opening", () => {
  const { s, consider } = setup();
  consider();
  expect(s.started).toBe(0);
  s.waiting = true;
  consider();
  consider();
  expect(s.started).toBe(1);
});
it("leaves a person alone once they have touched the app or been in it a while", () => {
  const a = setup();
  a.on.pointerdown!();
  a.s.waiting = true;
  a.consider();
  expect(a.s.started).toBe(0);
  const b = setup();
  b.s.waiting = true;
  b.s.now = FRESH_MS + 1;
  b.consider();
  expect(b.s.started).toBe(0);
  // Coming back to the app counts as opening it.
  b.on.visibilitychange!();
  expect(b.s.started).toBe(1);
});
