import wordsByLevel from '../../../assets/Words by Level.txt';

type CustomVocabulary = {
  kana: string;
  kanaReading?: string;
  meanings: string[];
  onyomi?: string[];
  kunyomi?: string[];
  readings?: string[];
  note?: string;
};

// Shapes includes forms, their parts, and the dimensions used to describe them.
const SHAPES_KANJI: CustomVocabulary[] = [
  { kana: '円', meanings: ['circle', 'round'], onyomi: ['en'], kunyomi: ['marui'] },
  { kana: '丸', meanings: ['round', 'circle'], onyomi: ['gan'], kunyomi: ['maru', 'marui', 'marumeru'] },
  { kana: '角', meanings: ['angle', 'corner', 'horn'], onyomi: ['kaku'], kunyomi: ['kado', 'tsuno'] },
  { kana: '方', meanings: ['direction', 'way', 'square'], onyomi: ['hou'], kunyomi: ['kata'] },
  { kana: '形', meanings: ['shape', 'form'], onyomi: ['kei', 'gyou'], kunyomi: ['kata', 'katachi'] },
  { kana: '型', meanings: ['model', 'mold', 'type'], onyomi: ['kei'], kunyomi: ['kata'] },
  { kana: '線', meanings: ['line'], onyomi: ['sen'], kunyomi: [] },
  { kana: '点', meanings: ['point', 'dot'], onyomi: ['ten'], kunyomi: [] },
  { kana: '辺', meanings: ['side', 'edge', 'vicinity'], onyomi: ['hen'], kunyomi: ['atari', 'be'] },
  { kana: '面', meanings: ['surface', 'face'], onyomi: ['men'], kunyomi: ['omo', 'omote', 'tsura'] },
  { kana: '直', meanings: ['straight', 'direct'], onyomi: ['choku', 'jiki'], kunyomi: ['tadachini', 'naosu', 'naoru'] },
  { kana: '曲', meanings: ['curve', 'bend'], onyomi: ['kyoku'], kunyomi: ['magaru', 'mageru'] },
  { kana: '平', meanings: ['flat', 'level'], onyomi: ['hei', 'byou'], kunyomi: ['taira', 'hira'] },
  { kana: '立', meanings: ['stand', 'upright'], onyomi: ['ritsu', 'ryuu'], kunyomi: ['tatsu', 'tateru'] },
  { kana: '体', meanings: ['body', 'substance'], onyomi: ['tai', 'tei'], kunyomi: ['karada'] },
  { kana: '球', meanings: ['sphere', 'ball'], onyomi: ['kyuu'], kunyomi: ['tama'] },
  { kana: '玉', meanings: ['ball', 'jewel'], onyomi: ['gyoku'], kunyomi: ['tama'] },
  { kana: '輪', meanings: ['ring', 'wheel'], onyomi: ['rin'], kunyomi: ['wa'] },
  { kana: '弧', meanings: ['arc'], onyomi: ['ko'], kunyomi: [] },
  { kana: '弓', meanings: ['bow'], onyomi: ['kyuu'], kunyomi: ['yumi'] },
  { kana: '凸', meanings: ['convex', 'protrude'], onyomi: ['totsu'], kunyomi: [] },
  { kana: '凹', meanings: ['concave', 'hollow'], onyomi: ['ou'], kunyomi: [] },
  { kana: '正', meanings: ['correct', 'regular'], onyomi: ['sei', 'shou'], kunyomi: ['tadashii', 'tadasu', 'masa'] },
  { kana: '長', meanings: ['long', 'length'], onyomi: ['chou'], kunyomi: ['nagai'] },
  { kana: '短', meanings: ['short'], onyomi: ['tan'], kunyomi: ['mijikai'] },
  { kana: '太', meanings: ['thick', 'fat'], onyomi: ['tai', 'ta'], kunyomi: ['futoi', 'futoru'] },
  { kana: '細', meanings: ['thin', 'slender'], onyomi: ['sai'], kunyomi: ['hosoi', 'hosoru', 'komakai', 'komaka'] },
  { kana: '幅', meanings: ['width', 'breadth'], onyomi: ['fuku'], kunyomi: ['haba'] },
  { kana: '厚', meanings: ['thick', 'thickness'], onyomi: ['kou'], kunyomi: ['atsui'] },
  { kana: '薄', meanings: ['thin', 'dilute'], onyomi: ['haku'], kunyomi: ['usui', 'usumeru', 'usumaru', 'usuragu', 'usureru'] },
];

