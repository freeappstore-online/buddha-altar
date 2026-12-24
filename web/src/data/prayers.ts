// Traditional verses. The originals were read in the sources listed in
// CLAUDE.md. The English is this app's own plain rendering.

export type Line = { original: string; spoken?: string; english: string };
export type Prayer = {
  id: string;
  title: string;
  about: string;
  /** Language tag for the original, so screen readers can choose a voice. */
  lang: string;
  spokenLang?: string;
  lines: Line[];
};
export type Group = { title: string; prayers: Prayer[] };

/** Said while placing each offering on the altar. */
export const VERSES = {
  candles: "With this lamp, which breaks the darkness, I honour the Awakened One, light of the three worlds.",
  incense: "With incense blended from fragrant things, I honour the one worthy of honour.",
  flowers: "Just as these flowers fade, so this body goes to its ending.",
  water: "Please accept the water we have prepared. Out of compassion, receive it.",
  fruit: "This fruit is offered with thanks.",
} as const;

export const BOWS = ["I bow to the Buddha.", "I bow to the Dharma, his teaching.", "I bow to the Sangha, his community."] as const;

const refuge = (prefix: string, time: string): Line[] => [
  { original: `${prefix}Buddhaṃ saraṇaṃ gacchāmi`, english: `${time}I go to the Buddha for refuge.` },
  { original: `${prefix}Dhammaṃ saraṇaṃ gacchāmi`, english: `${time}I go to the Dhamma for refuge.` },
  { original: `${prefix}Saṅghaṃ saraṇaṃ gacchāmi`, english: `${time}I go to the Sangha for refuge.` },
];

