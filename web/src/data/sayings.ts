// Sayings from the early Buddhist scriptures, quoted word for word.
//
// Many "Buddha quotes" shared online are not in any scripture. Nothing goes in
// this list unless it has been read in the published translation named below,
// with its verse number. Do not reword, shorten without saying so, or add from memory.
//
// Dhammapada: translated by F. Max Müller. Sutta-Nipata: translated by V. Fausböll.
// Both in Sacred Books of the East, volume 10 (Oxford, 1881), now public domain.

export type Theme = "mind" | "kindness" | "speech" | "deeds" | "peace" | "practice";
export type Saying = { book: "Dhammapada" | "Sutta-Nipata"; verse: string; theme: Theme; text: string };

export const THEMES: { key: Theme; label: string }[] = [
  { key: "kindness", label: "Kindness" },
  { key: "mind", label: "The mind" },
  { key: "speech", label: "Speech" },
  { key: "deeds", label: "Good deeds" },
  { key: "peace", label: "Peace" },
  { key: "practice", label: "Practice" },
];

const d = (verse: number, theme: Theme, text: string): Saying => ({ book: "Dhammapada", verse: String(verse), theme, text });
const s = (verse: number, theme: Theme, text: string): Saying => ({ book: "Sutta-Nipata", verse: String(verse), theme, text });

