import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { CustomLevelTabs } from '../mobile/src/components/CustomLevelTabs';
import { C5_WORD_LEVELS, CUSTOM_CONCEPTS, CUSTOM_C5_SHAPES_MODE, CUSTOM_C5_SMALLTALK_MODE, CUSTOM_C5_TEMPORAL_MODE, CUSTOM_C5_TEMPORAL_QUIZ, CUSTOM_C5_TIME_MODE, CUSTOM_C5_TIME_QUIZ, CUSTOM_C5_MODIFIERS_MODE, CUSTOM_C5_MODIFIERS_QUIZ, CUSTOM_LEVELS, getCustomDetailsForMode, getCustomItemDetails, getCustomSourceModeFromItemId } from '../mobile/src/data/custom_kanji';
import { formatFocusClipboard, parseFocusClipboard } from '../mobile/src/utils/focusClipboard';
import { JOYO_KANJI_READING_LOOKUP } from '../mobile/src/data/joyo_kanji_readings';

jest.mock('react-native', () => ({
  Pressable: 'Pressable', Text: 'Text', View: 'View',
  Platform: { OS: 'web', select: (options: any) => options.web ?? options.default },
  StyleSheet: { create: (styles: any) => styles },
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let tree: renderer.ReactTestRenderer;
const button = (label: string) => tree.root.findAllByType('Pressable' as any)
  .find(node => node.props.accessibilityLabel === label)!;
const mount = async (openLevel: string | null = 'C5', disabled = false, quizMode = CUSTOM_C5_SHAPES_MODE) => {
  const onSelect = jest.fn();
  const onToggle = jest.fn();
  await act(async () => {
    tree = renderer.create(<CustomLevelTabs quizMode={quizMode} openLevel={openLevel}
      disabled={disabled} onSelect={onSelect} onToggle={onToggle} />);
  });
  return { onSelect, onToggle };
};

afterEach(async () => { if (tree) await act(async () => tree.unmount()); });

test('C5 offers the original concepts followed by the four scenes in document order', () => {
  expect(CUSTOM_LEVELS.map(level => level.label)).toEqual(['C5', 'C4', 'C3', 'C2', 'C1']);
  expect(CUSTOM_LEVELS[0].concepts.map(concept => concept.tabLabel)).toEqual([
    'C5-1 Shapes', 'C5-2 Smalltalk', 'C5-3 Temporal', 'C5-4 Time', 'C5-5 Modifiers',
    'C5-L1 Bedroom', 'C5-L2 Kitchen', 'C5-L3 Living Room', 'C5-L4 Tree',
  ]);
  expect(CUSTOM_CONCEPTS.map(concept => concept.dataset.length)).toEqual([30, 30, 30, 30, 30, 36, 25, 25, 29]);
});

test('C5 word levels include all actions, kana readings and multi-word translations', () => {
  const [bedroom, kitchen, livingRoom, tree] = C5_WORD_LEVELS;
  expect(bedroom.dataset.slice(0, 3).map(item => item.kana)).toEqual(['起きる', '見る', '動く']);
  expect(bedroom.dataset.slice(-2).map(item => item.kana)).toEqual(['跳ぶ', '走る']);
  expect(kitchen.details['食卓']).toMatchObject({ kanaReading: 'しょくたく', readings: ['shokutaku'], meanings: ['dining table'] });
  expect(livingRoom.details['フロアランプ'].meanings).toEqual(['floor lamp']);
  expect(tree.dataset[28]).toMatchObject({ kana: '飛ぶ', answers: ['tobu'] });
  for (const concept of C5_WORD_LEVELS) {
    for (const item of concept.dataset) {
      expect(concept.details[item.kana].kanaReading).toMatch(/^[ぁ-んァ-ヶー]+$/u);
      expect(item.answers[0]).toMatch(/^[a-z]+$/);
    }
  }
});

test('玉 keeps separate readings and meanings in Shapes and Bedroom, including in Focus', () => {
  expect(getCustomDetailsForMode(CUSTOM_C5_SHAPES_MODE)['玉']).toMatchObject({
    readings: ['gyoku', 'tama'], meanings: ['ball', 'jewel'], phraseReadings: undefined,
  });
  const ball = C5_WORD_LEVELS[0].dataset.find(item => item.kana === '玉')!;
  expect(getCustomItemDetails({ kana: '玉', __focusOriginalId: ball.id })).toMatchObject({
    phraseReadings: ['tama'], meanings: ['ball'],
  });
});

test.each(CUSTOM_CONCEPTS)('$tabLabel contains distinct, answerable entries', concept => {
  const items = concept.dataset;
  expect(new Set(items.map(item => item.kana)).size).toBe(items.length);
  expect(new Set(items.map(item => item.id)).size).toBe(items.length);
  for (const item of items) {
    expect(item.answers.length).toBeGreaterThan(0);
    expect(concept.details[item.kana].meanings.length).toBeGreaterThan(0);
    const phraseReadings = concept.details[item.kana].phraseReadings;
    if (phraseReadings) {
      expect(item.answers).toEqual(phraseReadings);
      expect(item.onyomi).toEqual([]);
      expect(item.kunyomi).toEqual([]);
      continue;
    }
    expect(item.kana).toMatch(/^[\u4e00-\u9fff]$/);
    const official = JOYO_KANJI_READING_LOOKUP[item.kana];
    expect(official).toBeDefined();
    expect(item.onyomi.every(reading => official.onyomiRomaji.includes(reading))).toBe(true);
    expect(item.kunyomi.every(reading => official.kunyomiRomaji.includes(reading))).toBe(true);
  }
});

test('Temporal includes location phrases, distance, directions, and spatial relationships', () => {
  const prompts = CUSTOM_C5_TEMPORAL_QUIZ.map(item => item.kana);
  expect(prompts).toEqual(expect.arrayContaining(['ここ', 'そこ', 'あそこ', 'どこ', 'この辺', '近い', '遠い', '向こう', '上', '下', '左', '右', '中', '外', '間']));
  expect(CUSTOM_C5_TEMPORAL_QUIZ.find(item => item.kana === 'そこ')?.answers).toEqual(['soko']);
  expect(CUSTOM_C5_TEMPORAL_QUIZ.find(item => item.kana === 'どこ')?.answers).toEqual(['doko']);
});

test.each([
  { label: 'C5-3 Temporal', mode: CUSTOM_C5_TEMPORAL_MODE },
  { label: 'C5-4 Time', mode: CUSTOM_C5_TIME_MODE },
  { label: 'C5-5 Modifiers', mode: CUSTOM_C5_MODIFIERS_MODE },
  ...C5_WORD_LEVELS.map(concept => ({ label: concept.tabLabel, mode: concept.value })),
])('selects $label and preserves the concept when pressing C5', async ({ label, mode }) => {
  const initial = await mount();
  await act(async () => button(label).props.onPress());
  expect(initial.onSelect).toHaveBeenCalledWith(mode);
  await act(async () => tree.unmount());
  const selected = await mount('C5', false, mode);
  expect(button('C5').props.accessibilityHint).toBe(label);
  await act(async () => button('C5').props.onPress());
  expect(selected.onSelect).toHaveBeenCalledWith(mode);
});

test.each(CUSTOM_CONCEPTS.slice(2))('$tabLabel phrases round-trip through the full Focus catalog without splitting into kana', concept => {
  // Pasting an ambiguous character such as 玉 resolves to the first matching concept.
  const phrases = concept.dataset.filter(item => concept.details[item.kana].phraseReadings &&
    CUSTOM_CONCEPTS.find(source => source.details[item.kana]) === concept);
  const result = parseFocusClipboard(formatFocusClipboard(phrases), CUSTOM_CONCEPTS);
  expect(result.entries.map(entry => entry.item)).toEqual(phrases);
  expect(result.entries.every(entry => entry.sourceMode === concept.value)).toBe(true);
});

test('Time covers parts of the day, relative dates, calendar periods, and hiragana timing words', () => {
  expect(CUSTOM_C5_TIME_QUIZ.map(item => item.kana)).toEqual(expect.arrayContaining([
    '今', '時', '朝', '昼', '夜', '今日', '昨日', '明日', '一昨日', '明後日',
    '今朝', '毎日', '今週', '先週', '来週', '今月', '先月', '来月', '今年', '去年', '来年',
    'いつ', 'もう', 'まだ', 'すぐ',
  ]));
  const time = getCustomDetailsForMode(CUSTOM_C5_TIME_MODE);
  expect(time['今日'].phraseReadings).toEqual(['kyou']);
  expect(time['今朝'].phraseReadings).toEqual(['kesa']);
  expect(time['明後日'].phraseReadings).toEqual(['asatte']);
});

test('Modifiers includes the requested hiragana clause forms and contextual grammar notes', () => {
  expect(CUSTOM_C5_MODIFIERS_QUIZ.map(item => item.kana)).toEqual(expect.arrayContaining([
    'なら', 'から', 'だから', 'ので', 'でも', 'けど', 'のに', 'そして', 'それから',
    'もし', 'たら', 'ても', 'ながら', 'だけ', 'しか', 'たとえば',
  ]));
  expect(CUSTOM_C5_MODIFIERS_QUIZ.filter(item => /^[\u3041-\u3096]+$/u.test(item.kana)).length).toBeGreaterThanOrEqual(24);
  const modifiers = getCustomDetailsForMode(CUSTOM_C5_MODIFIERS_MODE);
  expect(modifiers['なら'].phraseReadings).toEqual(['nara']);
  expect(modifiers['から'].phraseReadings).toEqual(['kara']);
  expect(modifiers['だから'].phraseReadings).toEqual(['dakara']);
  expect(modifiers['しか'].note).toMatch(/negative predicate/);
  expect(modifiers['ながら'].note).toMatch(/simultaneous/);
});

test('shows C5–C1 and selects the named Shapes concept', async () => {
  const { onSelect, onToggle } = await mount();
  for (const level of CUSTOM_LEVELS) expect(button(level.label)).toBeDefined();
  expect(button('C5').props.accessibilityState.selected).toBe(true);
  await act(async () => button('C5-1 Shapes').props.onPress());
  expect(onSelect).toHaveBeenCalledWith(CUSTOM_C5_SHAPES_MODE);
  await act(async () => button('C5 concepts').props.onPress());
  expect(onToggle).toHaveBeenCalledWith('C5');
});

test('selects Smalltalk from the concept menu and keeps it selected on the C5 tab', async () => {
  const initial = await mount();
  await act(async () => button('C5-2 Smalltalk').props.onPress());
  expect(initial.onSelect).toHaveBeenCalledWith(CUSTOM_C5_SMALLTALK_MODE);
  await act(async () => tree.unmount());
  const selected = await mount('C5', false, CUSTOM_C5_SMALLTALK_MODE);
  expect(button('C5').props.accessibilityState.selected).toBe(true);
  expect(button('C5').props.accessibilityHint).toBe('C5-2 Smalltalk');
  await act(async () => button('C5').props.onPress());
  expect(selected.onSelect).toHaveBeenCalledWith(CUSTOM_C5_SMALLTALK_MODE);
});

test('empty levels explain that no concepts are available and cannot start a quiz', async () => {
  const { onSelect } = await mount('C4');
  for (const label of ['C4', 'C3', 'C2', 'C1']) expect(button(label).props.disabled).toBe(true);
  expect(JSON.stringify(tree.toJSON())).toContain('No concepts yet');
  expect(button('C5-1 Shapes')).toBeUndefined();
  expect(onSelect).not.toHaveBeenCalled();
});

test('locks level and concept controls during an active round', async () => {
  await mount('C5', true);
  for (const node of tree.root.findAllByType('Pressable' as any)) expect(node.props.disabled).toBe(true);
});

test.each(CUSTOM_CONCEPTS)('$tabLabel round-trips through Focus with its concept and readings intact', concept => {
  const items = concept.dataset;
  // Shared prompts are resolved to the first matching concept by the importer.
  const result = parseFocusClipboard(formatFocusClipboard(items), [concept]);
  expect(result.entries).toHaveLength(items.length);
  expect(result.entries.every(entry => entry.sourceMode === concept.value)).toBe(true);
  expect(result.entries.map(entry => entry.item)).toEqual(items);
  expect(result.entries.every(entry => getCustomSourceModeFromItemId(entry.item.id) === concept.value)).toBe(true);
});
