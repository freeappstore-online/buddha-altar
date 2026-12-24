// Traditional verses. The originals were read in the sources listed in
// CLAUDE.md. The English is this app's own plain rendering, except where a
// chant carries a `credit`.

export type Line = { original: string; spoken?: string; english: string };
export type Prayer = {
  id: string;
  title: string;
  about: string;
  /** Language tag for the original, so screen readers can choose a voice. */
  lang: string;
  spokenLang?: string;
  lines: Line[];
  /** Whose words are quoted, when they are not this app's own. */
  credit?: typeof GUIDE;
};
export type Group = { title: string; prayers: Prayer[] };

const GUIDE = {
  text: "Words and translation: A Chanting Guide, dhammatalks.org, set out in lines here.",
  page: "https://www.dhammatalks.org/chant_index.html",
  licence: "CC BY-NC 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
};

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

/** Lines written as "original | english", or "original | spoken | english". */
const lines = (text: string): Line[] =>
  text.trim().split("\n").map((row) => {
    const [original = "", second = "", third] = row.split("|").map((part) => part.trim());
    return third === undefined ? { original, english: second } : { original, spoken: second, english: third };
  });

/** The Heart Sutra: characters, how China reads them, how Japan reads them, and the meaning. */
const HEART = `
觀自在菩薩 行深般若波羅蜜多時 | Guānzìzài púsà xíng shēn bōrě bōluómìduō shí | Kan ji zai bo satsu, gyō jin han-nya ha ra mi ta ji | When the bodhisattva Avalokiteshvara was deep in the perfection of wisdom,
照見五蘊皆空 度一切苦厄 | zhàojiàn wǔ yùn jiē kōng, dù yīqiè kǔ'è | shō ken go on kai kū, do is-sai ku yaku | he saw that all five parts of a person are empty, and crossed beyond all suffering.
舍利子 色不異空 空不異色 | Shèlìzǐ, sè bù yì kōng, kōng bù yì sè | sha ri shi, shiki fu i kū, kū fu i shiki | Shariputra, form is no different from emptiness, and emptiness no different from form.
色即是空 空即是色 | sè jí shì kōng, kōng jí shì sè | shiki soku ze kū, kū soku ze shiki | Form is emptiness, and emptiness is form.
受想行識 亦復如是 | shòu xiǎng xíng shí, yì fù rú shì | ju sō gyō shiki, yaku bu nyo ze | Feeling, perception, intention and consciousness are the same.
舍利子 是諸法空相 | Shèlìzǐ, shì zhū fǎ kōng xiàng | sha ri shi, ze shō hō kū sō | Shariputra, all things are marked by emptiness:
不生不滅 不垢不淨 不增不減 | bù shēng bù miè, bù gòu bù jìng, bù zēng bù jiǎn | fu shō fu metsu, fu ku fu jō, fu zō fu gen | not born and not ended, not stained and not pure, not growing and not shrinking.
是故空中無色 無受想行識 | shì gù kōng zhōng wú sè, wú shòu xiǎng xíng shí | ze ko kū chū, mu shiki mu ju sō gyō shiki | So in emptiness there is no form, no feeling, perception, intention or consciousness,
無眼耳鼻舌身意 無色聲香味觸法 | wú yǎn ěr bí shé shēn yì, wú sè shēng xiāng wèi chù fǎ | mu gen ni bi zes-shin ni, mu shiki shō kō mi soku hō | no eye, ear, nose, tongue, body or mind; no sight, sound, smell, taste, touch or thought,
無眼界 乃至無意識界 | wú yǎnjiè, nǎizhì wú yìshíjiè | mu gen kai, nai shi mu i shiki kai | no world of the eye, and so on to no world of the mind,
無無明 亦無無明盡 | wú wúmíng, yì wú wúmíng jìn | mu mu myō, yaku mu mu myō jin | no ignorance and no end of ignorance,
乃至無老死 亦無老死盡 | nǎizhì wú lǎosǐ, yì wú lǎosǐ jìn | nai shi mu rō shi, yaku mu rō shi jin | and so on to no ageing and death, and no end of ageing and death,
無苦集滅道 無智亦無得 | wú kǔ jí miè dào, wú zhì yì wú dé | mu ku shū metsu dō, mu chi yaku mu toku | no suffering, no cause, no ending, no path; no wisdom and nothing to gain.
以無所得故 菩提薩埵 依般若波羅蜜多故 | yǐ wú suǒ dé gù, pútísàduǒ, yī bōrě bōluómìduō gù | i mu sho tok ko, bo dai sat-ta, e han-nya ha ra mi ta ko | Since there is nothing to gain, the bodhisattva rests on the perfection of wisdom,
心無罣礙 無罣礙故 無有恐怖 | xīn wú guà'ài, wú guà'ài gù, wú yǒu kǒngbù | shin mu kei ge, mu kei ge ko, mu u ku fu | and the heart has no obstacle. Without obstacles there is no fear.
遠離顛倒夢想 究竟涅槃 | yuǎnlí diāndǎo mèngxiǎng, jiūjìng nièpán | on ri is-sai ten dō mu sō, ku gyō ne han | Far from upside-down dreams, the bodhisattva reaches nirvana.
三世諸佛 依般若波羅蜜多故 | sānshì zhū fó, yī bōrě bōluómìduō gù | san ze sho butsu, e han-nya ha ra mi ta ko | All buddhas of past, present and future rest on the perfection of wisdom
得阿耨多羅三藐三菩提 | dé ānòuduōluó sānmiǎo sānpútí | toku a noku ta ra san myaku san bo dai | and reach supreme, perfect awakening.
故知般若波羅蜜多 是大神咒 是大明咒 | gù zhī bōrě bōluómìduō, shì dà shén zhòu, shì dà míng zhòu | ko chi han-nya ha ra mi ta, ze dai jin shu, ze dai myō shu | Know, then, that the perfection of wisdom is the great sacred mantra, the great bright mantra,
是無上咒 是無等等咒 | shì wúshàng zhòu, shì wú děngděng zhòu | ze mu jō shu, ze mu tō dō shu | the highest mantra, the mantra without equal,
能除一切苦 真實不虛 | néng chú yīqiè kǔ, zhēnshí bù xū | nō jo is-sai ku, shin jitsu fu ko | which can take away all suffering. It is true and not false.
故說般若波羅蜜多咒 即說咒曰 | gù shuō bōrě bōluómìduō zhòu, jí shuō zhòu yuē | ko setsu han-nya ha ra mi ta shu, soku setsu shu watsu | So the mantra of the perfection of wisdom is spoken, and it goes:
揭諦揭諦 波羅揭諦 波羅僧揭諦 菩提薩婆訶 | jiēdì jiēdì, bōluó jiēdì, bōluósēng jiēdì, pútí sàpóhē | gya tei gya tei, ha ra gya tei, ha ra sō gya tei, bo ji so wa ka | Gone, gone, gone beyond, gone wholly beyond. Awakening. So be it.
`.trim().split("\n").map((row) => row.split("|").map((part) => part.trim()) as [string, string, string, string]);

