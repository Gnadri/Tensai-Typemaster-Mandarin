import { buildTenseDataset, conjugateVerb, DEFAULT_TENSE_SETTINGS, getTenseAnswers, getTenseModeKey, getTenseModeLabel, isTenseAnswerCorrect, N5_TENSE_VERBS, TENSE_FORMS } from '../mobile/src/data/tense_verbs';

test.each([
  ['taberu', 'nonpast', 'plain', '食べる', 'たべる', 'taberu'],
  ['taberu', 'past', 'plain', '食べた', 'たべた', 'tabeta'],
  ['taberu', 'negative', 'plain', '食べない', 'たべない', 'tabenai'],
  ['taberu', 'past_negative', 'plain', '食べなかった', 'たべなかった', 'tabenakatta'],
  ['taberu', 'nonpast', 'polite', '食べます', 'たべます', 'tabemasu'],
  ['taberu', 'past', 'polite', '食べました', 'たべました', 'tabemashita'],
  ['taberu', 'negative', 'polite', '食べません', 'たべません', 'tabemasen'],
  ['taberu', 'past_negative', 'polite', '食べませんでした', 'たべませんでした', 'tabemasendeshita'],
  ['iku', 'past', 'plain', '行った', 'いった', 'itta'],
  ['iku', 'te', 'plain', '行って', 'いって', 'itte'],
  ['iku', 'negative', 'plain', '行かない', 'いかない', 'ikanai'],
  ['iku', 'potential_nonpast', 'plain', '行ける', 'いける', 'ikeru'],
  ['iku', 'volitional', 'plain', '行こう', 'いこう', 'ikou'],
  ['kaeru', 'past', 'plain', '帰った', 'かえった', 'kaetta'],
  ['hairu', 'te', 'plain', '入って', 'はいって', 'haitte'],
  ['shiru', 'negative', 'plain', '知らない', 'しらない', 'shiranai'],
  ['kaku', 'past', 'plain', '書いた', 'かいた', 'kaita'],
  ['kaku', 'te', 'plain', '書いて', 'かいて', 'kaite'],
  ['kaku', 'nonpast', 'polite', '書きます', 'かきます', 'kakimasu'],
  ['oyogu', 'past', 'plain', '泳いだ', 'およいだ', 'oyoida'],
  ['oyogu', 'te', 'plain', '泳いで', 'およいで', 'oyoide'],
  ['hanasu', 'past', 'plain', '話した', 'はなした', 'hanashita'],
  ['matsu', 'past', 'plain', '待った', 'まった', 'matta'],
  ['kau', 'negative', 'plain', '買わない', 'かわない', 'kawanai'],
  ['kau', 'past', 'plain', '買った', 'かった', 'katta'],
  ['kau', 'potential_nonpast', 'plain', '買える', 'かえる', 'kaeru'],
  ['asobu', 'past', 'plain', '遊んだ', 'あそんだ', 'asonda'],
  ['nomu', 'te', 'plain', '飲んで', 'のんで', 'nonde'],
  ['nomu', 'past', 'plain', '飲んだ', 'のんだ', 'nonda'],
  ['benkyousuru', 'negative', 'plain', '勉強しない', 'べんきょうしない', 'benkyoushinai'],
  ['benkyousuru', 'te', 'plain', '勉強して', 'べんきょうして', 'benkyoushite'],
  ['benkyousuru', 'past', 'plain', '勉強した', 'べんきょうした', 'benkyoushita'],
  ['benkyousuru', 'potential_nonpast', 'plain', '勉強できる', 'べんきょうできる', 'benkyoudekiru'],
  ['benkyousuru', 'passive_nonpast', 'plain', '勉強される', 'べんきょうされる', 'benkyousareru'],
  ['benkyousuru', 'causative_nonpast', 'plain', '勉強させる', 'べんきょうさせる', 'benkyousaseru'],
  ['benkyousuru', 'volitional', 'plain', '勉強しよう', 'べんきょうしよう', 'benkyoushiyou'],
  ['kuru', 'past', 'plain', '来た', 'きた', 'kita'],
  ['kuru', 'negative', 'plain', '来ない', 'こない', 'konai'],
  ['kuru', 'past_negative', 'plain', '来なかった', 'こなかった', 'konakatta'],
  ['kuru', 'past', 'polite', '来ました', 'きました', 'kimashita'],
  ['kuru', 'potential_nonpast', 'plain', '来られる', 'こられる', 'korareru'],
  ['kuru', 'imperative', 'plain', '来い', 'こい', 'koi'],
  ['kuru', 'volitional', 'plain', '来よう', 'こよう', 'koyou'],
  ['kuru', 'causative_nonpast', 'plain', '来させる', 'こさせる', 'kosaseru'],
  ['aru', 'negative', 'plain', 'ない', 'ない', 'nai'],
  ['aru', 'past_negative', 'plain', 'なかった', 'なかった', 'nakatta'],
  ['aru', 'negative', 'polite', 'ありません', 'ありません', 'arimasen'],
  ['aru', 'te', 'plain', 'あって', 'あって', 'atte'],
  ['taberu', 'progressive_past_negative', 'polite', '食べていませんでした', 'たべていませんでした', 'tabeteimasendeshita'],
  ['taberu', 'desire_past_negative', 'polite', '食べたくなかったです', 'たべたくなかったです', 'tabetakunakattadesu'],
  ['taberu', 'potential_past_negative', 'plain', '食べられなかった', 'たべられなかった', 'taberarenakatta'],
  ['taberu', 'passive_nonpast', 'polite', '食べられます', 'たべられます', 'taberaremasu'],
  ['nomu', 'causative_nonpast', 'plain', '飲ませる', 'のませる', 'nomaseru'],
  ['nomu', 'causative_passive_past', 'plain', '飲ませられた', 'のませられた', 'nomaserareta'],
  ['kaku', 'conditional_ba', 'plain', '書けば', 'かけば', 'kakeba'],
  ['kaku', 'conditional_tara', 'plain', '書いたら', 'かいたら', 'kaitara'],
  ['kaku', 'negative_conditional_ba', 'plain', '書かなければ', 'かかなければ', 'kakanakereba'],
  ['kaku', 'negative_conditional_tara', 'plain', '書かなかったら', 'かかなかったら', 'kakanakattara'],
  ['taberu', 'volitional', 'polite', '食べましょう', 'たべましょう', 'tabemashou'],
  ['taberu', 'request', 'plain', '食べてください', 'たべてください', 'tabetekudasai'],
  ['taberu', 'negative_request', 'plain', '食べないでください', 'たべないでください', 'tabenaidekudasai'],
  ['taberu', 'negative_imperative', 'plain', '食べるな', 'たべるな', 'taberuna'],
])('%s %s (%s) conjugates correctly in kanji, kana and romaji', (id, form, register, japanese, kana, romaji) => {
  expect(conjugateVerb(N5_TENSE_VERBS.find(verb => verb.id === id)!, form, register as 'plain' | 'polite'))
    .toEqual({ japanese, kana, romaji });
});

