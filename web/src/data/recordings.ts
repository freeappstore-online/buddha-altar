// Real people chanting, streamed from the page that publishes each recording.
// Every licence was read on that page. See CLAUDE.md before adding one.

import type { Line } from "./prayers";

export type Recording = {
  src: string;
  by: string;
  page: string;
  licence: string;
  licenceUrl: string;
  /** Too short to end; it goes round until stopped. */
  loop?: boolean;
  /** Words chanted after the chant's own, shown so nothing sung is missing. */
  closing?: Line[];
};

const monks = (file: string): Recording => ({
  src: `https://www.dhammatalks.org/Archive/Chants/${file}`,
  by: "Monks of Metta Forest Monastery, dhammatalks.org",
  page: "https://www.dhammatalks.org/chant_index.html",
  licence: "CC BY-NC 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
});

/** The blessing that ends the Sublime Attitudes in A Chanting Guide. */
const BLESSING: Line[] = ([["Buddh", "Buddhas"], ["Dhamm", "Dhamma"], ["Saṅgh", "Saṅgha"]] as const).flatMap(([pali, english]) => [
  { original: "Hotu sabbaṁ sumaṅgalaṁ, rakkhantu sabba-devatā.", english: "May there be every good blessing. May all the devas protect you." },
  { original: `Sabba-${pali.toLowerCase()}ānubhāvena sotthī hontu nirantaraṁ.`, english: `Through the power of all the ${english}, may you forever be well.` },
]);

const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/transcoded";
const FILE = "https://commons.wikimedia.org/wiki/File:";
const CC0 = { licence: "CC0", licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/" };
const MANDARIN = "Bore_Xinjing_%E8%88%AC%E8%8B%A5%E5%BF%83%E7%BB%8F_%28Heart_Sutra%29_in_Mandarin_recited_by_a_Chinese_Buddhist_layperson.ogg";
const TEMPLE = "20260602_145937_Dingjue_Om_mani_padme_hum.ogg";

/** By the id of the chant whose words they carry. */
export const RECORDINGS: Record<string, Recording> = {
  "metta-pali": monks("15KaraniyaMettaSutta(p120).mp3"),
  mangala: monks("13MangalaSuttam(p115).mp3"),
  recollections: monks("07FiveRecollections(p25).mp3"),
  attitudes: { ...monks("12SublimeAttitudes(p34).mp3"), closing: BLESSING },
  jaya: monks("18JayaParitta(p132).mp3"),
  veneration: monks("01Veneration(p165).mp3"),
  "heart-ja": {
    src: `${COMMONS}/e/e4/Heart_Sutra.oga/Heart_Sutra.oga.mp3`,
    by: "Head priest Yodo Sasaki and parishioners of Kezo-in, Japan, 2016, recorded by kennymiyoshi",
    page: `${FILE}Heart_Sutra.oga`,
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
  "heart-zh": { src: `${COMMONS}/5/5a/${MANDARIN}/${MANDARIN}.mp3`, by: "A Chinese Buddhist layperson, 2025, shared by Nyarlathotep1001", page: `${FILE}${MANDARIN}`, ...CC0 },
  "mani-zh": { src: `${COMMONS}/a/a0/${TEMPLE}/${TEMPLE}.mp3`, by: "Dingjue Temple, Changhua, Taiwan, 2026, recorded by Saimmx", page: `${FILE}${TEMPLE}`, ...CC0, loop: true },
  mani: {
    src: `${COMMONS}/e/e0/Om_Mani_Peme_Hung.vorb.oga/Om_Mani_Peme_Hung.vorb.oga.mp3`,
    by: "VolodyA! V Anarhist, 2012",
    page: `${FILE}Om_Mani_Peme_Hung.vorb.oga`,
    licence: "Free Art License",
    licenceUrl: "https://artlibre.org/licence/lal/en/",
    loop: true,
  },
};
