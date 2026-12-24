// Import this module once from the browser entry point after installing SDK >=0.16.39.
import { getPwaUpdateAvailable, startPwa, subscribePwaUpdates } from "@freeappstore/sdk/pwa";
import { updateOnOpen } from "../lib/fresh";
import { atRest } from "../lib/rest";

// The production worker is absent during Vite development. Use build + preview for PWA QA.
export const pwa = startPwa({ enabled: import.meta.env.PROD, reloadOnActivate: true });
// A reload would cut these short, whether the update starts by itself or from Settings.
pwa.addBusyGuard(() => !atRest());
subscribePwaUpdates(updateOnOpen(document, getPwaUpdateAvailable, pwa.activate));