// Beginner conversation: introductions, today/weather, everyday activities, and school.
// These form familiar words such as 名前, 今日, 天気, 元気, 学生, and 先生.
// Keep this concept's default readings short; Full Joyo Readings remains available.
const SMALLTALK_KANJI: CustomVocabulary[] = [
  { kana: '私', meanings: ['I', 'me', 'private'], onyomi: ['shi'], kunyomi: ['watashi'] },
  { kana: '名', meanings: ['name'], onyomi: ['mei'], kunyomi: ['na'] },
  { kana: '前', meanings: ['before', 'in front'], onyomi: ['zen'], kunyomi: ['mae'] },
  { kana: '人', meanings: ['person', 'people'], onyomi: ['jin', 'nin'], kunyomi: ['hito'] },
  { kana: '友', meanings: ['friend'], onyomi: ['yuu'], kunyomi: ['tomo'] },
  { kana: '何', meanings: ['what'], onyomi: ['ka'], kunyomi: ['nani', 'nan'] },
  { kana: '日', meanings: ['day', 'sun'], onyomi: ['nichi'], kunyomi: ['hi', 'ka'] },
  { kana: '今', meanings: ['now'], onyomi: ['kon'], kunyomi: ['ima'] },
  { kana: '天', meanings: ['sky', 'heaven'], onyomi: ['ten'], kunyomi: ['ama'] },
  { kana: '気', meanings: ['spirit', 'mood', 'air'], onyomi: ['ki'], kunyomi: [] },
  { kana: '元', meanings: ['origin', 'basis'], onyomi: ['gen'], kunyomi: ['moto'] },
  { kana: '好', meanings: ['like', 'fond'], onyomi: ['kou'], kunyomi: ['konomu', 'suku'] },
  { kana: '会', meanings: ['meet', 'meeting'], onyomi: ['kai'], kunyomi: ['au'] },
  { kana: '話', meanings: ['talk', 'story'], onyomi: ['wa'], kunyomi: ['hanasu', 'hanashi'] },
  { kana: '聞', meanings: ['hear', 'listen', 'ask'], onyomi: ['bun'], kunyomi: ['kiku'] },
  { kana: '言', meanings: ['say', 'word'], onyomi: ['gen'], kunyomi: ['iu', 'koto'] },
  { kana: '見', meanings: ['see', 'look'], onyomi: ['ken'], kunyomi: ['miru'] },
  { kana: '行', meanings: ['go'], onyomi: ['kou'], kunyomi: ['iku'] },
  { kana: '来', meanings: ['come'], onyomi: ['rai'], kunyomi: ['kuru'] },
  { kana: '帰', meanings: ['return', 'go home'], onyomi: ['ki'], kunyomi: ['kaeru'] },
  { kana: '食', meanings: ['eat', 'food'], onyomi: ['shoku'], kunyomi: ['taberu'] },
  { kana: '飲', meanings: ['drink'], onyomi: ['in'], kunyomi: ['nomu'] },
  { kana: '水', meanings: ['water'], onyomi: ['sui'], kunyomi: ['mizu'] },
  { kana: '学', meanings: ['learn', 'study'], onyomi: ['gaku'], kunyomi: ['manabu'] },
  { kana: '生', meanings: ['life', 'birth'], onyomi: ['sei'], kunyomi: ['ikiru', 'umareru'] },
  { kana: '先', meanings: ['ahead', 'previous'], onyomi: ['sen'], kunyomi: ['saki'] },
  { kana: '年', meanings: ['year', 'age'], onyomi: ['nen'], kunyomi: ['toshi'] },
  { kana: '朝', meanings: ['morning'], onyomi: ['chou'], kunyomi: ['asa'] },
  { kana: '夜', meanings: ['night', 'evening'], onyomi: ['ya'], kunyomi: ['yoru'] },
  { kana: '時', meanings: ['time', 'hour'], onyomi: ['ji'], kunyomi: ['toki'] },
];

