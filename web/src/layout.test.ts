import { expect, test } from "vitest";
import { splitPages } from "./ui";

test("items fill a page and the rest go on", () => {
  expect(splitPages([40, 40, 40], 100, 12)).toEqual([[0, 1], [2]]);
});
test("an item taller than the page gets a page of its own", () => {
  expect(splitPages([20, 300, 20], 100, 12)).toEqual([[0], [1], [2]]);
});
test("no item is lost or repeated at any height", () => {
  const heights = Array.from({ length: 40 }, (_, i) => 20 + ((i * 37) % 90));
  for (let room = 60; room < 900; room += 35) expect(splitPages(heights, room, 12).flat()).toEqual(heights.map((_, i) => i));
});
test("nothing to show is one empty page", () => {
  expect(splitPages([], 100, 12)).toEqual([[]]);
});
