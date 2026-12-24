// Turning the prayer wheel by moving the phone in a small circle, the way a
// hand-held wheel is kept going by a slight turn of the wrist.

type Reading = { x: number | null; y: number | null; z: number | null } | null;
type Turning = { alpha: number | null; beta: number | null; gamma: number | null } | null;

const size = (...parts: (number | null | undefined)[]) => Math.hypot(...parts.map((p) => p ?? 0));

/** How hard the phone is being swung, from 0 (held still) to 1. */
export function swing(acceleration: Reading, rotation: Turning): number {
  // A hand is never quite still, so small shakes count as rest.
  const moved = (size(acceleration?.x, acceleration?.y, acceleration?.z) - 0.9) / 7;
  const turned = (size(rotation?.alpha, rotation?.beta, rotation?.gamma) - 45) / 320;
  return Math.min(1, Math.max(0, moved, turned));
}

export type Listening = { ok: true; stop: () => void } | { ok: false; why: "refused" | "missing" };

/** Call this straight from a tap: an iPhone shows its permission question only then. */
export async function listenToPhone(onSwing: (strength: number) => void): Promise<Listening> {
  if (typeof DeviceMotionEvent === "undefined") return { ok: false, why: "missing" };
  const ask = (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
  if (ask) {
    try {
      if ((await ask.call(DeviceMotionEvent)) !== "granted") return { ok: false, why: "refused" };
    } catch {
      return { ok: false, why: "refused" };
    }
  }
  return new Promise((resolve) => {
    let lock: { release: () => Promise<void> } | null = null;
    let stopped = false;
    let heard = false;
    let steady = 0;
    const stop = () => {
      stopped = true;
      window.removeEventListener("devicemotion", hear);
      void lock?.release().catch(() => undefined);
      lock = null;
    };
    const hear = (e: DeviceMotionEvent) => {
      // A computer can send one empty reading, which is not a phone being moved.
      if (e.acceleration?.x == null && e.rotationRate?.alpha == null) return;
      if (!heard) {
        heard = true;
        resolve({ ok: true, stop });
        // Nothing touches the screen while the phone is swung, so ask it not to go dark. It may say no.
        navigator.wakeLock?.request("screen").then((got) => {
          if (stopped) void got.release();
          else lock = got;
        }, () => undefined);
      }
      steady += (swing(e.acceleration, e.rotationRate) - steady) * 0.15;
      onSwing(steady);
    };
    window.addEventListener("devicemotion", hear);
    window.setTimeout(() => {
      if (heard) return;
      stop();
      resolve({ ok: false, why: "missing" });
    }, 1500);
  });
}