export const SAYINGS: Saying[] = [
  d(5, "kindness", "For hatred does not cease by hatred at any time: hatred ceases by love, this is an old rule."),
  d(35, "mind", "It is good to tame the mind, which is difficult to hold in and flighty, rushing wherever it listeth; a tamed mind brings happiness."),
  d(81, "peace", "As a solid rock is not shaken by the wind, wise people falter not amidst blame and praise."),
  s(148, "kindness", "As a mother at the risk of her life watches over her own child, her only child, so also let every one cultivate a boundless (friendly) mind towards all beings."),
  d(122, "deeds", "Let no man think lightly of good, saying in his heart, It will not come nigh unto me. Even by the falling of water-drops a water-pot is filled; the wise man becomes full of good, even if he gather it little by little."),
  d(100, "speech", "Even though a speech be a thousand (of words), but made up of senseless words, one word of sense is better, which if a man hears, he becomes quiet."),
  d(25, "practice", "By rousing himself, by earnestness, by restraint and control, the wise man may make for himself an island which no flood can overwhelm."),
  d(223, "kindness", "Let a man overcome anger by love, let him overcome evil by good; let him overcome the greedy by liberality, the liar by truth!"),
  d(82, "peace", "Wise people, after they have listened to the laws, become serene, like a deep, smooth, and still lake."),
  d(2, "mind", "All that we are is the result of what we have thought: it is founded on our thoughts, it is made up of our thoughts. If a man speaks or acts with a pure thought, happiness follows him, like a shadow that never leaves him."),
  d(53, "deeds", "As many kinds of wreaths can be made from a heap of flowers, so many good things may be achieved by a mortal when once he is born."),
  d(133, "speech", "Do not speak harshly to anybody; those who are spoken to will answer thee in the same way. Angry speech is painful, blows for blows will touch thee."),
  d(183, "practice", "Not to commit any sin, to do good, and to purify one's mind, that is the teaching of (all) the Awakened."),
  s(149, "kindness", "And let him cultivate goodwill towards all the world, a boundless (friendly) mind, above and below and across, unobstructed, without hatred, without enmity."),
  d(103, "practice", "If one man conquer in battle a thousand times thousand men, and if another conquer himself, he is the greatest of conquerors."),
  d(197, "peace", "Let us live happily then, not hating those who hate us! among men who hate us let us dwell free from hatred!"),
  d(33, "mind", "As a fletcher makes straight his arrow, a wise man makes straight his trembling and unsteady thought, which is difficult to guard, difficult to hold back."),
  d(118, "deeds", "If a man does what is good, let him do it again; let him delight in it: happiness is the outcome of good."),
  d(52, "speech", "But, like a beautiful flower, full of colour and full of scent, are the fine and fruitful words of him who acts accordingly."),
  d(130, "kindness", "All men tremble at punishment, all men love life; remember that thou art like unto them, and do not kill, nor cause slaughter."),
  d(204, "peace", "Health is the greatest of gifts, contentedness the best riches; trust is the best of relationships, Nirvana the highest happiness."),
  d(239, "practice", "Let a wise man blow off the impurities of his self, as a smith blows off the impurities of silver one by one, little by little, and from time to time."),
  d(54, "deeds", "The scent of flowers does not travel against the wind, nor (that of) sandal-wood, or of Tagara and Mallika flowers; but the odour of good people travels even against the wind; a good man pervades every place."),
  d(14, "mind", "As rain does not break through a well-thatched house, passion will not break through a well-reflecting mind."),
  d(252, "speech", "The fault of others is easily perceived, but that of oneself is difficult to perceive; a man winnows his neighbour's faults like chaff, but his own fault he hides, as a cheat hides the bad die from the gambler."),
  s(147, "kindness", "Let no one deceive another, let him not despise (another) in any place, let him not out of anger or resentment wish harm to another."),
  d(96, "peace", "His thought is quiet, quiet are his word and deed, when he has obtained freedom by true knowledge, when he has thus become a quiet man."),
  d(80, "practice", "Well-makers lead the water (wherever they like); fletchers bend the arrow; carpenters bend a log of wood; wise people fashion themselves."),
  d(173, "deeds", "He whose evil deeds are covered by good deeds, brightens up this world, like the moon when freed from clouds."),
  d(43, "mind", "Not a mother, not a father will do so much, nor any other relative; a well-directed mind will do us greater service."),
  d(224, "speech", "Speak the truth, do not yield to anger; give, if thou art asked for little; by these three steps thou wilt go near the gods."),
  d(222, "kindness", "He who holds back rising anger like a rolling chariot, him I call a real driver; other people are but holding the reins."),
  d(200, "peace", "Let us live happily then, though we call nothing our own! We shall be like the bright gods, feeding on happiness!"),
  d(276, "practice", "You yourself must make an effort. The Tathagatas (Buddhas) are only preachers. The thoughtful who enter the way are freed from the bondage of Mara."),
  d(49, "deeds", "As the bee collects nectar and departs without injuring the flower, or its colour or scent, so let a sage dwell in his village."),
  s(150, "kindness", "Standing, walking or sitting or lying, as long as he be awake, let him devote himself to this mind; this (way of) living they say is the best in this world."),
  d(327, "mind", "Be not thoughtless, watch your thoughts! Draw yourself out of the evil way, like an elephant sunk in mud."),
  d(258, "speech", "A man is not learned because he talks much; he who is patient, free from hatred and fear, he is called learned."),
  d(201, "peace", "Victory breeds hatred, for the conquered is unhappy. He who has given up both victory and defeat, he, the contented, is happy."),
  d(372, "practice", "Without knowledge there is no meditation, without meditation there is no knowledge: he who has knowledge and meditation is near unto Nirvana."),
  d(304, "deeds", "Good people shine from afar, like the snowy mountains; bad people are not seen, like arrows shot by night."),
  d(50, "speech", "Not the perversities of others, not their sins of commission or omission, but his own misdeeds and negligences should a sage take notice of."),
  s(261, "kindness", "Waiting on mother and father, protecting child and wife, and a quiet calling, this is the highest blessing."),
  d(205, "peace", "He who has tasted the sweetness of solitude and tranquillity, is free from fear and free from sin, while he tastes the sweetness of drinking in the law."),
  d(158, "practice", "Let each man direct himself first to what is proper, then let him teach others; thus a wise man will not suffer."),
  d(314, "deeds", "An evil deed is better left undone, for a man repents of it afterwards; a good deed is better done, for having done it, one does not repent."),
  s(264, "practice", "Reverence and humility, contentment and gratitude, the hearing of the Dhamma at due seasons, this is the highest blessing."),
  d(300, "kindness", "The disciples of Gotama are always well awake, and their mind day and night always delights in compassion."),
  d(369, "peace", "O Bhikshu, empty this boat! if emptied, it will go quickly; having cut off passion and hatred thou wilt go to Nirvana."),
  d(68, "deeds", "No, that deed is well done of which a man does not repent, and the reward of which he receives gladly and cheerfully."),
  d(282, "practice", "Through zeal knowledge is gotten, through lack of zeal knowledge is lost; let a man who knows this double path of gain and loss thus place himself that knowledge may grow."),
  d(336, "peace", "He who overcomes this fierce thirst, difficult to be conquered in this world, sufferings fall off from him, like water-drops from a lotus leaf."),
  d(387, "practice", "The sun is bright by day, the moon shines by night, the warrior is bright in his armour, the Brahmana is bright in his meditation; but Buddha, the Awakened, is bright with splendour day and night."),
];

export const sayingId = (x: Saying) => `${x.book} ${x.verse}`;
export const translator = (x: Saying) => (x.book === "Dhammapada" ? "translated by F. Max Müller, 1881" : "translated by V. Fausböll, 1881");

/** The same saying all day, on the phone's own calendar. */
export function sayingFor(date: Date): Saying {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return SAYINGS[day % SAYINGS.length]!;
}

/** Old or untranslated words a reader may stop at. */
export const GLOSSARY: Record<string, string> = {
  listeth: "“Listeth” is an old word for “likes”.",
  Tagara: "Tagara and Mallika are fragrant plants.",
  "the law": "“The law” here is the Dharma, the Buddha’s teaching.",
  "the laws": "“The laws” here are the Dharma, the Buddha’s teaching.",
  Mara: "Mara stands for temptation and death.",
  Gotama: "Gotama is the Buddha’s family name.",
  Bhikshu: "A bhikshu is a Buddhist monk.",
  Brahmana: "Here a Brahmana is a person of true holiness.",
  Dhamma: "Dhamma is the Buddha’s teaching.",
};

export function noteFor(x: Saying): string | undefined {
  const word = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length).find((w) => new RegExp(`\\b${w}\\b`).test(x.text));
  return word ? GLOSSARY[word] : undefined;
}
