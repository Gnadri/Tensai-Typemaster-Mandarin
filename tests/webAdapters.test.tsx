import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Svg, { Circle, Line, Path, Polyline, Text } from '../mobile/src/web/svg';
import storage from '../mobile/src/web/storage';

test('browser SVG preserves chart coordinates, labels and icon strokes', () => {
  const html = renderToStaticMarkup(<Svg width="100%" height={220} viewBox="0 0 800 220">
    <Line x1={10} y1={20} x2={30} y2={40} stroke="#334155" strokeWidth="1" />
    <Polyline points="10,20 30,40" fill="none" strokeLinecap="round" />
    <Circle cx={30} cy={40} r="5" />
    <Path d="M1 1L2 2" strokeLinejoin="round" />
    <Text x={12} y={50} textAnchor="middle" fontSize="11">日本語 · 100</Text>
  </Svg>);
  expect(html).toContain('viewBox="0 0 800 220"');
  expect(html).toContain('stroke-width="1"');
  expect(html).toContain('stroke-linecap="round"');
  expect(html).toContain('text-anchor="middle"');
  expect(html).toContain('日本語 · 100');
});

test('browser storage retains exact legacy keys and values, including batch saves', async () => {
  const items = new Map<string, string>();
  (globalThis as any).window = { localStorage: {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  } };
  try {
    expect(await storage.getItem('missing')).toBeNull();
    await storage.setItem('tensai-note.quiz-focus.v1', '["日本語"]');
    expect(items.get('tensai-note.quiz-focus.v1')).toBe('["日本語"]');
    await storage.multiSet([['english', 'hello'], ['spanish', 'hola']]);
    expect(await storage.getItem('spanish')).toBe('hola');
    (globalThis as any).window.localStorage.setItem = () => { throw new Error('Quota exceeded'); };
    await expect(storage.setItem('save', 'value')).rejects.toThrow('Quota exceeded');
    await expect(storage.multiSet([['save', 'value']])).rejects.toThrow('Quota exceeded');
  } finally {
    delete (globalThis as any).window;
  }
});
