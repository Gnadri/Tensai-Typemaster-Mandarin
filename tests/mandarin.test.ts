import { HSK_LEVELS, HSK_MODES, PINYIN_MODES, acceptedAnswers, glossaryEntry, normalizeAnswer, searchGlossary } from '../mobile/src/data/mandarin';
import { CUSTOM_CONCEPTS } from '../mobile/src/data/custom';

const hsk = HSK_MODES.flatMap(mode => mode.dataset);

test('all 11,000 entries stay in syllabus order across 110 selectable sets', () => {
  expect(HSK_LEVELS.map(level => level.label)).toEqual(['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9']);
  expect(HSK_LEVELS.map(level => level.concepts.length)).toEqual([3, 2, 5, 10, 16, 18, 56]);
  expect(HSK_MODES.every(mode => mode.dataset.length === 100)).toBe(true);
  expect(hsk).toHaveLength(11000);
  expect(hsk.every((item, n) => item.id === 'hsk_' + (n + 1))).toBe(true);
  expect(hsk[0].prompt).toBe('爱');
  expect(hsk[10999].prompt).toBe('做主');
});

test('all HSK and custom cards have a playable answer in both modes', () => {
  const words = [...hsk, ...CUSTOM_CONCEPTS.flatMap(mode => mode.dataset)];
  expect(new Set(words.map(word => word.id)).size).toBe(words.length);
  expect(words.filter(word => !word.meanings?.length || !word.answers.length ||
    !word.answers.every(a => a && acceptedAnswers(word, false).includes(normalizeAnswer(a))) ||
    !word.meanings.every(m => m && acceptedAnswers(word, true).includes(normalizeAnswer(m))))).toEqual([]);
});

test('pinyin spelling, translation aliases, and ambiguous prompts', () => {
  expect(normalizeAnswer('Nǚ’ér')).toBe('nver');
  expect(normalizeAnswer('nu: er')).toBe('nver');
  expect(normalizeAnswer('lù')).not.toBe(normalizeAnswer('lǜ'));
  expect(acceptedAnswers(hsk[0], false)).toEqual(['ai']);
  expect(acceptedAnswers(hsk[0], true)).toEqual(expect.arrayContaining(['love', 'tolove']));
  expect(acceptedAnswers(hsk.find(word => word.prompt === '谁')!, false)).toEqual(['shei', 'shui']);
  for (const flower of hsk.filter(word => word.prompt === '花')) {
    expect(acceptedAnswers(flower, true)).toEqual(expect.arrayContaining(['flower', 'spend']));
  }
});

test('the glossary prioritizes exact words, pinyin and English across all sets', () => {
  const entries = HSK_MODES.flatMap(set => set.dataset.map(card => glossaryEntry(card, set.value)));
  for (const query of ['女儿', 'nver', 'nǚ’ér', 'nv3 er2']) {
    expect(searchGlossary(entries, query)[0].hanzi).toBe('女儿');
  }
  expect(searchGlossary(entries, 'eight')[0].hanzi).toBe('八');
  expect(searchGlossary(entries, '做主')[0].sourceMode).toBe('hsk_7-9_56');
});

test('pinyin drills cover initials, finals and all five tone numbers', () => {
  expect(PINYIN_MODES.map(mode => mode.dataset.length)).toEqual([21, 36, 50]);
  expect(PINYIN_MODES[2].dataset.slice(0, 5).map(card => card.answers[0])).toEqual(['ma1', 'ma2', 'ma3', 'ma4', 'ma5']);
});
