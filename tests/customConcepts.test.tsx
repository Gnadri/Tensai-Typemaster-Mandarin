import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { LevelTabs } from '../mobile/src/components/LevelTabs';
import { CUSTOM_CONCEPTS, CUSTOM_C5_SHAPES_MODE, CUSTOM_LEVELS } from '../mobile/src/data/custom';
import { formatFocusClipboard, parseFocusClipboard } from '../mobile/src/utils/focusClipboard';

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
    tree = renderer.create(<LevelTabs levels={CUSTOM_LEVELS} quizMode={quizMode} openLevel={openLevel}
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
  expect(initial.onSelect).toHaveBeenCalledWith(CUSTOM_CONCEPTS[1].value);
  await act(async () => tree.unmount());
  const selected = await mount('C5', false, CUSTOM_CONCEPTS[1].value);
  expect(button('C5').props.accessibilityState.selected).toBe(true);
  expect(button('C5').props.accessibilityHint).toBe('C5-2 Smalltalk');
  await act(async () => button('C5').props.onPress());
  expect(selected.onSelect).toHaveBeenCalledWith(CUSTOM_CONCEPTS[1].value);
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
  expect(result.entries.every(entry => entry.item.id.startsWith(concept.value))).toBe(true);
});
