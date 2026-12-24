import { setBusy } from "./rest";
import { RATE, atRate, beadClick, hall, pluckedString, rain, singingBowl, templeBell, woodenFish } from "./samples";

// Plays the calculated sounds. Nothing here runs until the person taps
// something, because phones only allow sound to start from a tap.

export type Music = "off" | "bowls" | "strings" | "rain";

type Rig = { ctx: AudioContext; out: GainNode; echo: GainNode; music: GainNode };

let rig: Rig | null = null;
let enabled = true;
let volume = 0.8;
const buffers = new Map<string, AudioBuffer>();

function build(): Rig | null {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  // Lets the bell be heard on an iPhone whose side switch is on silent, as music apps are.
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = "playback";
  const ctx = new Ctx();
  const out = ctx.createGain();
  out.gain.value = volume;
  const limit = ctx.createDynamicsCompressor();
  out.connect(limit);
  limit.connect(ctx.destination);
  const echo = ctx.createGain();
  echo.gain.value = 0.22;
  const room = ctx.createConvolver();
  // Unlike a played sound, a room echo is refused unless it has the phone's own sample rate.
  const left = atRate(hall(11), ctx.sampleRate);
  const impulse = ctx.createBuffer(2, left.length, ctx.sampleRate);
  impulse.getChannelData(0).set(left);
  impulse.getChannelData(1).set(atRate(hall(23), ctx.sampleRate));
  room.buffer = impulse;
  echo.connect(room);
  room.connect(out);
  const music = ctx.createGain();
  music.gain.value = 0;
  music.connect(out);
  music.connect(echo);
  return { ctx, out, echo, music };
}

function start(): Rig | null {
  if (!enabled) return null;
  if (!rig) {
    try {
      rig = build();
    } catch (e) {
      // The altar must keep working in silence if a phone refuses sound.
      console.error("Sound could not start", e);
    }
  }
  if (rig && rig.ctx.state !== "running") void rig.ctx.resume().catch(() => undefined);
  return rig;
}

function buffer(ctx: AudioContext, key: string, make: () => Float32Array): AudioBuffer {
  const have = buffers.get(key);
  if (have) return have;
  const samples = make();
  const b = ctx.createBuffer(1, samples.length, RATE);
  b.getChannelData(0).set(samples);
  buffers.set(key, b);
  return b;
}

function play(r: Rig, b: AudioBuffer, level: number, to: AudioNode[], when = 0): AudioBufferSourceNode {
  const src = r.ctx.createBufferSource();
  src.buffer = b;
  const g = r.ctx.createGain();
  g.gain.value = level;
  src.connect(g);
  for (const node of to) g.connect(node);
  src.onended = () => g.disconnect();
  src.start(when);
  return src;
}

/** Returns false if no sound could be made. */
export function ringBell(level = 0.8): boolean {
  const r = start();
  if (r) play(r, buffer(r.ctx, "bell", templeBell), level, [r.out, r.echo]);
  return r !== null;
}

export function ringBowl(level = 0.7): void {
  const r = start();
  if (r) play(r, buffer(r.ctx, "bowl", () => singingBowl(220)), level, [r.out, r.echo]);
}

export function knock(level = 0.8): boolean {
  const r = start();
  if (r) play(r, buffer(r.ctx, "fish", woodenFish), level, [r.out, r.echo]);
  return r !== null;
}

export function clickBead(): void {
  const r = start();
  if (r) play(r, buffer(r.ctx, "bead", beadClick), 0.3, [r.out]);
}

/** The small bell that a wheel strikes as it comes round. */
export function chime(): void {
  const r = start();
  if (r) play(r, buffer(r.ctx, "chime", () => singingBowl(587)), 0.16, [r.out, r.echo]);
}

/** Phones let sound start when a finger lifts, so a swipe calls this as it ends. */
export function wakeSound(): void {
  start();
}

// ---- Wooden fish, kept at a steady beat ----

let beatTimer: number | undefined;

