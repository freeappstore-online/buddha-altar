// The traditional forms a person can choose from. Every option is one that
// Buddhist traditions themselves use; there are no novelty options.

export type Form = "theravada" | "east" | "tibetan";
export type Gesture = "earth" | "meditation" | "fearless" | "teaching";
export type Robe = "open" | "covered";
export type Material = "gold" | "bronze" | "jade" | "stone" | "wood" | "painted";
export type Halo = "circle" | "rays" | "flames" | "none";
export type Seat = "lotus" | "plinth";
export type Backdrop = "temple" | "tree" | "mountain" | "night";
export type Flower = "pink" | "white" | "gold";

export type Buddha = {
  form: Form;
  gesture: Gesture;
  robe: Robe;
  bowl: boolean;
  material: Material;
  halo: Halo;
  seat: Seat;
  backdrop: Backdrop;
  flower: Flower;
};

export const DEFAULT_BUDDHA: Buddha = {
  form: "theravada",
  gesture: "earth",
  robe: "open",
  bowl: false,
  material: "gold",
  halo: "circle",
  seat: "lotus",
  backdrop: "temple",
  flower: "pink",
};

export type Option<T extends string> = { value: T; label: string; note: string };

export const FORMS: Option<Form>[] = [
  { value: "theravada", label: "Thai", note: "A flame rises from the crown of the head, as on many Buddha images in Thailand and Laos." },
  { value: "east", label: "East Asian", note: "Snail-shell curls and a rounded crown, as on many images in China, Korea, Japan and Vietnam." },
  { value: "tibetan", label: "Tibetan", note: "A small jewel on the crown, as on Tibetan and Himalayan images. In the painted finish the hair is blue-black." },
];

export const GESTURES: Option<Gesture>[] = [
  { value: "earth", label: "Touching the earth", note: "The right hand reaches down to the earth, calling it to witness the night of his awakening." },
  { value: "meditation", label: "Meditation", note: "Both hands rest in the lap, palms up. The mind is gathered and still." },
  { value: "fearless", label: "Fearlessness", note: "The right hand is raised with the palm facing out. It offers protection and calms fear." },
  { value: "teaching", label: "Teaching", note: "Thumb and forefinger meet to form a circle, the sign of explaining the Dharma." },
];

export const ROBES: Option<Robe>[] = [
  { value: "open", label: "Right shoulder bare", note: "The robe covers the left shoulder and leaves the right one bare." },
  { value: "covered", label: "Both shoulders", note: "The robe covers both shoulders and falls in curved folds." },
];

export const MATERIALS: Option<Material>[] = [
  { value: "gold", label: "Gold", note: "Gilded, like many temple images." },
  { value: "bronze", label: "Bronze", note: "Dark cast bronze." },
  { value: "jade", label: "Jade", note: "Pale green jade." },
  { value: "stone", label: "White stone", note: "White marble." },
  { value: "wood", label: "Sandalwood", note: "Carved wood, left plain." },
  { value: "painted", label: "Painted", note: "Golden skin and a saffron robe." },
];

export const HALOS: Option<Halo>[] = [
  { value: "circle", label: "Circle", note: "A plain circle of light behind the head and body." },
  { value: "rays", label: "Rays", note: "Light shining outward from the head." },
  { value: "flames", label: "Flames", note: "A pointed halo edged with flame." },
  { value: "none", label: "None", note: "The figure alone." },
];

export const SEATS: Option<Seat>[] = [
  { value: "lotus", label: "Lotus", note: "The lotus grows from mud and opens clean above the water." },
  { value: "plinth", label: "Stepped base", note: "A plain stepped pedestal." },
];

export const BACKDROPS: Option<Backdrop>[] = [
  { value: "temple", label: "Temple hall", note: "A red wall and dark wooden pillars." },
  { value: "tree", label: "Bodhi tree", note: "He awakened sitting beneath one." },
  { value: "mountain", label: "Mountains", note: "Quiet hills in morning mist." },
  { value: "night", label: "Full moon", note: "Vesak is kept on a full moon in many countries." },
];

export const FLOWERS: Option<Flower>[] = [
  { value: "pink", label: "Pink lotus", note: "" },
  { value: "white", label: "White lotus", note: "" },
  { value: "gold", label: "Chrysanthemum", note: "" },
];

const has = <T extends string>(options: Option<T>[], value: unknown): value is T =>
  options.some((o) => o.value === value);

/** True only for a complete, readable saved Buddha. */
export function isBuddha(v: unknown): v is Buddha {
  if (typeof v !== "object" || v === null) return false;
  const b = v as Record<string, unknown>;
  return (
    typeof b.bowl === "boolean" &&
    has(FORMS, b.form) &&
    has(GESTURES, b.gesture) &&
    has(ROBES, b.robe) &&
    has(MATERIALS, b.material) &&
    has(HALOS, b.halo) &&
    has(SEATS, b.seat) &&
    has(BACKDROPS, b.backdrop) &&
    has(FLOWERS, b.flower)
  );
}

export function describeBuddha(b: Buddha): string {
  const form = { theravada: "Thai", east: "East Asian", tibetan: "Tibetan" }[b.form];
  const gesture = {
    earth: "touching the earth",
    meditation: "in meditation",
    fearless: "with a hand raised in the gesture of fearlessness",
    teaching: "with a hand raised in the gesture of teaching",
  }[b.gesture];
  return `A seated Buddha in the ${form} style, ${gesture}`;
}