const HEART_ZH: Line[] = HEART.map(([original, spoken, , english]) => ({ original, spoken, english }));
const HEART_JA: Line[] = [
  // The text recited in Japan has 一切, "all", in one place more.
  ...HEART.map(([original, , spoken, english]) => ({ original: original.replace("遠離顛倒", "遠離一切顛倒"), spoken, english })),
  { original: "般若心經", spoken: "han-nya shin gyō", english: "The Heart Sutra." },
];
const HEART_ABOUT = "The best-known sutra of East Asia, on emptiness, the heart of wisdom.";

const COMPASSION = lines(`
南無喝囉怛那哆囉夜耶 | Nāmo hēlàdánà duōlàyèyé |
南無阿唎耶 | nāmo alīyé |
婆盧羯帝爍缽囉耶 | pólújiédì shuòbōlàyé |
菩提薩埵婆耶 | pútísàduǒpóyé |
摩訶薩埵婆耶 | móhāsàduǒpóyé |
摩訶迦盧尼迦耶 | móhājiālúníjiāyé |
唵 薩皤囉罰曳 | ǎn sàbólàfáyì |
數怛那怛寫 | shùdanǎ dáxiě |
南無悉吉慄埵伊蒙阿唎耶 | nāmo xījílí duǒyīmēng alīyé |
婆盧吉帝室佛囉愣馱婆 | pólújiédì shìfólà léngtuópó |
南無那囉謹墀 | nāmo nǎlàjǐnchí |
醯利摩訶皤哆沙咩 | xīlīmóhā bóduōshāmiē |
薩婆阿他豆輸朋 阿逝孕 | sàpó atādòu shūpéng āshìyùn |
薩婆薩哆那摩婆薩哆那摩婆伽 | sàpósàduō nǎmó pósàduō nǎmó póqié |
摩罰特豆 怛姪他 | mófá tèdòu dázhítā |
唵阿婆盧醯 盧迦帝 | ǎn apólúxī lújiādì |
迦羅帝 夷醯唎 | jiāluódì yíxīlī |
摩訶菩提薩埵 | móhā pútísàduǒ |
薩婆薩婆 摩囉摩囉 | sàpó sàpó mólà mólà |
摩醯摩醯唎馱孕 | móxī móxī lītuóyùn |
俱盧俱盧羯蒙 | jùlú jùlú jiéméng |
度盧度盧罰闍耶帝 | dùlú dùlú fáshéyédì |
摩訶罰闍耶帝 | móhā fáshéyédì |
陀囉陀囉 地唎尼 室佛囉耶 | tuólà tuólà dìlīní shìfólàyē |
遮囉遮囉 摩麼罰摩囉 穆帝隸 | zhēlà zhēlà mómó fámólà mùdìlì |
伊醯伊醯 室那室那 | yīxī yīxī shìnǎ shìnǎ |
阿囉參佛囉舍利 | ālàshēn fólàshělì |
罰沙罰參 佛囉舍耶 | fáshā fáshēn fólàshěyé |
呼嚧呼嚧摩囉 呼嚧呼嚧醯利 | hūlú hūlú mólà hūlú hūlú xīlī |
娑囉娑囉 悉唎悉唎 蘇嚧蘇嚧 | suōlà suōlà xīlī xīlī sūlú sūlú |
菩提夜菩提夜 菩馱夜菩馱夜 | pútíyè pútíyè pútuóyè pútuóyè |
彌帝唎夜 那囉謹墀 | mídìlīyè nǎlàjǐnchí |
地利瑟尼那 波夜摩那 娑婆訶 | dìlī sènínà pōyèmónà suōpóhā |
悉陀夜 娑婆訶 | xītuóyè suōpóhā |
摩訶悉陀夜 娑婆訶 | móhā xītuóyè suōpóhā |
悉陀喻藝 室皤囉耶 娑婆訶 | xītuóyùyì shìbólàyè suōpóhā |
那囉謹墀 娑婆訶 | nǎlàjǐnchí suōpóhā |
摩囉那囉 娑婆訶 | mólà nǎlà suōpóhā |
悉囉僧阿穆佉耶 娑婆訶 | xīlàsēng amùqūyé suōpóhā |
娑婆摩訶阿悉陀夜 娑婆訶 | suōpó móhā axītuóyé suōpóhā |
者吉囉阿悉陀夜 娑婆訶 | zhějílà axītuóyè suōpóhā |
波陀摩羯悉陀夜 娑婆訶 | bōtuómó jiéxītuóyè suōpóhā |
那囉謹墀皤伽囉耶 娑婆訶 | nǎlàjǐnchí bóqiélàyé suōpóhā |
摩婆利勝羯囉夜 娑婆訶 | mópólì shèngjiélàyè suōpóhā |
南無喝囉怛那哆囉夜耶 | nāmo hēlàdánà duōlàyèyé |
南無阿唎耶 婆嚧吉帝 爍皤囉夜 娑婆訶 | nāmo alīyé pólújídì shuōbólàyè suōpóhā |
唵 悉殿都 漫多囉 跋陀耶 娑婆訶 | ǎn xīdiàndū mànduōlà bátuóyé suōpóhā |`);

