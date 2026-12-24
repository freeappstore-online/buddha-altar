import { expect, it } from "vitest";
import { DEFAULT_BUDDHA } from "./data/buddha";
import { SAYINGS, noteFor, sayingFor, sayingId } from "./data/sayings";
import { type Altar, isAltar, offeringsAt } from "./lib/altar";
import * as samples from "./lib/samples";

const empty: Altar = { buddha: DEFAULT_BUDDHA, prayer: "", candlesAt: null, incenseAt: null, incenseMinutes: 15, flowersAt: null, waterAt: null, fruitAt: null, kept: [] };
const noon = new Date(2026, 4, 1, 12).getTime();
const MIN = 60_000;
const DAY = 86_400_000;

it("gives every saying a reference of its own", () => {
  expect(new Set(SAYINGS.map(sayingId)).size).toBe(SAYINGS.length);
  for (const s of SAYINGS) expect(s.text).toMatch(/[.!?]$/);
});

it("keeps one saying for the whole local day and changes it the next", () => {
  expect(sayingFor(new Date(2026, 4, 1, 0, 1))).toBe(sayingFor(new Date(2026, 4, 1, 23, 59)));
  expect(sayingFor(new Date(2026, 4, 2, 0, 1))).not.toBe(sayingFor(new Date(2026, 4, 1, 23, 59)));
});

it("explains old words only where they appear", () => {
  const verse = (n: string) => SAYINGS.find((s) => s.verse === n)!;
  expect(noteFor(verse("276"))).toContain("Mara");
  expect(noteFor(verse("369"))).toContain("monk");
  expect(noteFor(verse("5"))).toBeUndefined();
});

it("burns incense down and lets it go out", () => {
  const lit = { ...empty, incenseAt: noon };
  expect(offeringsAt(lit, noon).incense).toBe(1);
  expect(offeringsAt(lit, noon + 7.5 * MIN).incense).toBeCloseTo(0.5);
  expect(offeringsAt(lit, noon + 15 * MIN).incense).toBe(0);
});

it("clears daily offerings overnight and fades flowers after three days", () => {
  const full = { ...empty, candlesAt: noon, waterAt: noon, fruitAt: noon, flowersAt: noon };
  expect(offeringsAt(full, noon + 60 * MIN)).toMatchObject({ candles: true, water: true, fruit: true, flowers: "fresh" });
  expect(offeringsAt(full, noon + DAY)).toMatchObject({ candles: false, water: false, fruit: false, flowers: "fresh" });
  expect(offeringsAt(full, noon + 4 * DAY).flowers).toBe("faded");
});

it("refuses a damaged save", () => {
  expect(isAltar(JSON.parse(JSON.stringify(empty)))).toBe(true);
  expect(isAltar({ ...empty, buddha: { ...DEFAULT_BUDDHA, form: "robot" } })).toBe(false);
  expect(isAltar(null)).toBe(false);
});

it("makes sounds that start and end quietly and never clip", () => {
  for (const s of [samples.templeBell(), samples.singingBowl(220), samples.woodenFish(), samples.pluckedString(196)]) {
    expect(Math.abs(s[0]!)).toBeLessThan(0.01);
    expect(Math.abs(s[s.length - 1]!)).toBeLessThan(0.01);
    expect(s.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(0.86);
  }
});

it("stretches the echo to the phone's own sample rate", () => {
  const room = samples.hall(11);
  for (const rate of [44100, 48000]) {
    const out = samples.atRate(room, rate);
    expect(out.length / rate).toBeCloseTo(room.length / samples.RATE, 3);
    expect(out[rate]).toBeCloseTo(room[samples.RATE]!, 5);
  }
});