test('all generated cards are distinct and answerable; each broad conjugation is represented', () => {
  const cards = buildTenseDataset(DEFAULT_TENSE_SETTINGS);
  expect(N5_TENSE_VERBS).toHaveLength(30);
  expect(cards.length).toBeGreaterThan(1000);
  expect(new Set(cards.map(card => card.id)).size).toBe(cards.length);
  expect(new Set(cards.map(card => card.formId))).toEqual(new Set(TENSE_FORMS.map(form => form.value)));
  for (const card of cards) {
    for (const result of card.conjugations) {
      expect(result.japanese).toMatch(/^[\u3040-\u30ff\u4e00-\u9fff]+$/u);
      expect(result.kana).toMatch(/^[\u3040-\u309f]+$/u);
      expect(result.romaji).toMatch(/^[a-z]+$/);
      expect(isTenseAnswerCorrect(card, result.japanese, 'japanese')).toBe(true);
      expect(isTenseAnswerCorrect(card, result.kana, 'japanese')).toBe(true);
      expect(isTenseAnswerCorrect(card, result.romaji, 'romaji')).toBe(true);
    }
  }
});

test('filters isolate the selected verb, form and register; fixed forms are not duplicated', () => {
  const settings = { ...DEFAULT_TENSE_SETTINGS, verb: 'taberu', form: 'past_negative', register: 'polite' as const };
  const cards = buildTenseDataset(settings);
  expect(cards).toHaveLength(1);
  expect(getTenseAnswers(cards[0], 'romaji')).toEqual(['tabemasendeshita']);
  expect(buildTenseDataset({ ...settings, form: 'te', register: 'both' })).toHaveLength(1);
  expect(buildTenseDataset({ ...DEFAULT_TENSE_SETTINGS, group: 'core' }).every(card => ['nonpast', 'past', 'negative', 'past_negative'].includes(card.formId))).toBe(true);
});

