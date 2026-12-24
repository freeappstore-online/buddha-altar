// What is going on that a reload would cut short: a sitting, music, a chant.
const busy = new Set<string>();

export function setBusy(what: string, on: boolean): void {
  if (on) busy.add(what);
  else busy.delete(what);
}

export const atRest = () => busy.size === 0;
