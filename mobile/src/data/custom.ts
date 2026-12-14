import text from './custom.txt';
import { vocabularyCard } from './mandarin';

export const CUSTOM_CONCEPTS = text.trim().split(/\r?\n\r?\n/).map((block, index) => {
  const [title, ...rows] = block.split(/\r?\n/);
  const number = index < 5 ? String(index + 1) : 'L' + (index - 4);
  const value = 'custom_c5_' + number.toLowerCase() + '_' + title.toLowerCase().replace(' ', '_');
  const tabLabel = 'C5-' + number + ' ' + title;
  const dataset = rows.map((row, i) => {
    const [word, reading, ...english] = row.split(' ');
    return vocabularyCard(value + '_' + (i + 1), word, reading, english.join(' '));
  });
  return { value, label: tabLabel, tabLabel, family: 'custom', dataset };
});
export const CUSTOM_C5_SHAPES_MODE = CUSTOM_CONCEPTS[0].value;
export const CUSTOM_LEVELS = ['C5', 'C4', 'C3', 'C2', 'C1'].map(label => ({
  label, concepts: label === 'C5' ? CUSTOM_CONCEPTS : [],
}));
export const isCustomQuizMode = (mode: string) => mode.startsWith('custom_');