test('answer matching rejects the wrong tense and accepts standard Japanese scripts and macrons', () => {
  const past = buildTenseDataset({ ...DEFAULT_TENSE_SETTINGS, verb: 'taberu', form: 'past', register: 'plain' })[0];
  expect(isTenseAnswerCorrect(past, 'taberu', 'romaji')).toBe(false);
  expect(isTenseAnswerCorrect(past, 'eat', 'romaji')).toBe(false);
  expect(isTenseAnswerCorrect(past, '食べた', 'romaji')).toBe(false);
  expect(isTenseAnswerCorrect(past, 'tabeta', 'japanese')).toBe(false);
  expect(isTenseAnswerCorrect(past, ' 食べた ', 'japanese')).toBe(true);
  expect(isTenseAnswerCorrect(past, 'たべた', 'japanese')).toBe(true);
  const volitional = buildTenseDataset({ ...DEFAULT_TENSE_SETTINGS, verb: 'iku', form: 'volitional', register: 'plain' })[0];
  expect(isTenseAnswerCorrect(volitional, 'ikō', 'romaji')).toBe(true);
});

test('both standard and shortened godan causative-passives are accepted', () => {
  const card = buildTenseDataset({ ...DEFAULT_TENSE_SETTINGS, verb: 'nomu', form: 'causative_passive_nonpast', register: 'plain' })[0];
  expect(getTenseAnswers(card, 'romaji')).toEqual(['nomaserareru', 'nomasareru']);
  expect(isTenseAnswerCorrect(card, '飲まされる', 'japanese')).toBe(true);
});

test('existential aru does not generate unnatural ability, desire, progressive or voice drills', () => {
  const cards = buildTenseDataset({ ...DEFAULT_TENSE_SETTINGS, verb: 'aru' });
  expect(cards.some(card => card.formId === 'negative')).toBe(true);
  expect(cards.some(card => /potential|desire|progressive|passive|causative|request|imperative/.test(card.formId))).toBe(false);
});

test('saved mode keys distinguish every practice setting and produce readable labels', () => {
  const settings = DEFAULT_TENSE_SETTINGS;
  const keys = [settings, { ...settings, group: 'core' }, { ...settings, form: 'past' }, { ...settings, register: 'plain' as const }, { ...settings, answerMode: 'japanese' as const }, { ...settings, verb: 'taberu' }].map(value => getTenseModeKey(value));
  expect(new Set(keys).size).toBe(keys.length);
  expect(getTenseModeKey(settings, 'burst')).not.toBe(getTenseModeKey(settings, 'rapidfire'));
  expect(getTenseModeLabel(keys[0])).toContain('N5 verbs');
  expect(getTenseModeLabel(keys[5])).toContain('食べる');
  expect(getTenseModeLabel('hiragana')).toBeNull();
});