export const GROUPS: Group[] = [
  {
    title: "Theravada, in Pali",
    prayers: [
      {
        id: "homage",
        title: "Homage to the Buddha",
        about: "Recited three times at the start of most Theravada chanting.",
        lang: "pi-Latn",
        lines: [{ original: "Namo tassa bhagavato arahato sammāsambuddhassa", english: "Homage to the Blessed One, the Worthy One, the Perfectly Awakened One." }],
      },
      {
        id: "refuges",
        title: "The Three Refuges",
        about: "Taking refuge in the Buddha, his teaching and his community.",
        lang: "pi-Latn",
        lines: [...refuge("", ""), ...refuge("Dutiyampi ", "For a second time, "), ...refuge("Tatiyampi ", "For a third time, ")],
      },
      {
        id: "light",
        title: "Offering light",
        about: "Said while lighting a lamp or candle.",
        lang: "pi-Latn",
        lines: [
          { original: "Ghanasārappadittena dīpena tamadhaṃsinā", english: "With a lamp bright with camphor, which breaks the darkness," },
          { original: "tilokadīpaṃ sambuddhaṃ pūjayāmi tamonudaṃ", english: "I honour the Perfectly Awakened One, light of the three worlds, who drives darkness away." },
        ],
      },
      {
        id: "flowers",
        title: "Offering flowers",
        about: "The flowers will fade, and so will we.",
        lang: "pi-Latn",
        lines: [
          { original: "Vaṇṇagandhaguṇopetaṃ etaṃ kusumasantatiṃ", english: "These flowers, fresh in colour and scent," },
          { original: "pūjayāmi munindassa sirīpādasaroruhe", english: "I offer at the holy lotus-like feet of the lord of sages." },
          { original: "Pūjemi Buddhaṃ kusumena nena", english: "With these flowers I honour the Buddha." },
          { original: "puññena etena labhāmi mokkhaṃ", english: "By this merit may I reach freedom." },
          { original: "pupphaṃ milāyāti yathā idaṃ me", english: "Just as these flowers fade," },
          { original: "kāyo tathā yāti vināsabhāvaṃ", english: "so this body goes to its ending." },
        ],
      },
      {
        id: "incense",
        title: "Offering incense",
        about: "Its scent stands for a good life, noticed from far away.",
        lang: "pi-Latn",
        lines: [
          { original: "Gandhasambhārayuttena dhūpenāhaṃ sugandhinā", english: "With incense blended from fragrant things" },
          { original: "pūjaye pūjanīyaṃ taṃ pūjābhājanamuttamaṃ", english: "I honour the one worthy of honour, highest of those who receive offerings." },
        ],
      },
      {
        id: "water",
        title: "Offering water",
        about: "Said while placing a bowl of clean water.",
        lang: "pi-Latn",
        lines: [
          { original: "Adhivāsetu no bhante pānīyaṃ parikappitaṃ", english: "Venerable sir, please accept the water we have prepared." },
          { original: "anukampaṃ upādāya paṭiggaṇhātu uttama", english: "Out of compassion receive it, O highest one." },
        ],
      },
      {
        id: "merit",
        title: "Sharing merit with family",
        about: "Often said for relatives who have died.",
        lang: "pi-Latn",
        lines: [
          { original: "Idaṃ me ñātinaṃ hotu", english: "May this go to my relatives." },
          { original: "sukhitā hontu ñātayo", english: "May my relatives be happy." },
          { original: "Sādhu, sādhu, sādhu", english: "It is well, it is well, it is well." },
        ],
      },
    ],
  },
  {
    title: "East Asian",
    prayers: [
      {
        id: "amitabha",
        title: "The name of Amitabha Buddha",
        about: "Repeated steadily in Pure Land practice, often in time with a wooden fish.",
        lang: "zh-Hant",
        spokenLang: "zh-Latn-pinyin",
        lines: [{ original: "南無阿彌陀佛", spoken: "Nāmó Āmítuófó", english: "Homage to Amitabha Buddha." }],
      },
      {
        id: "amitabha-ja",
        title: "Namu Amida Butsu",
        about: "The same name as it is recited in Japan.",
        lang: "ja",
        spokenLang: "ja-Latn",
        lines: [{ original: "南無阿弥陀仏", spoken: "Namu Amida Butsu", english: "Homage to Amida Buddha." }],
      },
      {
        id: "amitabha-ko",
        title: "Namu Amita Bul",
        about: "The same name as it is recited in Korea.",
        lang: "ko",
        spokenLang: "ko-Latn",
        lines: [{ original: "나무아미타불", spoken: "Namu Amita Bul", english: "Homage to Amitabha Buddha." }],
      },
      {
        id: "amitabha-vi",
        title: "Nam mô A Di Đà Phật",
        about: "The same name as it is recited in Vietnam.",
        lang: "vi",
        lines: [{ original: "Nam mô A Di Đà Phật", english: "Homage to Amitabha Buddha." }],
      },
      {
        id: "vows",
        title: "The Four Great Vows",
        about: "The vows of a bodhisattva, recited in Chinese and Japanese temples. The Chinese reading is shown.",
        lang: "zh-Hant",
        spokenLang: "zh-Latn-pinyin",
        lines: [
          { original: "眾生無邊誓願度", spoken: "Zhòngshēng wúbiān shìyuàn dù", english: "Living beings are countless; I vow to help them all across." },
          { original: "煩惱無盡誓願斷", spoken: "Fánnǎo wújìn shìyuàn duàn", english: "Passions are endless; I vow to cut them off." },
          { original: "法門無量誓願學", spoken: "Fǎmén wúliàng shìyuàn xué", english: "The gates of the teaching are beyond measure; I vow to learn them." },
          { original: "佛道無上誓願成", spoken: "Fódào wúshàng shìyuàn chéng", english: "The Buddha’s way is unsurpassed; I vow to complete it." },
        ],
      },
    ],
  },
  {
    title: "Tibetan",
    prayers: [
      {
        id: "refuge-bo",
        title: "Refuge and the wish to awaken",
        about: "Recited at the start of practice, usually three times.",
        lang: "bo",
        spokenLang: "bo-Latn",
        lines: [
          { original: "སངས་རྒྱས་ཆོས་དང་ཚོགས་ཀྱི་མཆོག་རྣམས་ལ།", spoken: "Sangye choe dang tsok kyi chok nam la", english: "In the Buddha, the Dharma and the highest assembly" },
          { original: "བྱང་ཆུབ་བར་དུ་བདག་ནི་སྐྱབས་སུ་མཆི།", spoken: "Jang chup bar du dak ni kyap su chi", english: "I take refuge until awakening." },
          { original: "བདག་གིས་སྦྱིན་སོགས་བགྱིས་པའི་བསོད་ནམས་ཀྱིས།", spoken: "Dak gi jin sok gyi pay sonam kyi", english: "By the merit of giving and the other perfections," },
          { original: "འགྲོ་ལ་ཕན་ཕྱིར་སངས་རྒྱས་འགྲུབ་པར་ཤོག།", spoken: "Dro la phen chir sangye drup par shok", english: "may I become a buddha for the good of all beings." },
        ],
      },
      {
        id: "mani",
        title: "Om mani padme hum",
        about: "The mantra of Avalokiteshvara (Chenrezig), the bodhisattva of compassion. “Mani” means jewel and “padme” refers to a lotus; teachers explain the whole in different ways.",
        lang: "bo",
        spokenLang: "sa-Latn",
        lines: [{ original: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྂ", spoken: "Oṃ maṇi padme hūṃ", english: "Recited with a heart of compassion for all beings." }],
      },
    ],
  },
  {
    title: "Loving-kindness",
    prayers: [
      {
        id: "metta",
        title: "From the Metta Sutta",
        about: "Sutta-Nipata 145 to 149, translated by V. Fausböll, 1881.",
        lang: "en",
        lines: [
          { original: "", english: "Whatever living beings there are, either feeble or strong, all either long or great, middle-sized, short, small or large," },
          { original: "", english: "Either seen or which are not seen, and which live far (or) near, either born or seeking birth, may all creatures be happy-minded." },
          { original: "", english: "Let no one deceive another, let him not despise (another) in any place, let him not out of anger or resentment wish harm to another." },
          { original: "", english: "As a mother at the risk of her life watches over her own child, her only child, so also let every one cultivate a boundless (friendly) mind towards all beings." },
          { original: "", english: "And let him cultivate goodwill towards all the world, a boundless (friendly) mind, above and below and across, unobstructed, without hatred, without enmity." },
        ],
      },
    ],
  },
];
