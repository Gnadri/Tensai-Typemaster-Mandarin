import { CUSTOM_CONCEPTS, CUSTOM_C5_TEMPORAL_QUIZ, CUSTOM_KANJI_DETAILS } from '../mobile/src/data/custom_kanji';
import { getCustomHiraganaMeanings, getCustomReadingModeAvailability } from '../mobile/src/utils/customReadingModes';

test.each(CUSTOM_CONCEPTS)('$tabLabel supports default readings, English Translate, and Japanese Input for every entry', concept => {
  const availability = getCustomReadingModeAvailability(concept.dataset);
  for (const mode of ['on_kun', 'en_on_kun', 'jp_on_kun_kanji']) {
    expect(availability[mode]).toEqual({ supported: true, reason: '' });
  }
  for (const item of concept.dataset) {
    expect(CUSTOM_KANJI_DETAILS[item.kana].meanings.every(meaning => meaning.trim().length > 0)).toBe(true);
  }
});

test.each(CUSTOM_CONCEPTS.slice(2))('$tabLabel disables kanji-only reading modes rather than substituting unrelated phrase answers', concept => {
  const availability = getCustomReadingModeAvailability(concept.dataset);
  for (const mode of ['joyo_full', 'onyomi_only', 'kunyomi_only']) {
    expect(availability[mode].supported).toBe(false);
    expect(availability[mode].reason.length).toBeGreaterThan(0);
  }
});

test.each(CUSTOM_CONCEPTS.slice(0, 2))('$tabLabel supports Joyo/onyomi and disables kunyomi when some entries have none', concept => {
  const availability = getCustomReadingModeAvailability(concept.dataset);
  expect(availability.joyo_full.supported).toBe(true);
  expect(availability.onyomi_only.supported).toBe(true);
  expect(availability.kunyomi_only.supported).toBe(false);
});

test('untranslated or unknown entries do not claim English/Joyo support', () => {
  const availability = getCustomReadingModeAvailability([{ kana: '未登録', answers: ['mitouroku'] }]);
  expect(availability.en_on_kun.supported).toBe(false);
  expect(availability.joyo_full.supported).toBe(false);
  expect(availability.jp_on_kun_kanji.supported).toBe(true);
});

test('an empty set has no enabled reading modes', () => {
  expect(Object.values(getCustomReadingModeAvailability([])).every(mode => !mode.supported)).toBe(true);
});

test.each(CUSTOM_CONCEPTS.flatMap(concept => concept.dataset).filter(item => /^[\u3041-\u3096]+$/u.test(item.kana)))('$kana requires English meanings in every non-Japanese input mode', item => {
  for (const mode of ['on_kun', 'joyo_full', 'onyomi_only', 'kunyomi_only', 'en_on_kun']) {
    const meanings = getCustomHiraganaMeanings(item, mode);
    expect(meanings).toEqual(CUSTOM_KANJI_DETAILS[item.kana].meanings);
    expect(meanings?.some(meaning => item.answers.includes(meaning))).toBe(false);
  }
  expect(getCustomHiraganaMeanings(item, 'jp_on_kun_kanji')).toBeNull();
});

test('kanji and mixed phrases retain their existing reading rules', () => {
  for (const kana of ['左', 'この辺', '近い', '遠い', '向こう']) {
    const item = CUSTOM_C5_TEMPORAL_QUIZ.find(item => item.kana === kana)!;
    expect(getCustomHiraganaMeanings(item, 'on_kun')).toBeNull();
  }
});

test('the hiragana rule follows Custom entries into Focus and does not affect Kana or JLPT lessons', () => {
  const item = CUSTOM_C5_TEMPORAL_QUIZ.find(item => item.kana === 'そこ')!;
  const focused = { ...item, id: `focus:${item.id}`, __focusOriginalId: item.id };
  expect(getCustomHiraganaMeanings(focused, 'on_kun')).toEqual(['there', 'that place near you']);
  expect(getCustomHiraganaMeanings({ kana: 'そこ' }, 'on_kun', 'hiragana')).toBeNull();
  expect(getCustomHiraganaMeanings({ kana: 'そこ' }, 'on_kun', 'jlpt_n5')).toBeNull();
  expect(getCustomHiraganaMeanings({ kana: 'ソコ' }, 'on_kun', 'custom_c5_3_temporal')).toBeNull();
});