const best = "This is the highest blessing.";
const VOWS = [
  "Living beings are countless; I vow to help them all across.",
  "Passions are endless; I vow to cut them off.",
  "The gates of the teaching are beyond measure; I vow to learn them.",
  "The Buddha’s way is unsurpassed; I vow to complete it.",
] as const;
const REPENT = [
  "All the harm I have done since long ago",
  "came from greed, anger and ignorance without beginning,",
  "and was born of my body, speech and mind.",
  "Now I repent of it all.",
] as const;
const REFUGE_VOWS = [
  "I take refuge in the Buddha. May all beings understand the great way and raise the highest wish to awaken.",
  "I take refuge in the Dharma. May all beings enter deeply into the sutras, with wisdom like the sea.",
  "I take refuge in the Sangha. May all beings live together in harmony, with nothing in their way.",
] as const;

const PALI = "pi-Latn";
const ZH = { lang: "zh-Hant", spokenLang: "zh-Latn-pinyin" };
const JA = { lang: "ja", spokenLang: "ja-Latn" };
const BO = { lang: "bo", spokenLang: "bo-Latn" };

export const GROUPS: Group[] = [
  {
    title: "Theravada, in Pali",
    prayers: [
      {
        id: "homage",
        title: "Homage to the Buddha",
        about: "Recited three times at the start of most Theravada chanting.",
        lang: PALI,
        lines: [{ original: "Namo tassa bhagavato arahato sammāsambuddhassa", english: "Homage to the Blessed One, the Worthy One, the Perfectly Awakened One." }],
      },
      {
        id: "refuges",
        title: "The Three Refuges",
        about: "Taking refuge in the Buddha, his teaching and his community.",
        lang: PALI,
        lines: [...refuge("", ""), ...refuge("Dutiyampi ", "For a second time, "), ...refuge("Tatiyampi ", "For a third time, ")],
      },
      {
        id: "precepts",
        title: "The Five Precepts",
        about: "The promises lay Buddhists make, often renewed with a monk or nun after the Three Refuges.",
        lang: PALI,
        lines: lines(`
Pāṇātipātā veramaṇī sikkhāpadaṃ samādiyāmi | I undertake the training to refrain from harming living beings.
Adinnādānā veramaṇī sikkhāpadaṃ samādiyāmi | I undertake the training to refrain from taking what is not given.
Kāmesu micchācārā veramaṇī sikkhāpadaṃ samādiyāmi | I undertake the training to refrain from sexual misconduct.
Musāvādā veramaṇī sikkhāpadaṃ samādiyāmi | I undertake the training to refrain from false speech.
Surāmeraya-majja-pamādaṭṭhānā veramaṇī sikkhāpadaṃ samādiyāmi | I undertake the training to refrain from drink and drugs that lead to carelessness.`),
      },
      {
        id: "gem",
        title: "Recalling the Triple Gem",
        about: "The qualities of the Buddha, the Dhamma and the Sangha, chanted daily. It begins with the words “Itipi so”.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Itipi so bhagavā arahaṁ sammā-sambuddho, | He is a Blessed One, a Worthy One, a Rightly Self-awakened One,
Vijjā-caraṇa-sampanno sugato lokavidū, | consummate in knowledge & conduct, one who has gone the good way, knower of the cosmos,
Anuttaro purisa-damma-sārathi satthā deva-manussānaṁ buddho bhagavāti. | unexcelled trainer of those who can be tamed, teacher of devas & human beings; awakened; blessed.
Svākkhāto bhagavatā dhammo, | The Dhamma is well-expounded by the Blessed One,
Sandiṭṭhiko akāliko ehipassiko, | to be seen here & now, timeless, inviting all to come & see,
Opanayiko paccattaṁ veditabbo viññūhīti. | pertinent, to be seen by the observant for themselves.
Supaṭipanno bhagavato sāvaka-saṅgho, | The Saṅgha of the Blessed One’s disciples who have practiced well,
Uju-paṭipanno bhagavato sāvaka-saṅgho, | the Saṅgha of the Blessed One’s disciples who have practiced straightforwardly,
Ñāya-paṭipanno bhagavato sāvaka-saṅgho, | the Saṅgha of the Blessed One’s disciples who have practiced methodically,
Sāmīci-paṭipanno bhagavato sāvaka-saṅgho, | the Saṅgha of the Blessed One’s disciples who have practiced masterfully,
Yadidaṁ cattāri purisa-yugāni aṭṭha purisa-puggalā: | i.e., the four pairs—the eight types—of noble ones:
Esa bhagavato sāvaka-saṅgho— | That is the Saṅgha of the Blessed One’s disciples—
Āhuneyyo pāhuneyyo dakkhiṇeyyo añjali-karaṇīyo, | worthy of gifts, worthy of hospitality, worthy of offerings, worthy of respect,
Anuttaraṁ puññakkhettaṁ lokassāti. | the incomparable field of merit for the world.`),
      },
      {
        id: "metta-pali",
        title: "Metta Sutta, on goodwill",
        about: "The Buddha’s words on goodwill for all beings, chanted for protection and peace.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Karaṇīyam-attha-kusalena yantaṁ santaṁ padaṁ abhisamecca, | This is to be done by one skilled in aims appreciating the state of peace:
Sakko ujū ca suhujū ca suvaco c’assa mudu anatimānī, | Be capable, upright, & straightforward, easy to instruct, gentle, & not conceited,
Santussako ca subharo ca appakicco ca sallahuka-vutti, | content & easy to support, with few duties, living lightly,
Santindriyo ca nipako ca appagabbho kulesu ananugiddho. | with peaceful faculties, masterful, modest, & no greed for supporters.
Na ca khuddaṁ samācare kiñci yena viññū pare upavadeyyuṁ. | Do not do the slightest thing that the wise would later censure.
Sukhino vā khemino hontu sabbe sattā bhavantu sukhitattā. | Think: Happy & secure, may all beings be happy at heart.
Ye keci pāṇa-bhūtatthi tasā vā thāvarā vā anavasesā, | Whatever beings there may be, weak or strong, without exception,
Dīghā vā ye mahantā vā majjhimā rassakā aṇuka-thūlā, | long, large, middling, short, subtle, blatant,
Diṭṭhā vā ye ca adiṭṭhā ye ca dūre vasanti avidūre, | seen & unseen, living near & far,
Bhūtā vā sambhavesī vā sabbe sattā bhavantu sukhitattā. | born & seeking birth: May all beings be happy at heart.
Na paro paraṁ nikubbetha nātimaññetha katthaci naṁ kiñci, | Let no one deceive another or despise anyone anywhere,
Byārosanā paṭīgha-saññā nāññam-aññassa dukkham-iccheyya. | or through anger or irritation wish for another to suffer.
Mātā yathā niyaṁ puttaṁ āyusā eka-puttam-anurakkhe, | As a mother would risk her life to protect her child, her only child,
Evam-pi sabba-bhūtesu māna-sambhāvaye aparimāṇaṁ. | even so should one cultivate the heart limitlessly with regard to all beings.
Mettañ-ca sabba-lokasmiṁ māna-sambhāvaye aparimāṇaṁ, | With goodwill for the entire cosmos, cultivate the heart limitlessly:
Uddhaṁ adho ca tiriyañ-ca asambādhaṁ averaṁ asapattaṁ. | above, below, & all around, unobstructed, without enmity or hate.
Tiṭṭhañ-caraṁ nisinno vā sayāno vā yāvatassa vigata-middho, | Whether standing, walking, sitting, or lying down, as long as one’s drowsiness is gone,
Etaṁ satiṁ adhiṭṭheyya brahmam-etaṁ vihāraṁ idham-āhu. | one should be resolved on this mindfulness. This is called a sublime abiding here.
Diṭṭhiñ-ca anupagamma sīlavā dassanena sampanno, | Not taken with views, but virtuous & consummate in vision,
Kāmesu vineyya gedhaṁ, Na hi jātu gabbha-seyyaṁ punaretīti. | having subdued desire for sensual pleasures, one never again will lie in the womb.`),
      },
      {
        id: "mangala",
        title: "Mangala Sutta, on blessings",
        about: "The Buddha’s answer on what the highest blessings are, chanted at homes, weddings and new beginnings.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Evam-me sutaṁ, ekaṁ samayaṁ Bhagavā, Sāvatthiyaṁ viharati, Jetavane Anāthapiṇḍikassa, ārāme. | I have heard that at one time the Blessed One was staying near Sāvatthī at Jeta’s Grove, Anāthapiṇḍika’s park.
Atha kho aññatarā devatā, abhikkantāya rattiyā abhikkanta-vaṇṇā kevala-kappaṁ Jetavanaṁ obhāsetvā, yena Bhagavā ten’upasaṅkami. | Then a certain devata, in the far extreme of the night, her extreme radiance lighting up the entirety of Jeta’s Grove, approached the Blessed One.
Upasaṅkamitvā Bhagavantaṁ abhivādetvā ekam-antaṁ aṭṭhāsi. | On approaching, having bowed down to the Blessed One, she stood to one side.
Ekam-antaṁ ṭhitā kho sā devatā Bhagavantaṁ gāthāya ajjhabhāsi. | As she was standing there, she addressed the Blessed One with a verse.
“Bahū devā manussā ca maṅgalāni acintayuṁ ākaṅkhamānā sotthānaṁ brūhi maṅgalam-uttamaṁ. | “Many devas & human beings give thought to blessing, desiring well-being. Tell, then, the highest blessing.”
“Asevanā ca bālānaṁ paṇḍitānañ-ca sevanā pūjā ca pūjanīyānaṁ etam-maṅgalam-uttamaṁ. | [The Buddha:] “Not consorting with fools, consorting with the wise, paying homage to those who deserve homage: ${best}
Paṭirūpa-desa-vāso ca pubbe ca kata-puññatā atta-sammā-paṇidhi ca etam-maṅgalam-uttamaṁ. | Living in a civilized country, having made merit in the past, directing oneself rightly: ${best}
Bāhu-saccañ-ca sippañ-ca vinayo ca susikkhito subhāsitā ca yā vācā etam-maṅgalam-uttamaṁ. | Broad knowledge, skill, discipline well-mastered, words well-spoken: ${best}
Mātā-pitu-upaṭṭhānaṁ putta-dārassa saṅgaho anākulā ca kammantā etam-maṅgalam-uttamaṁ. | Support for one’s parents, assistance to one’s wife & children, jobs that are not left unfinished: ${best}
Dānañ-ca dhamma-cariyā ca ñātakānañ-ca saṅgaho anavajjāni kammāni etam-maṅgalam-uttamaṁ. | Generosity, living by the Dhamma, assistance to one’s relatives, deeds that are blameless: ${best}
Āratī viratī pāpā majja-pānā ca saññamo appamādo ca dhammesu etam-maṅgalam-uttamaṁ. | Avoiding, abstaining from evil; refraining from intoxicants, being heedful with regard to qualities of the mind: ${best}
Gāravo ca nivāto ca santuṭṭhī ca kataññutā kālena dhammassavanaṁ etam-maṅgalam-uttamaṁ. | Respect, humility, contentment, gratitude, hearing the Dhamma on timely occasions: ${best}
Khantī ca sovacassatā samaṇānañ-ca dassanaṁ kālena dhamma-sākacchā etam-maṅgalam-uttamaṁ. | Patience, being easy to instruct, seeing contemplatives, discussing the Dhamma on timely occasions: ${best}
Tapo ca brahma-cariyañ-ca ariya-saccāna-dassanaṁ nibbāna-sacchi-kiriyā ca etam-maṅgalam-uttamaṁ. | Austerity, celibacy, seeing the Noble Truths, realizing unbinding: ${best}
Phuṭṭhassa loka-dhammehi cittaṁ yassa na kampati asokaṁ virajaṁ khemaṁ etam-maṅgalam-uttamaṁ. | A mind that, when touched by the ways of the world, is unshaken, sorrowless, dustless, secure: ${best}
Etādisāni katvāna sabbattham-aparājitā sabbattha sotthiṁ gacchanti tan-tesaṁ maṅgalam-uttamanti.” | Everywhere undefeated when doing these things, people go everywhere in well-being: This is their highest blessing.”`),
      },
      {
        id: "recollections",
        title: "Five Recollections",
        about: "Five facts of life that the Buddha asked everyone to think on often. The leader says the first line.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Handa mayaṁ abhiṇha-paccavekkhaṇa-pāthaṁ bhaṇāmase: | Let us now recite the passage for frequent recollection:
Jarā-dhammomhi jaraṁ anatīto. | I am subject to aging. Aging is unavoidable.
Byādhi-dhammomhi byādhiṁ anatīto. | I am subject to illness. Illness is unavoidable.
Maraṇa-dhammomhi maraṇaṁ anatīto. | I am subject to death. Death is unavoidable.
Sabbehi me piyehi manāpehi nānā-bhāvo vinā-bhāvo. | I will grow different, separate from all that is dear & appealing to me.
Kammassakomhi kamma-dāyādo kamma-yoni kamma-bandhu kamma-paṭisaraṇo. | I am the owner of my actions, heir to my actions, born of my actions, related through my actions, and live dependent on my actions.
Yaṁ kammaṁ karissāmi kalyāṇaṁ vā pāpakaṁ vā tassa dāyādo bhavissāmi. | Whatever I do, for good or for evil, to that will I fall heir.
Evaṁ amhehi abhiṇhaṁ paccavekkhitabbaṁ. | We should often reflect on this.`),
      },
      {
        id: "attitudes",
        title: "Four Sublime Attitudes",
        about: "Goodwill, compassion, joy in the good of others, and calm: first for yourself, then for all beings.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Ahaṁ sukhito homi | May I be happy.
Niddukkho homi | May I be free from stress & pain.
Avero homi | May I be free from animosity.
Abyāpajjho homi | May I be free from oppression.
Anīgho homi | May I be free from trouble.
Sukhī attānaṁ pariharāmi | May I look after myself with ease.
Sabbe sattā sukhitā hontu. | May all living beings be happy.
Sabbe sattā averā hontu. | May all living beings be free from animosity.
Sabbe sattā abyāpajjhā hontu. | May all living beings be free from oppression.
Sabbe sattā anīghā hontu. | May all living beings be free from trouble.
Sabbe sattā sukhī attānaṁ pariharantu. | May all living beings look after themselves with ease.
Sabbe sattā sabba-dukkhā pamuccantu. | May all living beings be freed from all stress & pain.
Sabbe sattā laddha-sampattito mā vigacchantu. | May all living beings not be deprived of the good fortune they have attained.
Sabbe sattā kammassakā kamma-dāyādā kamma-yonī kamma-bandhū kamma-paṭisaraṇā. | All living beings are the owners of their actions, heir to their actions, born of their actions, related through their actions, and live dependent on their actions.
Yaṁ kammaṁ karissanti kalyāṇaṁ vā pāpakaṁ vā tassa dāyādā bhavissanti. | Whatever they do, for good or for evil, to that will they fall heir.
Sabbe sattā sadā hontu averā sukha-jīvino. | May all beings live happily, always free from animosity.
Kataṁ puñña-phalaṁ mayhaṁ sabbe bhāgī bhavantu te. | May all share in the blessings springing from the good I have done.`),
      },
      {
        id: "jaya",
        title: "Jaya Paritta, a victory blessing",
        about: "A blessing that recalls the Buddha’s victory under the Bodhi tree.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Mahā-kāruṇiko nātho hitāya sabba-pāṇinaṁ | (The Buddha), our protector, with great compassion for the welfare of all beings,
Pūretvā pāramī sabbā patto sambodhim-uttamaṁ | having fulfilled all the perfections, attained the highest self-awakening.
Etena sacca-vajjena hotu te jaya-maṅgalaṁ | Through the speaking of this truth, may you have a victory blessing.
Jayanto bodhiyā mūle Sakyānaṁ nandi-vaḍḍhano | Victorious at the foot of the Bodhi tree, was he who increased the Sakyans’ delight.
Evaṁ tvaṁ vijayo hohi jayassu jaya-maṅgale | May you have the same sort of victory. May you win victory blessings.
Aparājita-pallaṅke sīse paṭhavi-pokkhare abhiseke sabba-buddhānaṁ aggappatto pamodati | At the head of the lotus leaf of the world on the undefeated seat consecrated by all the Buddhas, he rejoiced in the utmost attainment.
Sunakkhattaṁ sumaṅgalaṁ supabhātaṁ suhuṭṭhitaṁ sukhaṇo sumuhutto ca suyiṭṭhaṁ brahmacārisu | A lucky star it is, a lucky blessing, a lucky dawn, a lucky sacrifice, a lucky instant, a lucky moment, a lucky offering:
padakkhiṇaṁ kāya-kammaṁ vācā-kammaṁ padakkhiṇaṁ padakkhiṇaṁ mano-kammaṁ paṇidhī te padakkhiṇā | i.e., a rightful bodily act, a rightful verbal act, a rightful mental act, your rightful intentions with regard to those who lead the holy life.
Padakkhiṇāni katvāna labhantatthe, padakkhiṇe | Doing these rightful things, your rightful aims are achieved.`),
      },
      {
        id: "veneration",
        title: "Veneration",
        about: "Asking forgiveness, then honouring the Buddha, the Dhamma and the Sangha.",
        lang: PALI,
        credit: GUIDE,
        lines: lines(`
Ukāsa. Dvārattayena kataṁ, sabbaṁ apāradhaṁ khamatu no (me) bhante. | We (I) ask your leave. We (I) ask you to forgive us (me) for whatever wrong we (I) have done with the three doors (of body, speech, & mind).
Vandāmi bhante cetiyaṁ, sabbaṁ sabbattha ṭhāne, supatiṭṭhitaṁ sārīraṅka-dhātuṁ, mahā-bodhiṁ buddha-rūpaṁ, sakkāratthaṁ. | I revere every stupa established in every place, every relic of the Buddha’s body, every Great Bodhi tree, every Buddha image that is an object of veneration.
Ahaṁ vandāmi dhātuyo. Ahaṁ vandāmi sabbaso, iccetaṁ ratanattayaṁ, ahaṁ vandāmi sabbadā. | I revere the relics. I revere them everywhere. I always revere the Triple Gem.
Buddha-pūjā mahā-tejavanto, Dhamma-pūjā mahappañño, Saṅgha-pūjā mahā-bhogāvaho. | Homage to the Buddha brings great majesty; homage to the Dhamma, great discernment; homage to the Saṅgha, great wealth.
Buddhaṁ Dhammaṁ Saṅghaṁ, jīvitaṁ yāva-nibbānaṁ saraṇaṁ gacchāmi. | I go to the Buddha, Dhamma, & Saṅgha as my life & refuge until reaching unbinding.
Parisuddho ahaṁ bhante, parisuddhoti maṁ, Buddho Dhammo Saṅgho dhāretu. | I am morally pure. May the Buddha, Dhamma, & Saṅgha recognize me as morally pure.
Sabbe sattā sadā hontu averā sukha-jīvino. | May all living beings always live happily, free from animosity.
Kataṁ puñña-phalaṁ mayhaṁ, sabbe bhāgī bhavantu te. | May all share in the blessings springing from the good I have done.`),
      },
      {
        id: "light",
        title: "Offering light",
        about: "Said while lighting a lamp or candle.",
        lang: PALI,
        lines: [
          { original: "Ghanasārappadittena dīpena tamadhaṃsinā", english: "With a lamp bright with camphor, which breaks the darkness," },
          { original: "tilokadīpaṃ sambuddhaṃ pūjayāmi tamonudaṃ", english: "I honour the Perfectly Awakened One, light of the three worlds, who drives darkness away." },
        ],
      },
      {
        id: "flowers",
        title: "Offering flowers",
        about: "The flowers will fade, and so will we.",
        lang: PALI,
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
        lang: PALI,
        lines: [
          { original: "Gandhasambhārayuttena dhūpenāhaṃ sugandhinā", english: "With incense blended from fragrant things" },
          { original: "pūjaye pūjanīyaṃ taṃ pūjābhājanamuttamaṃ", english: "I honour the one worthy of honour, highest of those who receive offerings." },
        ],
      },
      {
        id: "water",
        title: "Offering water",
        about: "Said while placing a bowl of clean water.",
        lang: PALI,
        lines: [
          { original: "Adhivāsetu no bhante pānīyaṃ parikappitaṃ", english: "Venerable sir, please accept the water we have prepared." },
          { original: "anukampaṃ upādāya paṭiggaṇhātu uttama", english: "Out of compassion receive it, O highest one." },
        ],
      },
      {
        id: "merit",
        title: "Sharing merit with family",
        about: "Often said for relatives who have died.",
        lang: PALI,
        lines: [
          { original: "Idaṃ me ñātinaṃ hotu", english: "May this go to my relatives." },
          { original: "sukhitā hontu ñātayo", english: "May my relatives be happy." },
          { original: "Sādhu, sādhu, sādhu", english: "It is well, it is well, it is well." },
        ],
      },
      {
        id: "metta",
        title: "Metta Sutta, in English",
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
  {
    title: "Chinese",
    prayers: [
      {
        id: "amitabha",
        title: "The name of Amitabha Buddha",
        about: "Repeated steadily in Pure Land practice, often in time with a wooden fish.",
        lang: "zh-Hant",
        spokenLang: "zh-Latn-pinyin",
        lines: [{ original: "南無阿彌陀佛", spoken: "Nāmó Āmítuófó", english: "Homage to Amitabha Buddha." }],
      },
      { id: "heart-zh", title: "The Heart Sutra, in Chinese", about: HEART_ABOUT, ...ZH, lines: HEART_ZH },
      {
        id: "mani-zh",
        title: "The Six Syllables of Guanyin",
        about: "Om mani padme hum as it is written in Chinese. The recording is from a temple in Taiwan, which may say it a little differently.",
        ...ZH,
        lines: lines("唵嘛呢叭咪吽 | Ōng mā nī bēi mēi hōng | Recited with a heart of compassion for all beings."),
      },
      {
        id: "refuges-zh",
        title: "The Three Refuges",
        about: "Refuge with a wish for all beings, sung at the end of daily services.",
        ...ZH,
        lines: [
          { original: "自皈依佛 當願眾生 體解大道 發無上心", spoken: "Zì guīyī fó, dāng yuàn zhòngshēng, tǐjiě dàdào, fā wúshàng xīn", english: REFUGE_VOWS[0] },
          { original: "自皈依法 當願眾生 深入經藏 智慧如海", spoken: "Zì guīyī fǎ, dāng yuàn zhòngshēng, shēnrù jīngzàng, zhìhuì rú hǎi", english: REFUGE_VOWS[1] },
          { original: "自皈依僧 當願眾生 統理大眾 一切無礙", spoken: "Zì guīyī sēng, dāng yuàn zhòngshēng, tǒnglǐ dàzhòng, yīqiè wú’ài", english: REFUGE_VOWS[2] },
        ],
      },
      {
        id: "repent-zh",
        title: "The Verse of Repentance",
        about: "Said to let go of past harm, often before taking refuge or precepts. Many temples begin it with 往昔, wǎng xī.",
        ...ZH,
        lines: [
          { original: "我昔所造諸惡業", spoken: "Wǒ xī suǒ zào zhū è yè", english: REPENT[0] },
          { original: "皆由無始貪瞋癡", spoken: "jiē yóu wú shǐ tān chēn chī", english: REPENT[1] },
          { original: "從身語意之所生", spoken: "cóng shēn yǔ yì zhī suǒ shēng", english: REPENT[2] },
          { original: "一切我今皆懺悔", spoken: "yīqiè wǒ jīn jiē chànhuǐ", english: REPENT[3] },
        ],
      },
      {
        id: "vows",
        title: "The Four Great Vows",
        about: "The vows of a bodhisattva.",
        ...ZH,
        lines: [
          { original: "眾生無邊誓願度", spoken: "Zhòngshēng wúbiān shìyuàn dù", english: VOWS[0] },
          { original: "煩惱無盡誓願斷", spoken: "Fánnǎo wújìn shìyuàn duàn", english: VOWS[1] },
          { original: "法門無量誓願學", spoken: "Fǎmén wúliàng shìyuàn xué", english: VOWS[2] },
          { original: "佛道無上誓願成", spoken: "Fódào wúshàng shìyuàn chéng", english: VOWS[3] },
        ],
      },
      {
        id: "compassion",
        title: "The Great Compassion Mantra",
        about: "The long mantra of Guanyin, chanted in morning services. The characters copy the sound of Sanskrit words, so it is recited for its sound, with compassion in mind, and has no line-by-line meaning here.",
        ...ZH,
        lines: COMPASSION,
      },
      {
        id: "merit-zh",
        title: "Sharing the merit",
        about: "Said at the end of practice in Pure Land temples.",
        ...ZH,
        lines: lines(`
願以此功德 莊嚴佛淨土 | Yuàn yǐ cǐ gōngdé, zhuāngyán fó jìngtǔ | May this merit adorn the Buddha’s pure land,
上報四重恩 下濟三途苦 | shàng bào sì zhòng ēn, xià jì sān tú kǔ | repay the four great kindnesses above, and relieve those who suffer in the three lower paths below.
若有見聞者 悉發菩提心 | ruò yǒu jiànwén zhě, xī fā pútí xīn | May all who see or hear of it raise the wish to awaken,
盡此一報身 同生極樂國 | jìn cǐ yī bào shēn, tóng shēng jílè guó | and when this life is over, be born together in the Land of Bliss.`),
      },
    ],
  },
  {
    title: "Japanese",
    prayers: [
      { id: "heart-ja", title: "Hannya Shingyō, the Heart Sutra", about: HEART_ABOUT, ...JA, lines: HEART_JA },
      {
        id: "amitabha-ja",
        title: "Namu Amida Butsu",
        about: "The same name as it is recited in Japan.",
        lang: "ja",
        spokenLang: "ja-Latn",
        lines: [{ original: "南無阿弥陀仏", spoken: "Namu Amida Butsu", english: "Homage to Amida Buddha." }],
      },
      {
        id: "lotus",
        title: "Namu Myōhō Renge Kyō",
        about: "The title of the Lotus Sutra, chanted in all Nichiren schools. Some say “Nam” for “Namu”.",
        ...JA,
        lines: lines("南無妙法蓮華経 | Namu Myōhō Renge Kyō | Homage to the wonderful Dharma of the Lotus Sutra."),
      },
      {
        id: "vows-ja",
        title: "Shigu Seigan, the Four Vows",
        about: "The vows of a bodhisattva, recited in Zen and other schools.",
        ...JA,
        lines: [
          { original: "衆生無辺誓願度", spoken: "Shujō muhen seigan do", english: VOWS[0] },
          { original: "煩悩無尽誓願断", spoken: "Bonnō mujin seigan dan", english: VOWS[1] },
          { original: "法門無量誓願学", spoken: "Hōmon muryō seigan gaku", english: VOWS[2] },
          { original: "仏道無上誓願成", spoken: "Butsudō mujō seigan jō", english: VOWS[3] },
        ],
      },
      {
        id: "kannon",
        title: "Enmei Jukku Kannon Gyō",
        about: "The ten-line sutra of Kannon, the bodhisattva of compassion, repeated many times in Zen temples.",
        ...JA,
        lines: lines(`
觀世音 | Kan ze on | Kanzeon, who hears the cries of the world,
南無佛 | na mu butsu | homage to the Buddha.
與佛有因 | yo butsu u in | With the Buddha I share a cause;
與佛有縁 | yo butsu u en | with the Buddha I share a bond;
佛法僧縁 | buppō sō en | and a bond with the Buddha, the Dharma and the Sangha:
常樂我淨 | jō raku ga jō | lasting, joyful, true and pure.
朝念觀世音 | chō nen kan ze on | In the morning, my thoughts are with Kanzeon;
暮念觀世音 | bo nen kan ze on | in the evening, my thoughts are with Kanzeon.
念念從心起 | nen nen jū shin ki | Thought after thought arises from the heart;
念念不離心 | nen nen fu ri shin | thought after thought is not apart from the heart.`),
      },
      {
        id: "repent-ja",
        title: "Sangemon, the Verse of Repentance",
        about: "Said to let go of past harm, before the refuges or precepts.",
        ...JA,
        lines: [
          { original: "我昔所造諸惡業", spoken: "Ga shaku sho zō sho aku gō", english: REPENT[0] },
          { original: "皆由無始貪瞋癡", spoken: "kai yū mu shi ton jin chi", english: REPENT[1] },
          { original: "從身口意之所生", spoken: "jū shin ku i shi sho shō", english: REPENT[2] },
          { original: "一切我今皆懺悔", spoken: "is-sai ga kon kai san ge", english: REPENT[3] },
        ],
      },
      {
        id: "refuges-ja",
        title: "Sankiemon, the Three Refuges",
        about: "Refuge with a wish for all beings, as recited in Sōtō Zen.",
        lang: "ja-Latn",
        lines: [
          { original: "Ji ki e butsu, tō gan shu jō, tai ge dai dō, hotsu mu jō i", english: REFUGE_VOWS[0] },
          { original: "Ji ki e hō, tō gan shu jō, jin nyū kyō zō, chi e nyo kai", english: REFUGE_VOWS[1] },
          { original: "Ji ki e sō, tō gan shu jō, tō ri dai shu, is-sai mu ge", english: REFUGE_VOWS[2] },
        ],
      },
    ],
  },
  {
    title: "Korean and Vietnamese",
    prayers: [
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
        id: "gate-ko",
        title: "The Heart Sutra mantra, in Korean",
        about: "The last line of the Heart Sutra, as it is said in Korea.",
        lang: "ko",
        spokenLang: "ko-Latn",
        lines: lines("아제 아제 바라아제 바라승아제 모지 사바하 | Aje aje bara-aje baraseung-aje moji sabaha | Gone, gone, gone beyond, gone wholly beyond. Awakening. So be it."),
      },
      {
        id: "gate-vi",
        title: "The Heart Sutra mantra, in Vietnamese",
        about: "The last line of the Heart Sutra, as it is said in Vietnam.",
        lang: "vi",
        lines: lines("Yết đế, yết đế, Ba la yết đế, Ba la tăng yết đế, Bồ đề tát bà ha | Gone, gone, gone beyond, gone wholly beyond. Awakening. So be it."),
      },
    ],
  },
  {
    title: "Tibetan",
    prayers: [
      {
        id: "mani",
        title: "Om mani padme hum",
        about: "The mantra of Avalokiteshvara (Chenrezig), the bodhisattva of compassion. “Mani” means jewel and “padme” refers to a lotus; teachers explain the whole in different ways. Tibetans say it Om Mani Peme Hung.",
        lang: "bo",
        spokenLang: "sa-Latn",
        lines: [{ original: "ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྂ", spoken: "Oṃ maṇi padme hūṃ", english: "Recited with a heart of compassion for all beings." }],
      },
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
        id: "immeasurables",
        title: "The Four Immeasurables",
        about: "Love, compassion, joy and equanimity for all beings, said after taking refuge.",
        ...BO,
        lines: lines(`
སེམས་ཅན་ཐམས་ཅད་བདེ་བ་དང་བདེ་བའི་རྒྱུ་དང་ལྡན་པར་གྱུར་ཅིག | Semchen tamché dewa dang dewé gyu dang denpar gyur chik | May all beings have happiness and the causes of happiness.
སྡུག་བསྔལ་དང་སྡུག་བསྔལ་གྱི་རྒྱུ་དང་བྲལ་བར་གྱུར་ཅིག | Dukngal dang dukngal gyi gyu dang dralwar gyur chik | May they be free from suffering and the causes of suffering.
སྡུག་བསྔལ་མེད་པའི་བདེ་བ་དང་མི་འབྲལ་བར་གྱུར་ཅིག | Dukngal mepé dewa dang mindralwar gyur chik | May they never be parted from the happiness that has no suffering.
ཉེ་རིང་ཆགས་སྡང་གཉིས་དང་བྲལ་བའི་བཏང་སྙོམ་ཚད་མེད་པ་ལ་གནས་པར་གྱུར་ཅིག | Nyering chakdang nyi dang dralwé tang nyom tsemepa la nepar gyur chik | May they rest in boundless equanimity, free from holding some close and others far.`),
      },
      {
        id: "muni",
        title: "The Mantra of Shakyamuni Buddha",
        about: "Calls on the historical Buddha as Muni, the sage. “Maha” means great.",
        ...BO,
        lines: lines("ཨོཾ་མུ་ནེ་མུ་ནེ་མ་ཧཱ་མུ་ན་ཡེ་སྭ་ཧཱ། | Om muné muné maha munayé soha | Om, sage, sage, great sage, so be it."),
      },
      {
        id: "tara",
        title: "The Mantra of Tara",
        about: "Green Tara is called on for swift help and protection from fear.",
        ...BO,
        lines: lines("ཨོཾ་ཏཱ་རེ་ཏུཏྟཱ་རེ་ཏུ་རེ་སྭཱ་ཧཱ། | Om taré tuttaré turé soha | A call to Tara, the swift one who frees beings from danger."),
      },
      {
        id: "gate",
        title: "The Heart Sutra mantra, in Sanskrit",
        about: "The last line of the Heart Sutra, kept in Sanskrit in Tibet and across the Mahayana world.",
        lang: "sa",
        spokenLang: "sa-Latn",
        lines: lines("गते गते पारगते पारसंगते बोधि स्वाहा | Gate gate pāragate pārasaṃgate bodhi svāhā | Gone, gone, gone beyond, gone wholly beyond. Awakening. So be it."),
      },
    ],
  },
];
