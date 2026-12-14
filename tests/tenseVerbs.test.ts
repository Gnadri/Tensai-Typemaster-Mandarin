import { DEFAULT_TENSE_SETTINGS, VERBS, buildTenseDataset, getTenseModeKey, getTenseModeLabel, isTenseAnswerCorrect } from '../mobile/src/data/tense_verbs';

test('all Mandarin forms generate distinct cards with pinyin and English answers', () => {
  const cards = buildTenseDataset({ ...DEFAULT_TENSE_SETTINGS, group: 'all' });
  expect(VERBS).toHaveLength(30);
  expect(cards).toHaveLength(360);
  expect(new Set(cards.map(card => card.id)).size).toBe(360);
  expect(cards.every(card => card.hanzi && card.english && card.pinyin)).toBe(true);
});

test('completed and negative forms use different particles', () => {
  const settings = { ...DEFAULT_TENSE_SETTINGS, verb: '吃', form: 'completed' };
  const [positive, negative] = buildTenseDataset(settings);
  expect(positive.hanzi).toBe('吃了');
  expect(negative.hanzi).toBe('没吃');
  expect(isTenseAnswerCorrect(positive, 'chi le', 'pinyin')).toBe(true);
  expect(isTenseAnswerCorrect(positive, 'ate', 'english')).toBe(true);
  expect(isTenseAnswerCorrect(negative, 'meichile', 'pinyin')).toBe(false);
  expect(isTenseAnswerCorrect(negative, 'did not eat', 'english')).toBe(true);
  expect(getTenseModeLabel(getTenseModeKey(settings))).toContain('吃 · Completed');
  expect(getTenseModeKey(settings, 'burst')).not.toBe(getTenseModeKey(settings));
});
