import { expect, it } from "vitest";
import { BEADS, type Mala, isMala, nextBead, toBead } from "./lib/mala";
import { swing } from "./lib/motion";

const start: Mala = { at: 0, rounds: 0, mantra: "mani" };

it("counts 108 beads to a round and then goes back from the first", () => {
  let m = start;
  for (let i = 0; i < BEADS; i++) m = nextBead(m);
  expect(m).toMatchObject({ at: 108, rounds: 1 });
  m = nextBead(m);
  expect(m).toMatchObject({ at: 1, rounds: 1 });
  for (let i = 1; i < BEADS; i++) m = nextBead(m);
  expect(m).toMatchObject({ at: 108, rounds: 2 });
});
it("does not count a round twice when a bead slips back", () => {
  const end = toBead({ ...start, at: 107 }, 108);
  expect(toBead(toBead(end, 105), 108).rounds).toBe(1);
});
it("refuses a damaged count", () => {
  expect(isMala(start)).toBe(true);
  expect(isMala({ ...start, at: 109 })).toBe(false);
  expect(isMala({ ...start, rounds: -1 })).toBe(false);
});
it("rests while the phone is held and turns when it is swung", () => {
  expect(swing({ x: 0.3, y: 0.2, z: 0.4 }, { alpha: 10, beta: 8, gamma: 5 })).toBe(0);
  expect(swing({ x: 3, y: 2, z: 0 }, null)).toBeGreaterThan(0.2);
  expect(swing(null, { alpha: 200, beta: 0, gamma: 0 })).toBeGreaterThan(0.2);
  expect(swing({ x: 90, y: 0, z: 0 }, null)).toBe(1);
});
