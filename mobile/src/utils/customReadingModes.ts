import { getCustomDetailsForMode, getCustomItemDetails, getCustomSourceModeFromItemId, isCustomQuizMode } from '../data/custom_kanji';
import { JOYO_KANJI_READING_LOOKUP } from '../data/joyo_kanji_readings';

type Item = { kana: string; answers: string[]; onyomi?: string[]; kunyomi?: string[] };
type Availability = { supported: boolean; reason: string };

export const isHiraganaOnly = (text: string) => /^[\u3041-\u3096ゝゞ]+$/u.test(text.normalize('NFC'));

/** Kana-only Custom prompts test meaning; Japanese Input still tests the Japanese text. */
export function getCustomHiraganaMeanings(
  item: { kana: string; id?: string; __focusOriginalId?: string; __focusSourceMode?: string },
  readingMode: string,
  sourceMode?: string,
): string[] | null {
  const source = sourceMode || item.__focusSourceMode || getCustomSourceModeFromItemId(item.__focusOriginalId || item.id || '');
  if (readingMode === 'jp_on_kun_kanji' || !isCustomQuizMode(source || '') ||
      !isHiraganaOnly(item.kana)) return null;
  return getCustomDetailsForMode(source)?.[item.kana]?.meanings || [];
}

/** A reading mode must work for every item in the selected Custom set. */
export function getCustomReadingModeAvailability(items: readonly Item[]): Record<string, Availability> {
  const available = (condition: boolean, reason: string): Availability => ({
    supported: items.length > 0 && condition,
    reason: items.length ? (condition ? '' : reason) : 'This set has no items.',
  });
  const hasPhrases = items.some(item => getCustomItemDetails(item)?.phraseReadings);
  return {
    on_kun: available(items.every(item => item.answers.length > 0), 'Some items have no readings.'),
    joyo_full: available(!hasPhrases && items.every(item => {
      const joyo = JOYO_KANJI_READING_LOOKUP[item.kana];
      return joyo && joyo.onyomiRomaji.length + joyo.kunyomiRomaji.length > 0;
    }), hasPhrases ? 'Whole-word and kana phrases do not have Joyo kanji readings.' : 'Some items have no Joyo readings.'),
    onyomi_only: available(!hasPhrases && items.every(item => item.onyomi?.length), 'Some items have no onyomi reading.'),
    kunyomi_only: available(!hasPhrases && items.every(item => item.kunyomi?.length), 'Some items have no kunyomi reading.'),
    en_on_kun: available(items.every(item => getCustomItemDetails(item)?.meanings.length), 'Some items have no English translation.'),
    jp_on_kun_kanji: available(items.every(item => Boolean(item.kana) && item.answers.length > 0), 'Some items have no Japanese prompt or reading.'),
  };
}
