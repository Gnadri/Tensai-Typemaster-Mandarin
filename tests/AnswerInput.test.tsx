import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { AnswerInput } from '../mobile/src/web/AnswerInput';

jest.mock('react-native', () => ({ TextInput: 'TextInput' }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let tree: renderer.ReactTestRenderer;
let frame: FrameRequestCallback;
const originalRequest = globalThis.requestAnimationFrame;
const originalCancel = globalThis.cancelAnimationFrame;

beforeEach(() => {
  globalThis.requestAnimationFrame = jest.fn(callback => { frame = callback; return 1; });
  globalThis.cancelAnimationFrame = jest.fn();
});
afterEach(async () => {
  if (tree) await act(async () => tree.unmount());
  globalThis.requestAnimationFrame = originalRequest;
  globalThis.cancelAnimationFrame = originalCancel;
});
const input = () => tree.root.findByType('TextInput' as any);
const wrapper = () => tree.root.findByType('div');

test('Japanese composition preserves draft text and delivers one committed answer after the final input event', async () => {
  const onChangeText = jest.fn();
  await act(async () => { tree = renderer.create(<AnswerInput value="" onChangeText={onChangeText} />); });
  await act(async () => wrapper().props.onCompositionStart());
  await act(async () => input().props.onChangeText('asoko'));
  expect(input().props.value).toBe('asoko');
  expect(onChangeText).not.toHaveBeenCalled();
  await act(async () => input().props.onChangeText('あそこ'));
  await act(async () => wrapper().props.onCompositionEnd({ target: { value: 'あそこ' } }));
  await act(async () => input().props.onChangeText('あそこ'));
  expect(onChangeText).not.toHaveBeenCalled();
  await act(async () => frame(0));
  expect(onChangeText).toHaveBeenCalledTimes(1);
  expect(onChangeText).toHaveBeenCalledWith('あそこ');
});

test('ordinary typing and repeated answers after clearing are delivered immediately', async () => {
  const onChangeText = jest.fn();
  await act(async () => { tree = renderer.create(<AnswerInput value="" onChangeText={onChangeText} />); });
  await act(async () => input().props.onChangeText('soko'));
  await act(async () => input().props.onChangeText(''));
  await act(async () => input().props.onChangeText('soko'));
  expect(onChangeText.mock.calls).toEqual([['soko'], [''], ['soko']]);
});

test('unmounting cancels a pending Japanese answer', async () => {
  await act(async () => { tree = renderer.create(<AnswerInput value="" onChangeText={jest.fn()} />); });
  await act(async () => wrapper().props.onCompositionEnd({ target: { value: '円' } }));
  await act(async () => tree.unmount());
  expect(globalThis.cancelAnimationFrame).toHaveBeenCalledWith(1);
});
