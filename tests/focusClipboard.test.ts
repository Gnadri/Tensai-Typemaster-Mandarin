import { formatFocusClipboard, parseFocusClipboard } from '../mobile/src/utils/focusClipboard';

const catalog = [
  { value: 'pinyin_initials', dataset: [{ id: 'b', prompt: 'b', answers: ['b'] }, { id: 'v', prompt: 'ü', answers: ['v'] }] },
  { value: 'pinyin_finals', dataset: [{ id: 'a', prompt: 'a', answers: ['a'] }] },
  { value: 'hsk_1', dataset: [{ id: 'sun', prompt: '日', answers: ['rì'], meanings: ['day'] }, { id: 'moon', prompt: '月', answers: ['yuè'] }] },
  { value: 'hsk_2', dataset: [{ id: 'sun-again', prompt: '日', answers: ['rì'] }, { id: 'lake', prompt: '日月潭', answers: ['rìyuètán'] }] },
];

describe('Focus clipboard transfer', () => {
  it('round-trips the existing desktop newline format and preserves canonical readings', () => {
    const text = formatFocusClipboard([catalog[0].dataset[0], catalog[1].dataset[0], catalog[2].dataset[0]]);
    expect(text).toBe('b\na\n日');
    const result = parseFocusClipboard(text, catalog);
    expect(result.entries.map(entry => entry.sourceMode)).toEqual(['pinyin_initials', 'pinyin_finals', 'hsk_1']);
    expect(result.entries[2].item).toEqual(catalog[2].dataset[0]);
    expect(result.entries[2].key).toBe('hsk_1:sun');
  });

  it('handles CRLF, pasted lists, contiguous characters, and decomposed umlaut', () => {
    const result = parseFocusClipboard('\uFEFFb\r\na、日月;u\u0308', catalog);
    expect(result.entries.map(entry => entry.item.prompt)).toEqual(['b', 'a', '日', '月', 'ü']);
  });

  it('matches a whole known compound before splitting into individual characters', () => {
    expect(parseFocusClipboard('日月潭', catalog).entries[0].item.answers).toEqual(['rìyuètán']);
  });

  it('does not duplicate existing or repeated prompts, including another lesson source', () => {
    const existing = [{ prompt: '日' }];
    const result = parseFocusClipboard('日\n日\na\na', catalog, existing);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].item.prompt).toBe('a');
    expect(result.duplicateCount).toBe(3);
    expect(existing).toEqual([{ prompt: '日' }]);
    expect(formatFocusClipboard([{ prompt: '日' }, { prompt: '日' }, {}])).toBe('日');
  });

  it('rejects unknown input as a whole without changing existing Focus items', () => {
    const existing = [{ prompt: '月' }];
    expect(() => parseFocusClipboard('b\nnot-a-prompt', catalog, existing)).toThrow('Nothing was imported');
    expect(existing).toEqual([{ prompt: '月' }]);
  });

  it('rejects empty, delimiter-only, and oversized clipboard contents', () => {
    expect(() => parseFocusClipboard(' \r\n', catalog)).toThrow('Paste Focus characters first');
    expect(() => parseFocusClipboard(',;、', catalog)).toThrow('at least one');
    expect(() => parseFocusClipboard('日'.repeat(50_001), catalog)).toThrow('too long');
  });
});
