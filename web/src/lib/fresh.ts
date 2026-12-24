// Decides when a waiting update may start by itself. An installed page keeps
// running its old version until an update is switched on, so without this a
// person could go on seeing yesterday's app. The page reloads as it switches,
// so it only does so in the first moments after opening, before a touch.

export const FRESH_MS = 15_000;

type Page = Pick<Document, "addEventListener" | "visibilityState">;

export function updateOnOpen(page: Page, waiting: () => boolean, activate: () => boolean, clock: () => number = Date.now) {
  let openedAt = clock();
  let touched = false;
  let tried = false;
  const consider = () => {
    if (touched || tried || page.visibilityState !== "visible" || clock() - openedAt > FRESH_MS || !waiting()) return;
    // One try for each opening, so a failed update can't go round and round.
    tried = true;
    activate();
  };
  const touch = () => { touched = true; };
  for (const kind of ["pointerdown", "keydown"]) page.addEventListener(kind, touch, { capture: true, passive: true });
  page.addEventListener("visibilitychange", () => {
    if (page.visibilityState !== "visible") return;
    openedAt = clock();
    touched = false;
    tried = false;
    consider();
  });
  return consider;
}
