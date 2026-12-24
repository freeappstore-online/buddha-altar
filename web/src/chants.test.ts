import { expect, it } from "vitest";
import { GROUPS } from "./data/prayers";
import { RECORDINGS } from "./data/recordings";
import { clock, jumpFrom, tapMark } from "./lib/marks";

const chants = GROUPS.flatMap((g) => g.prayers);

it("gives every chant an address of its own and words to say", () => {
  expect(new Set(chants.map((c) => c.id)).size).toBe(chants.length);
  for (const c of chants) {
    for (const l of c.lines) {
      expect(l.original || l.english, c.id).toBeTruthy();
      expect([l.original, l.spoken ?? "", l.english].join(""), c.id).not.toMatch(/[|]|undefined/);
    }
  }
});

it("has one reading for each character of the Chinese chants", () => {
  // Each syllable has one vowel group, and an apostrophe or space parts two that would run together.
  const syllables = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[aeiou]+/g)?.length ?? 0;
  for (const c of chants.filter((x) => x.lang === "zh-Hant" && x.id !== "compassion")) {
    for (const l of c.lines) {
      const characters = l.original.replace(/\s/g, "").length;
      expect(syllables(l.spoken!), `${c.id}: ${l.original} ${l.spoken}`).toBeLessThanOrEqual(characters);
      expect(syllables(l.spoken!), `${c.id}: ${l.original}`).toBeGreaterThanOrEqual(characters - 3);
    }
  }
});

it("has words and a named source for every recording", () => {
  for (const [id, r] of Object.entries(RECORDINGS)) {
    expect(chants.some((c) => c.id === id), id).toBe(true);
    expect(r.src).toMatch(/^https:\/\/.+\.mp3$/);
    expect(r.by && r.licence).toBeTruthy();
  }
});

it("marks a start, then an end, then clears", () => {
  const a = tapMark({}, 10);
  expect(a.from).toBeCloseTo(9.6);
  expect(tapMark(a, 10.2).to).toBeUndefined();
  const b = tapMark(a, 15);
  expect(b).toMatchObject({ to: 15 });
  expect(jumpFrom(b, 14.9)).toBeUndefined();
  expect(jumpFrom(b, 15.1)).toBeCloseTo(9.6);
  expect(tapMark(b, 12)).toEqual({});
  expect(tapMark(a, 3).from).toBeCloseTo(2.6);
});

it("writes the time", () => expect(clock(133.7)).toBe("2:13"));