/** Starts a steady beat and returns the function that stops it. */
export function keepBeat(perMinute: number): () => void {
  stopBeat();
  const r = start();
  if (!r) return stopBeat;
  const b = buffer(r.ctx, "fish", woodenFish);
  const gap = 60 / perMinute;
  let next = r.ctx.currentTime + 0.05;
  // Beats are booked a little ahead on the audio clock, so a busy page cannot make them uneven.
  const book = () => {
    if (next < r.ctx.currentTime) next = r.ctx.currentTime + 0.05;
    while (next < r.ctx.currentTime + 0.4) {
      play(r, b, 0.75, [r.out, r.echo], next);
      next += gap;
    }
  };
  book();
  beatTimer = window.setInterval(book, 120);
  return stopBeat;
}

export function stopBeat(): void {
  window.clearInterval(beatTimer);
  beatTimer = undefined;
}

// ---- Music ----
// Each piece is played live from the app's own notes and never repeats exactly.

let musicTimer: number | undefined;
let rainSource: AudioBufferSourceNode | null = null;

const BOWLS = [130.81, 146.83, 196, 220, 261.63];
const STRINGS = [146.83, 164.81, 196, 220, 246.94, 293.66, 329.63, 392];

export function playMusic(kind: Music): void {
  stopMusic();
  if (kind === "off") return;
  const r = start();
  if (!r) return;
  setBusy("music", true);
  const now = r.ctx.currentTime;
  r.music.gain.cancelScheduledValues(now);
  r.music.gain.setValueAtTime(0, now);
  r.music.gain.linearRampToValueAtTime(1, now + 2.5);

  if (kind === "rain") {
    rainSource = play(r, buffer(r.ctx, "rain", rain), 0.4, [r.music]);
    rainSource.loop = true;
  }

  let next = now + 0.3;
  let step = 3;
  const book = () => {
    if (next < r.ctx.currentTime) next = r.ctx.currentTime + 0.1;
    while (next < r.ctx.currentTime + 1.5) {
      if (kind === "strings") {
        // A slow walk up and down a five-note scale, with rests.
        step = Math.min(STRINGS.length - 1, Math.max(0, step + Math.floor(Math.random() * 5) - 2));
        const hz = STRINGS[step]!;
        play(r, buffer(r.ctx, `s${step}`, () => pluckedString(hz)), 0.42 + Math.random() * 0.14, [r.music], next);
        if (Math.random() < 0.22) {
          const low = STRINGS[step % 3]! / 2;
          play(r, buffer(r.ctx, `l${step % 3}`, () => pluckedString(low)), 0.4, [r.music], next);
        }
        next += [0.9, 0.9, 1.8, 1.8, 2.7, 3.6][Math.floor(Math.random() * 6)]!;
      } else if (kind === "bowls") {
        const i = Math.floor(Math.random() * BOWLS.length);
        play(r, buffer(r.ctx, `b${i}`, () => singingBowl(BOWLS[i]!)), 0.26 + Math.random() * 0.1, [r.music], next);
        next += 4.5 + Math.random() * 3.5;
      } else {
        play(r, buffer(r.ctx, "bell", templeBell), 0.16, [r.music], next + 8);
        next += 32 + Math.random() * 14;
      }
    }
  };
  book();
  musicTimer = window.setInterval(book, 400);
}

export function stopMusic(): void {
  setBusy("music", false);
  window.clearInterval(musicTimer);
  musicTimer = undefined;
  if (!rig) return;
  const now = rig.ctx.currentTime;
  const old = rig.music;
  old.gain.cancelScheduledValues(now);
  old.gain.setValueAtTime(old.gain.value, now);
  old.gain.linearRampToValueAtTime(0, now + 0.8);
  rainSource?.stop(now + 0.9);
  rainSource = null;
  // Notes already booked fade out on the old channel; the next piece gets a new one.
  const fresh = rig.ctx.createGain();
  fresh.gain.value = 0;
  fresh.connect(rig.out);
  fresh.connect(rig.echo);
  rig.music = fresh;
  window.setTimeout(() => old.disconnect(), 1200);
}

/** False while sound is switched off in Settings. */
export const soundOn = () => enabled;

export function setSound(on: boolean, level: number): void {
  enabled = on;
  volume = Math.min(1, Math.max(0, level));
  if (!on) {
    stopBeat();
    stopMusic();
  }
  if (rig) rig.out.gain.setTargetAtTime(on ? volume : 0, rig.ctx.currentTime, 0.05);
}
