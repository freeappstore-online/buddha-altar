// Every sound in the app is calculated here, sample by sample. There are no
// recordings. These functions touch no browser API, so they can be checked in
// Node by writing the samples to a file.

export const RATE = 22050;

type Partial_ = { hz: number; level: number; /** Seconds to fall by 60 dB. */ fall: number };

/** Adds decaying sine waves. Each one is a two-multiply recursion, so long bells stay cheap on a phone. */
function ring(seconds: number, partials: Partial_[], attack: number): Float32Array {
  const n = Math.floor(seconds * RATE);
  const out = new Float32Array(n);
  for (const p of partials) {
    const w = (2 * Math.PI * p.hz) / RATE;
    const r = Math.pow(0.001, 1 / (p.fall * RATE));
    const a = 2 * r * Math.cos(w);
    const b = -r * r;
    let y1 = 0;
    let y2 = -p.level * Math.sin(w) / r;
    for (let i = 0; i < n; i++) {
      const y = a * y1 + b * y2;
      out[i]! += y;
      y2 = y1;
      y1 = y;
    }
  }
  const rise = Math.max(1, Math.floor(attack * RATE));
  for (let i = 0; i < rise; i++) out[i]! *= i / rise;
  const tail = Math.floor(0.25 * n);
  for (let i = 0; i < tail; i++) out[n - 1 - i]! *= i / tail;
  return normalise(out, 0.85);
}

function normalise(x: Float32Array, peak: number): Float32Array {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i]! *= peak / m;
  return x;
}

/** A steady pseudo-random sequence, so the sounds are the same every time. */
function noise(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 2147483648 - 1;
  };
}

/** A large hanging temple bell: a low hum, close pairs that beat slowly, and a long tail. */
export function templeBell(): Float32Array {
  return ring(11, [
    { hz: 70.3, level: 0.3, fall: 22 },
    { hz: 184.9, level: 0.05, fall: 14 },
    { hz: 191.6, level: 1, fall: 14 },
    { hz: 192.1, level: 0.35, fall: 13 },
    { hz: 286.4, level: 0.5, fall: 6 },
    { hz: 294.1, level: 0.55, fall: 5.5 },
    { hz: 299.6, level: 0.27, fall: 7 },
    { hz: 374.6, level: 0.6, fall: 5 },
    { hz: 391.9, level: 0.15, fall: 3.5 },
    { hz: 452.6, level: 0.3, fall: 3.6 },
    { hz: 514.2, level: 0.12, fall: 2.4 },
    { hz: 804.6, level: 0.1, fall: 1.4 },
    { hz: 1210, level: 0.06, fall: 0.6 },
  ], 0.006);
}

/** A hand-sized singing bowl, tuned by its lowest note. */
export function singingBowl(hz: number): Float32Array {
  return ring(9, [
    { hz, level: 1, fall: 12 },
    { hz: hz * 1.0028, level: 0.7, fall: 11 },
    { hz: hz * 2.77, level: 0.42, fall: 6.5 },
    { hz: hz * 2.783, level: 0.2, fall: 6 },
    { hz: hz * 5.18, level: 0.16, fall: 2.8 },
    { hz: hz * 8.16, level: 0.05, fall: 1.1 },
  ], 0.012);
}

/** The hollow knock of a wooden fish. */
export function woodenFish(): Float32Array {
  const body = ring(0.42, [
    { hz: 392, level: 1, fall: 0.2 },
    { hz: 409, level: 0.45, fall: 0.17 },
    { hz: 655, level: 0.4, fall: 0.11 },
    { hz: 1080, level: 0.2, fall: 0.06 },
  ], 0.001);
  const rnd = noise(7);
  let low = 0;
  for (let i = 0; i < 0.02 * RATE; i++) {
    low += 0.35 * (rnd() - low);
    body[i]! += low * 0.5 * Math.min(1, i / 12) * Math.exp(-i / (0.004 * RATE));
  }
  return normalise(body, 0.85);
}

