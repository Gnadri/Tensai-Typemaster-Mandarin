import wordList from './hsk.txt';

export type Card = {
  id: string;
  prompt: string;
  answers: string[];
  meanings?: string[];
  alternateSenses?: { readings: string[]; translations: string[] };
};

export const vocabularyCard = (id: string, prompt: string, pinyin: string, english: string): Card => ({
  id, prompt, answers: pinyin.split('/').map(s => s.trim()), meanings: english.split(';').map(s => s.trim()),
});

// Keep ü distinct from u. On a standard keyboard, v and u: both represent ü.
export const normalizeAnswer = (text: string) => text.trim().toLowerCase()
  .normalize('NFD').replace(/u[\u0308:]/g, 'v').replace(/[^a-z0-9]/g, '');

export function englishAnswers(meanings: string[]) {
  return [...new Set(meanings.flatMap(meaning => {
    const short = meaning.replace(/\([^()]*\)/g, '').trim();
    return [meaning, short, short.replace(/^to (?:be )?/i, '')].map(normalizeAnswer);
  }).filter(Boolean))];
}

export function acceptedAnswers(card: Card, english: boolean) {
  const alternatives = card.alternateSenses;
  if (english && card.meanings?.length) return englishAnswers(alternatives?.translations || card.meanings);
  return (alternatives?.readings || card.answers).map(normalizeAnswer).filter(Boolean);
}

export const displayAnswers = (card: Card, english: boolean) =>
  english && card.meanings?.length ? card.meanings : card.answers;

const lesson = (value: string, tabLabel: string, entries: string[]) => ({
  value, tabLabel, label: 'Pinyin · ' + tabLabel, family: 'pinyin',
  dataset: entries.map((entry, i) => {
    const [prompt, answer = prompt] = entry.split('=');
    return { id: value + '_' + (i + 1), prompt, answers: [answer] };
  }),
});

export const PINYIN_MODES = [
  lesson('pinyin_initials', 'Initials', 'b p m f d t n l g k h j q x zh ch sh r z c s'.split(' ')),
  lesson('pinyin_finals', 'Finals', 'a o e i u ü ai ei ao ou an en ang eng ong er ia ie iao iu ian in iang ing iong ua uo uai ui uan un uang ueng üe üan ün'.split(' ')),
  lesson('pinyin_tones', 'Tones', [
    'ma mā má mǎ mà', 'ba bā bá bǎ bà', 'shi shī shí shǐ shì', 'yi yī yí yǐ yì',
    'wu wū wú wǔ wù', 'guo guō guó guǒ guò', 'tian tiān tián tiǎn tiàn',
    'fei fēi féi fěi fèi', 'wen wēn wén wěn wèn', 'yao yāo yáo yǎo yào',
  ].flatMap(line => {
    const [base, ...tones] = line.split(' ');
    return [...tones, base].map((syllable, i) => syllable + '=' + base + (i + 1));
  })),
];

export const HSK_SET_SIZE = 100;
const byLevel = new Map<string, Card[]>();
wordList.trim().split(/\r?\n/).forEach((line, index) => {
  const [level, hanzi, pinyin, english] = line.split('\t');
  if (!byLevel.has(level)) byLevel.set(level, []);
  byLevel.get(level)!.push(vocabularyCard('hsk_' + (index + 1), hanzi, pinyin, english));
});

// A bare hanzi prompt cannot distinguish senses such as 花 (flower / spend).
// Keep the individual entries for the syllabus and glossary, accepting either answer.
const senses = new Map<string, Card[]>();
for (const cards of byLevel.values()) {
  for (const card of cards) {
    const group = senses.get(card.prompt) || [];
    group.push(card);
    senses.set(card.prompt, group);
  }
}
for (const group of senses.values()) {
  if (group.length < 2) continue;
  const readings = [...new Set(group.flatMap(c => c.answers))];
  const translations = [...new Set(group.flatMap(c => c.meanings || []))];
  for (const card of group) card.alternateSenses = { readings, translations };
}

// One shared syllabus covers the advanced examination, HSK 7–9.
export const HSK_LEVELS = Array.from(byLevel, ([band, words]) => {
  const label = 'HSK ' + band.replace('-', '–');
  const concepts = Array.from({ length: Math.ceil(words.length / HSK_SET_SIZE) }, (_, index) => {
    const start = index * HSK_SET_SIZE;
    const dataset = words.slice(start, start + HSK_SET_SIZE);
    const tabLabel = label + ' · ' + (start + 1) + '–' + (start + dataset.length);
    return { value: 'hsk_' + band + (index ? '_' + (index + 1) : ''), label: tabLabel, tabLabel, family: 'hsk', dataset };
  });
  return { label, concepts };
});
export const HSK_MODES = HSK_LEVELS.flatMap(level => level.concepts);

export function glossaryEntry(item: Card, sourceMode: string) {
  const terms = [item.prompt, ...item.answers, ...(item.meanings || [])].map(s => s.toLowerCase());
  const readings = item.answers.map(normalizeAnswer);
  return { id: item.id, item, sourceMode, hanzi: item.prompt, terms, readings };
}

export function searchGlossary(entries: ReturnType<typeof glossaryEntry>[], query: string) {
  const term = query.trim().toLowerCase();
  const pinyin = normalizeAnswer(term).replace(/[0-5]/g, '');
  const exact = [], partial = [];
  for (const entry of entries) {
    if (entry.terms.includes(term) || (pinyin && entry.readings.includes(pinyin))) exact.push(entry);
    else if (entry.terms.some(s => s.includes(term)) || (pinyin && entry.readings.some(a => a.includes(pinyin)))) partial.push(entry);
  }
  return exact.concat(partial);
}