// Temporal focuses on relative location, distance, directions, and spatial area.
// Whole words and kana phrases have their own readings, rather than on/kun readings.
const TEMPORAL_VOCABULARY: CustomVocabulary[] = [
  { kana: 'ここ', meanings: ['here', 'this place'], readings: ['koko'] },
  { kana: 'そこ', meanings: ['there', 'that place near you'], readings: ['soko'] },
  { kana: 'あそこ', meanings: ['over there', 'that place away from us'], readings: ['asoko'] },
  { kana: 'どこ', meanings: ['where', 'which place'], readings: ['doko'] },
  { kana: 'こちら', meanings: ['this way', 'this side'], readings: ['kochira'] },
  { kana: 'そちら', meanings: ['that way', 'your side'], readings: ['sochira'] },
  { kana: 'あちら', meanings: ['over that way', 'that side over there'], readings: ['achira'] },
  { kana: 'どちら', meanings: ['which way', 'which side'], readings: ['dochira'] },
  { kana: 'この辺', meanings: ['around here', 'this area'], readings: ['konohen'] },
  { kana: 'その辺', meanings: ['around there', 'that area near you'], readings: ['sonohen'] },
  { kana: 'あの辺', meanings: ['around over there', 'that area over there'], readings: ['anohen'] },
  { kana: 'どの辺', meanings: ['around where', 'which area'], readings: ['donohen'] },
  { kana: '近い', meanings: ['near', 'close'], readings: ['chikai'] },
  { kana: '遠い', meanings: ['far', 'distant'], readings: ['tooi'] },
  { kana: '隣', meanings: ['next to', 'next door'], readings: ['tonari'] },
  { kana: '向こう', meanings: ['over there', 'the other side', 'beyond'], readings: ['mukou'] },
  { kana: '上', meanings: ['above', 'up', 'on top'], onyomi: ['jou'], kunyomi: ['ue'] },
  { kana: '下', meanings: ['below', 'down', 'under'], onyomi: ['ka', 'ge'], kunyomi: ['shita'] },
  { kana: '左', meanings: ['left'], onyomi: ['sa'], kunyomi: ['hidari'] },
  { kana: '右', meanings: ['right'], onyomi: ['u', 'yuu'], kunyomi: ['migi'] },
  { kana: '前', meanings: ['before', 'in front'], onyomi: ['zen'], kunyomi: ['mae'] },
  { kana: '後', meanings: ['behind', 'after'], onyomi: ['go', 'kou'], kunyomi: ['ushiro', 'ato'] },
  { kana: '中', meanings: ['inside', 'middle'], onyomi: ['chuu'], kunyomi: ['naka'] },
  { kana: '外', meanings: ['outside'], onyomi: ['gai', 'ge'], kunyomi: ['soto'] },
  { kana: '内', meanings: ['inside', 'within'], onyomi: ['nai'], kunyomi: ['uchi'] },
  { kana: '東', meanings: ['east'], onyomi: ['tou'], kunyomi: ['higashi'] },
  { kana: '西', meanings: ['west'], onyomi: ['sei', 'sai'], kunyomi: ['nishi'] },
  { kana: '南', meanings: ['south'], onyomi: ['nan'], kunyomi: ['minami'] },
  { kana: '北', meanings: ['north'], onyomi: ['hoku'], kunyomi: ['kita'] },
  { kana: '間', meanings: ['between', 'space', 'interval'], onyomi: ['kan', 'ken'], kunyomi: ['aida', 'ma'] },
];

// Everyday time: parts of the day, relative dates, calendar periods, and timing.
const TIME_VOCABULARY: CustomVocabulary[] = [
  { kana: '今', meanings: ['now'], onyomi: ['kon'], kunyomi: ['ima'] },
  { kana: '時', meanings: ['time', 'hour'], onyomi: ['ji'], kunyomi: ['toki'] },
  { kana: '朝', meanings: ['morning'], onyomi: ['chou'], kunyomi: ['asa'] },
  { kana: '昼', meanings: ['daytime', 'noon'], onyomi: ['chuu'], kunyomi: ['hiru'] },
  { kana: '夜', meanings: ['night', 'evening'], onyomi: ['ya'], kunyomi: ['yoru'] },
  { kana: '日', meanings: ['day', 'sun'], onyomi: ['nichi'], kunyomi: ['hi', 'ka'] },
  { kana: '今日', meanings: ['today'], readings: ['kyou'] },
  { kana: '昨日', meanings: ['yesterday'], readings: ['kinou'] },
  { kana: '明日', meanings: ['tomorrow'], readings: ['ashita', 'asu'] },
  { kana: '一昨日', meanings: ['the day before yesterday', 'day before yesterday'], readings: ['ototoi'] },
  { kana: '明後日', meanings: ['the day after tomorrow', 'day after tomorrow'], readings: ['asatte'] },
  { kana: '今朝', meanings: ['this morning'], readings: ['kesa'] },
  { kana: '今晩', meanings: ['this evening', 'tonight'], readings: ['konban'] },
  { kana: '今夜', meanings: ['tonight', 'this night'], readings: ['konya'] },
  { kana: '毎日', meanings: ['every day', 'daily'], readings: ['mainichi'] },
  { kana: '毎朝', meanings: ['every morning'], readings: ['maiasa'] },
  { kana: '毎晩', meanings: ['every night', 'every evening'], readings: ['maiban'] },
  { kana: '今週', meanings: ['this week'], readings: ['konshuu'] },
  { kana: '先週', meanings: ['last week'], readings: ['senshuu'] },
  { kana: '来週', meanings: ['next week'], readings: ['raishuu'] },
  { kana: '今月', meanings: ['this month'], readings: ['kongetsu'] },
  { kana: '先月', meanings: ['last month'], readings: ['sengetsu'] },
  { kana: '来月', meanings: ['next month'], readings: ['raigetsu'] },
  { kana: '今年', meanings: ['this year'], readings: ['kotoshi'] },
  { kana: '去年', meanings: ['last year'], readings: ['kyonen'] },
  { kana: '来年', meanings: ['next year'], readings: ['rainen'] },
  { kana: 'いつ', meanings: ['when'], readings: ['itsu'] },
  { kana: 'もう', meanings: ['already'], readings: ['mou'] },
  { kana: 'まだ', meanings: ['still', 'not yet'], readings: ['mada'] },
  { kana: 'すぐ', meanings: ['soon', 'immediately', 'right away'], readings: ['sugu'] },
];