/** One wooden bead touching the next. */
export function beadClick(): Float32Array {
  return ring(0.12, [
    { hz: 1480, level: 1, fall: 0.05 },
    { hz: 2310, level: 0.5, fall: 0.035 },
    { hz: 3720, level: 0.2, fall: 0.02 },
  ], 0.0012);
}

/** A softly plucked string (Karplus and Strong's method). */
export function pluckedString(hz: number): Float32Array {
  const n = Math.floor(4 * RATE);
  const out = new Float32Array(n);
  // The loop itself adds half a sample either side, so the line is a little longer than one wave.
  const length = RATE / hz + 0.5;
  const size = Math.floor(length);
  const frac = length - size;
  const line = new Float32Array(size + 1);
  const rnd = noise(Math.round(hz * 13));
  let soft = 0;
  let softer = 0;
  let middle = 0;
  for (let i = 0; i <= size; i++) {
    soft += 0.22 * (rnd() - soft);
    softer += 0.22 * (soft - softer);
    line[i] = softer;
    middle += softer / (size + 1);
  }
  for (let i = 0; i <= size; i++) line[i]! -= middle;
  let at = 0;
  let last = 0;
  for (let i = 0; i < n; i++) {
    const next = (at + 1) % (size + 1);
    // Reading between two samples keeps the note in tune.
    const now = line[next]! * frac + line[(at + 2) % (size + 1)]! * (1 - frac);
    const v = 0.4985 * (now + last);
    last = now;
    line[at] = v;
    out[i] = v;
    at = next;
  }
  // Take out any slow drift, so the note ends in silence and not in a click.
  let drift = 0;
  for (let i = 0; i < n; i++) {
    drift += 0.004 * (out[i]! - drift);
    out[i]! -= drift;
  }
  const rise = Math.floor(0.003 * RATE);
  for (let i = 0; i < rise; i++) out[i]! *= i / rise;
  const tail = Math.floor(0.4 * n);
  for (let i = 0; i < tail; i++) out[n - 1 - i]! *= i / tail;
  return normalise(out, 0.8);
}

/** Steady rain that loops without a seam: the end is blended into the start. */
export function rain(): Float32Array {
  const n = Math.floor(8 * RATE);
  const blend = Math.floor(1 * RATE);
  const raw = new Float32Array(n + blend);
  const rnd = noise(41);
  const drops = noise(97);
  let low = 0;
  let lower = 0;
  let drop = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = rnd();
    low += 0.45 * (w - low);
    lower += 0.03 * (low - lower);
    if (drops() > 0.9985) drop = 0.7;
    drop *= 0.993;
    raw[i] = (low - lower) * (0.5 + drop);
  }
  const out = raw.slice(0, n);
  for (let i = 0; i < blend; i++) {
    const t = i / blend;
    out[i] = raw[i]! * Math.sqrt(t) + raw[n + i]! * Math.sqrt(1 - t);
  }
  return normalise(out, 0.6);
}

/** The echo of a stone hall, one channel at a time. */
export function hall(seed: number): Float32Array {
  const n = Math.floor(2.8 * RATE);
  const out = new Float32Array(n);
  const rnd = noise(seed);
  let low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    low += (0.5 - 0.13 * t) * (rnd() - low);
    out[i] = low * Math.exp(-2.3 * t) * Math.min(1, t / 0.012);
  }
  return normalise(out, 0.5);
}

/** The same sound at another sample rate. An echo must match the phone's own rate exactly. */
export function atRate(samples: Float32Array, rate: number): Float32Array {
  const out = new Float32Array(Math.floor((samples.length * rate) / RATE));
  for (let i = 0; i < out.length; i++) {
    const at = (i * RATE) / rate;
    const k = Math.floor(at);
    const a = samples[k] ?? 0;
    out[i] = a + ((samples[k + 1] ?? 0) - a) * (at - k);
  }
  return out;
}