// Clause endings, sentence connectors, and limiting/comparison expressions.
// Grammar notes: https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf
// Connector distinctions: https://kotoba.ninjal.ac.jp/qa/yokuaru/qa-63/
const MODIFIERS_VOCABULARY: CustomVocabulary[] = [
  { kana: 'なら', meanings: ['if', 'if that is the case'], readings: ['nara'], note: 'Introduces a condition or responds to a topic already mentioned.' },
  { kana: 'から', meanings: ['because', 'since', 'from'], readings: ['kara'], note: 'After a clause: because. After a place or time: from.' },
  { kana: 'だから', meanings: ['so', 'therefore', "that is why", "that's why"], readings: ['dakara'] },
  { kana: 'ので', meanings: ['because', 'since'], readings: ['node'], note: 'Gives a reason, often more softly than から. Nouns and na-adjectives take なので.' },
  { kana: 'ですから', meanings: ['therefore', 'so'], readings: ['desukara'] },
  { kana: 'でも', meanings: ['but', 'however'], readings: ['demo'] },
  { kana: 'けど', meanings: ['but', 'although'], readings: ['kedo'] },
  { kana: 'けれど', meanings: ['but', 'although'], readings: ['keredo'] },
  { kana: 'けれども', meanings: ['but', 'although'], readings: ['keredomo'] },
  { kana: 'しかし', meanings: ['however', 'but'], readings: ['shikashi'] },
  { kana: 'のに', meanings: ['even though', 'although'], readings: ['noni'], note: 'In this set: an unexpected contrast between clauses. It has other uses in different constructions.' },
  { kana: 'それでも', meanings: ['even so', 'nevertheless'], readings: ['soredemo'] },
  { kana: 'そして', meanings: ['and', 'and then'], readings: ['soshite'] },
  { kana: 'それから', meanings: ['after that', 'and then'], readings: ['sorekara'] },
  { kana: 'それで', meanings: ['so', 'as a result'], readings: ['sorede'], note: 'Connects a situation to its result; それから usually indicates a sequence.' },
  { kana: 'それに', meanings: ['besides', 'moreover', 'in addition'], readings: ['soreni'] },
  { kana: 'また', meanings: ['also', 'again'], readings: ['mata'] },
  { kana: 'または', meanings: ['or'], readings: ['matawa'] },
  { kana: 'それとも', meanings: ['or', 'or else'], readings: ['soretomo'] },
  { kana: 'もし', meanings: ['if', 'supposing'], readings: ['moshi'] },
  { kana: 'もしも', meanings: ['if', 'supposing'], readings: ['moshimo'] },
  { kana: 'たら', meanings: ['if', 'when'], readings: ['tara'], note: 'A conditional ending attached to a conjugated verb or other predicate, rather than a standalone word.' },
  { kana: 'ても', meanings: ['even if', 'even though'], readings: ['temo'], note: 'A clause ending. Some verb forms use でも instead, depending on their te-form.' },
  { kana: 'ながら', meanings: ['while', 'while doing'], readings: ['nagara'], note: 'Attaches to a verb stem to describe simultaneous actions by the same subject.' },
  { kana: 'まで', meanings: ['until', 'up to', 'as far as'], readings: ['made'] },
  { kana: 'より', meanings: ['than'], readings: ['yori'] },
  { kana: 'だけ', meanings: ['only', 'just'], readings: ['dake'] },
  { kana: 'しか', meanings: ['only', 'nothing but'], readings: ['shika'], note: 'Used with a negative predicate. だけ does not require a negative predicate.' },
  { kana: 'たとえば', meanings: ['for example', 'for instance'], readings: ['tatoeba'] },
  { kana: 'つまり', meanings: ['in other words', 'that is'], readings: ['tsumari'] },
];

const buildConcept = (value: string, tabLabel: string, entries: CustomVocabulary[]) => {
  const dataset = entries.map((entry, index) => ({
    id: `${value}_${String(index + 1).padStart(3, '0')}`,
    kana: entry.kana,
    answers: entry.readings || [...(entry.onyomi || []), ...(entry.kunyomi || [])],
    onyomi: entry.onyomi || [],
    kunyomi: entry.kunyomi || [],
  }));
  // A prompt can have different readings and meanings in different concepts.
  const details = Object.fromEntries(entries.map((entry, index) => [entry.kana, {
    readings: dataset[index].answers,
    phraseReadings: entry.readings,
    kanaReading: entry.kanaReading,
    meanings: entry.meanings,
    note: entry.note,
  }]));
  return { value, label: `Custom ${tabLabel}`, tabLabel, family: 'custom', level: 'C5', dataset, details };
};

// Every numbered row belongs to its scene, including the prologue and powers.
export const C5_WORD_LEVELS = wordsByLevel.split(/^LEVEL /m).slice(1).map(section => {
  const [header, ...lines] = section.split(/\r?\n/);
  const [number, scene] = header.trim().split(/\s+\/\s+|\s{2,}/);
  const level = Number(number);
  const entries = lines.filter(line => /^\d+\s/.test(line)).map(line => {
    const [, kana, kanaReading, romaji, ...english] = line.trim().split(/\s+/);
    return { kana, kanaReading, readings: [romaji], meanings: [english.join(' ')] };
  });
  return buildConcept(`custom_c5_l${level}`, `C5-L${level} ${scene}`, entries);
});

export const CUSTOM_C5_SHAPES_MODE = 'custom_c5_1_shapes';
export const CUSTOM_C5_SMALLTALK_MODE = 'custom_c5_2_smalltalk';
export const CUSTOM_C5_TEMPORAL_MODE = 'custom_c5_3_temporal';
export const CUSTOM_C5_TIME_MODE = 'custom_c5_4_time';
export const CUSTOM_C5_MODIFIERS_MODE = 'custom_c5_5_modifiers';
export const CUSTOM_CONCEPTS = [
  buildConcept(CUSTOM_C5_SHAPES_MODE, 'C5-1 Shapes', SHAPES_KANJI),
  buildConcept(CUSTOM_C5_SMALLTALK_MODE, 'C5-2 Smalltalk', SMALLTALK_KANJI),
  buildConcept(CUSTOM_C5_TEMPORAL_MODE, 'C5-3 Temporal', TEMPORAL_VOCABULARY),
  buildConcept(CUSTOM_C5_TIME_MODE, 'C5-4 Time', TIME_VOCABULARY),
  buildConcept(CUSTOM_C5_MODIFIERS_MODE, 'C5-5 Modifiers', MODIFIERS_VOCABULARY),
  ...C5_WORD_LEVELS,
];

export const getCustomDetailsForMode = (mode: string) =>
  CUSTOM_CONCEPTS.find(concept => concept.value === mode)?.details;

export const getCustomItemDetails = (item: { kana: string; id?: string; __focusOriginalId?: string; __focusSourceMode?: string }) => {
  const mode = item.__focusSourceMode || getCustomSourceModeFromItemId(item.__focusOriginalId || item.id || '');
  return mode ? getCustomDetailsForMode(mode)?.[item.kana] : undefined;
};

export const [CUSTOM_C5_SHAPES_QUIZ, CUSTOM_C5_SMALLTALK_QUIZ, CUSTOM_C5_TEMPORAL_QUIZ, CUSTOM_C5_TIME_QUIZ, CUSTOM_C5_MODIFIERS_QUIZ] =
  CUSTOM_CONCEPTS.map(concept => concept.dataset);

export const CUSTOM_LEVELS = ['C5', 'C4', 'C3', 'C2', 'C1'].map(label => ({
  label,
  concepts: CUSTOM_CONCEPTS.filter(concept => concept.level === label),
}));

export const isCustomQuizMode = (mode: string) => mode.startsWith('custom_');

export const getCustomSourceModeFromItemId = (id: string) =>
  CUSTOM_CONCEPTS.find(concept => id.startsWith(`${concept.value}_`))?.value;
