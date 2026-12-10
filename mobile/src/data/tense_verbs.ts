// Beginner verb vocabulary; advanced practice extends beyond N5 grammar.
// Conjugation reference: https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf
export type Verb = { id: string; word: string; kana: string; romaji: string; meaning: string; kind: 'godan' | 'ichidan' | 'suru' | 'kuru' };
export type WordForm = { japanese: string; kana: string; romaji: string };
export type TenseSettings = { group: string; form: string; register: 'both' | 'plain' | 'polite'; answerMode: 'romaji' | 'japanese'; verb: string };
export const DEFAULT_TENSE_SETTINGS: TenseSettings = { group: 'all', form: 'all', register: 'both', answerMode: 'romaji', verb: 'all' };

export const N5_TENSE_VERBS: Verb[] = [
  { id: 'taberu', word: '食べる', kana: 'たべる', romaji: 'taberu', meaning: 'eat', kind: 'ichidan' },
  { id: 'miru', word: '見る', kana: 'みる', romaji: 'miru', meaning: 'see', kind: 'ichidan' },
  { id: 'okiru', word: '起きる', kana: 'おきる', romaji: 'okiru', meaning: 'get up', kind: 'ichidan' },
  { id: 'neru', word: '寝る', kana: 'ねる', romaji: 'neru', meaning: 'sleep', kind: 'ichidan' },
  { id: 'oshieru', word: '教える', kana: 'おしえる', romaji: 'oshieru', meaning: 'teach', kind: 'ichidan' },
  { id: 'kariru', word: '借りる', kana: 'かりる', romaji: 'kariru', meaning: 'borrow', kind: 'ichidan' },
  { id: 'akeru', word: '開ける', kana: 'あける', romaji: 'akeru', meaning: 'open', kind: 'ichidan' },
  { id: 'shimeru', word: '閉める', kana: 'しめる', romaji: 'shimeru', meaning: 'close', kind: 'ichidan' },
  { id: 'iku', word: '行く', kana: 'いく', romaji: 'iku', meaning: 'go', kind: 'godan' },
  { id: 'kaeru', word: '帰る', kana: 'かえる', romaji: 'kaeru', meaning: 'return', kind: 'godan' },
  { id: 'hairu', word: '入る', kana: 'はいる', romaji: 'hairu', meaning: 'enter', kind: 'godan' },
  { id: 'shiru', word: '知る', kana: 'しる', romaji: 'shiru', meaning: 'know', kind: 'godan' },
  { id: 'kaku', word: '書く', kana: 'かく', romaji: 'kaku', meaning: 'write', kind: 'godan' },
  { id: 'kiku', word: '聞く', kana: 'きく', romaji: 'kiku', meaning: 'listen', kind: 'godan' },
  { id: 'yomu', word: '読む', kana: 'よむ', romaji: 'yomu', meaning: 'read', kind: 'godan' },
  { id: 'nomu', word: '飲む', kana: 'のむ', romaji: 'nomu', meaning: 'drink', kind: 'godan' },
  { id: 'hanasu', word: '話す', kana: 'はなす', romaji: 'hanasu', meaning: 'speak', kind: 'godan' },
  { id: 'matsu', word: '待つ', kana: 'まつ', romaji: 'matsu', meaning: 'wait', kind: 'godan' },
  { id: 'kau', word: '買う', kana: 'かう', romaji: 'kau', meaning: 'buy', kind: 'godan' },
  { id: 'au', word: '会う', kana: 'あう', romaji: 'au', meaning: 'meet', kind: 'godan' },
  { id: 'asobu', word: '遊ぶ', kana: 'あそぶ', romaji: 'asobu', meaning: 'play', kind: 'godan' },
  { id: 'oyogu', word: '泳ぐ', kana: 'およぐ', romaji: 'oyogu', meaning: 'swim', kind: 'godan' },
  { id: 'tsukau', word: '使う', kana: 'つかう', romaji: 'tsukau', meaning: 'use', kind: 'godan' },
  { id: 'tsukuru', word: '作る', kana: 'つくる', romaji: 'tsukuru', meaning: 'make', kind: 'godan' },
  { id: 'motsu', word: '持つ', kana: 'もつ', romaji: 'motsu', meaning: 'hold', kind: 'godan' },
  { id: 'tatsu', word: '立つ', kana: 'たつ', romaji: 'tatsu', meaning: 'stand', kind: 'godan' },
  { id: 'yasumu', word: '休む', kana: 'やすむ', romaji: 'yasumu', meaning: 'rest', kind: 'godan' },
  { id: 'benkyousuru', word: '勉強する', kana: 'べんきょうする', romaji: 'benkyousuru', meaning: 'study', kind: 'suru' },
  { id: 'kuru', word: '来る', kana: 'くる', romaji: 'kuru', meaning: 'come', kind: 'kuru' },
  { id: 'aru', word: 'ある', kana: 'ある', romaji: 'aru', meaning: 'exist (things)', kind: 'godan' },
];

export const TENSE_GROUPS = [
  { value: 'core', label: 'N5 basics' }, { value: 'te', label: 'Te-form' },
  { value: 'progressive', label: 'Progressive / state' }, { value: 'desire', label: 'Desire (tai)' },
  { value: 'potential', label: 'Potential' }, { value: 'volitional', label: 'Volitional' },
  { value: 'conditional', label: 'Conditionals' }, { value: 'commands', label: 'Commands / requests' },
  { value: 'passive', label: 'Passive' }, { value: 'causative', label: 'Causative' },
  { value: 'causative_passive', label: 'Causative passive' },
];
type FormDefinition = { value: string; label: string; group: string; fixed?: boolean };
const fourForms = (group: string, prefix = ''): FormDefinition[] => [
  { value: `${prefix}nonpast`, label: `${prefix ? TENSE_GROUPS.find(g => g.value === group)!.label + ' — ' : ''}Non-past (present / future)`, group },
  { value: `${prefix}negative`, label: `${prefix ? TENSE_GROUPS.find(g => g.value === group)!.label + ' — ' : ''}Negative`, group },
  { value: `${prefix}past`, label: `${prefix ? TENSE_GROUPS.find(g => g.value === group)!.label + ' — ' : ''}Past`, group },
  { value: `${prefix}past_negative`, label: `${prefix ? TENSE_GROUPS.find(g => g.value === group)!.label + ' — ' : ''}Past negative`, group },
];
export const TENSE_FORMS: FormDefinition[] = [
  ...fourForms('core'), { value: 'te', label: 'Te-form', group: 'te', fixed: true },
  ...fourForms('progressive', 'progressive_'), ...fourForms('desire', 'desire_'),
  ...fourForms('potential', 'potential_'),
  { value: 'volitional', label: 'Volitional (let’s / intend to)', group: 'volitional' },
  { value: 'conditional_ba', label: 'Conditional (ba)', group: 'conditional', fixed: true },
  { value: 'conditional_tara', label: 'Conditional (tara)', group: 'conditional', fixed: true },
  { value: 'negative_conditional_ba', label: 'Negative conditional (nakereba)', group: 'conditional', fixed: true },
  { value: 'negative_conditional_tara', label: 'Negative conditional (nakattara)', group: 'conditional', fixed: true },
  { value: 'imperative', label: 'Imperative (command)', group: 'commands', fixed: true },
  { value: 'negative_imperative', label: 'Negative command (do not)', group: 'commands', fixed: true },
  { value: 'request', label: 'Request (te kudasai)', group: 'commands', fixed: true },
  { value: 'negative_request', label: 'Negative request (naide kudasai)', group: 'commands', fixed: true },
  ...fourForms('passive', 'passive_'), ...fourForms('causative', 'causative_'),
  ...fourForms('causative_passive', 'causative_passive_'),
];

const word = (japanese: string, kana: string, romaji: string): WordForm => ({ japanese, kana, romaji });
const append = (base: WordForm, kana: string, romaji: string): WordForm => word(base.japanese + kana, base.kana + kana, base.romaji + romaji);
const cut = (base: WordForm, japaneseCount: number, romajiCount: number): WordForm => word(base.japanese.slice(0, -japaneseCount), base.kana.slice(0, -japaneseCount), base.romaji.slice(0, -romajiCount));
const dictionary = (verb: Verb) => word(verb.word, verb.kana, verb.romaji);
const rows: Record<string, { ending: string; a: [string, string]; i: [string, string]; e: [string, string]; o: [string, string]; te: [string, string]; past: [string, string] }> = {
  う: { ending: 'u', a: ['わ', 'wa'], i: ['い', 'i'], e: ['え', 'e'], o: ['お', 'o'], te: ['って', 'tte'], past: ['った', 'tta'] },
  く: { ending: 'ku', a: ['か', 'ka'], i: ['き', 'ki'], e: ['け', 'ke'], o: ['こ', 'ko'], te: ['いて', 'ite'], past: ['いた', 'ita'] },
  ぐ: { ending: 'gu', a: ['が', 'ga'], i: ['ぎ', 'gi'], e: ['げ', 'ge'], o: ['ご', 'go'], te: ['いで', 'ide'], past: ['いだ', 'ida'] },
  す: { ending: 'su', a: ['さ', 'sa'], i: ['し', 'shi'], e: ['せ', 'se'], o: ['そ', 'so'], te: ['して', 'shite'], past: ['した', 'shita'] },
  つ: { ending: 'tsu', a: ['た', 'ta'], i: ['ち', 'chi'], e: ['て', 'te'], o: ['と', 'to'], te: ['って', 'tte'], past: ['った', 'tta'] },
  ぬ: { ending: 'nu', a: ['な', 'na'], i: ['に', 'ni'], e: ['ね', 'ne'], o: ['の', 'no'], te: ['んで', 'nde'], past: ['んだ', 'nda'] },
  ぶ: { ending: 'bu', a: ['ば', 'ba'], i: ['び', 'bi'], e: ['べ', 'be'], o: ['ぼ', 'bo'], te: ['んで', 'nde'], past: ['んだ', 'nda'] },
  む: { ending: 'mu', a: ['ま', 'ma'], i: ['み', 'mi'], e: ['め', 'me'], o: ['も', 'mo'], te: ['んで', 'nde'], past: ['んだ', 'nda'] },
  る: { ending: 'ru', a: ['ら', 'ra'], i: ['り', 'ri'], e: ['れ', 're'], o: ['ろ', 'ro'], te: ['って', 'tte'], past: ['った', 'tta'] },
};

function morphology(verb: Verb) {
  const base = dictionary(verb);
  if (verb.kind === 'kuru') return {
    base, stem: word('来', 'き', 'ki'), negative: word('来ない', 'こない', 'konai'),
    past: word('来た', 'きた', 'kita'), te: word('来て', 'きて', 'kite'),
    conditional: word('来れば', 'くれば', 'kureba'), imperative: word('来い', 'こい', 'koi'),
    volitional: word('来よう', 'こよう', 'koyou'),
  };
  if (verb.kind === 'suru') {
    const root = cut(base, 2, 4);
    return { base, stem: append(root, 'し', 'shi'), negative: append(root, 'しない', 'shinai'),
      past: append(root, 'した', 'shita'), te: append(root, 'して', 'shite'),
      conditional: append(root, 'すれば', 'sureba'), imperative: append(root, 'しろ', 'shiro'),
      volitional: append(root, 'しよう', 'shiyou') };
  }
  if (verb.kind === 'ichidan') {
    const stem = cut(base, 1, 2);
    return { base, stem, negative: append(stem, 'ない', 'nai'), past: append(stem, 'た', 'ta'), te: append(stem, 'て', 'te'),
      conditional: append(stem, 'れば', 'reba'), imperative: append(stem, 'ろ', 'ro'), volitional: append(stem, 'よう', 'you') };
  }
  const row = rows[verb.kana.slice(-1)];
  if (!row) throw new Error(`Unknown godan ending: ${verb.word}`);
  const root = cut(base, 1, row.ending.length);
  return {
    base, stem: append(root, ...row.i),
    negative: verb.id === 'aru' ? word('ない', 'ない', 'nai') : append(append(root, ...row.a), 'ない', 'nai'),
    past: append(root, ...(verb.id === 'iku' ? ['った', 'tta'] as [string, string] : row.past)),
    te: append(root, ...(verb.id === 'iku' ? ['って', 'tte'] as [string, string] : row.te)),
    conditional: append(append(root, ...row.e), 'ば', 'ba'), imperative: append(root, ...row.e),
    volitional: append(append(root, ...row.o), 'う', 'u'),
  };
}

function core(verb: Verb, form: string, register: 'plain' | 'polite'): WordForm {
  const m = morphology(verb);
  if (register === 'polite') {
    const endings: Record<string, [string, string]> = { nonpast: ['ます', 'masu'], negative: ['ません', 'masen'], past: ['ました', 'mashita'], past_negative: ['ませんでした', 'masendeshita'] };
    return append(m.stem, ...endings[form]);
  }
  if (form === 'nonpast') return m.base;
  if (form === 'negative') return m.negative;
  if (form === 'past') return m.past;
  return append(cut(m.negative, 1, 1), 'かった', 'katta');
}

function derived(verb: Verb, kind: 'potential' | 'passive' | 'causative' | 'causative_passive', shortened = false): Verb {
  const base = dictionary(verb);
  let result: WordForm;
  if (verb.kind === 'kuru') {
    const endings = { potential: ['来られる', 'こられる', 'korareru'], passive: ['来られる', 'こられる', 'korareru'], causative: ['来させる', 'こさせる', 'kosaseru'], causative_passive: ['来させられる', 'こさせられる', 'kosaserareru'] };
    const entry = endings[kind]; result = word(entry[0], entry[1], entry[2]);
  } else if (verb.kind === 'suru') {
    const ending = { potential: ['できる', 'dekiru'], passive: ['される', 'sareru'], causative: ['させる', 'saseru'], causative_passive: ['させられる', 'saserareru'] }[kind];
    result = append(cut(base, 2, 4), ending[0], ending[1]);
  } else if (verb.kind === 'ichidan') {
    const ending = { potential: ['られる', 'rareru'], passive: ['られる', 'rareru'], causative: ['させる', 'saseru'], causative_passive: ['させられる', 'saserareru'] }[kind];
    result = append(cut(base, 1, 2), ending[0], ending[1]);
  } else {
    const row = rows[verb.kana.slice(-1)];
    const root = cut(base, 1, row.ending.length);
    if (kind === 'potential') result = append(append(root, ...row.e), 'る', 'ru');
    else {
      const ending = kind === 'passive' ? ['れる', 'reru'] : kind === 'causative' ? ['せる', 'seru'] : shortened ? ['される', 'sareru'] : ['せられる', 'serareru'];
      result = append(append(root, ...row.a), ending[0], ending[1]);
    }
  }
  return { ...verb, id: `${verb.id}_${kind}`, word: result.japanese, kana: result.kana, romaji: result.romaji, kind: 'ichidan' };
}

export function conjugateVerb(verb: Verb, form: string, register: 'plain' | 'polite' = 'plain', shortened = false): WordForm | null {
  const definition = TENSE_FORMS.find(entry => entry.value === form);
  if (!definition) return null;
  // Avoid unnatural ability/voice/desire/ongoing-action drills for existential ある.
  if (verb.id === 'aru' && !['core', 'te', 'conditional'].includes(definition.group)) return null;
  if (definition.group === 'core') return core(verb, form, register);
  const m = morphology(verb);
  if (form === 'te') return m.te;
  if (form === 'volitional') return register === 'polite' ? append(m.stem, 'ましょう', 'mashou') : m.volitional;
  if (form === 'conditional_ba') return m.conditional;
  if (form === 'conditional_tara') return append(m.past, 'ら', 'ra');
  if (form === 'negative_conditional_ba') return append(cut(m.negative, 1, 1), 'ければ', 'kereba');
  if (form === 'negative_conditional_tara') return append(core(verb, 'past_negative', 'plain'), 'ら', 'ra');
  if (form === 'imperative') return m.imperative;
  if (form === 'negative_imperative') return append(m.base, 'な', 'na');
  if (form === 'request') return append(m.te, 'ください', 'kudasai');
  if (form === 'negative_request') return append(m.negative, 'でください', 'dekudasai');
  const action = form.slice(definition.group.length + 1);
  if (definition.group === 'progressive') {
    const root = append(m.te, 'いる', 'iru');
    return core({ ...verb, id: `${verb.id}_progressive`, word: root.japanese, kana: root.kana, romaji: root.romaji, kind: 'ichidan' }, action, register);
  }
  if (definition.group === 'desire') {
    const ending: Record<string, [string, string]> = { nonpast: ['たい', 'tai'], negative: ['たくない', 'takunai'], past: ['たかった', 'takatta'], past_negative: ['たくなかった', 'takunakatta'] };
    const result = append(m.stem, ...ending[action]);
    return register === 'polite' ? append(result, 'です', 'desu') : result;
  }
  return core(derived(verb, definition.group as any, shortened), action, register);
}

export type TenseCard = { id: string; kana: string; answers: string[]; tense: true; verbId: string; meaning: string; dictionaryReading: string; formId: string; tenseLabel: string; conjugations: WordForm[] };
export function buildTenseDataset(settings: TenseSettings): TenseCard[] {
  const verbs = N5_TENSE_VERBS.filter(verb => settings.verb === 'all' || verb.id === settings.verb);
  const forms = TENSE_FORMS.filter(form => (settings.group === 'all' || form.group === settings.group) && (settings.form === 'all' || form.value === settings.form));
  return verbs.flatMap(verb => forms.flatMap(form => {
    const registers: ('plain' | 'polite')[] = form.fixed ? ['plain'] : settings.register === 'both' ? ['plain', 'polite'] : [settings.register];
    return registers.flatMap(register => {
      const result = conjugateVerb(verb, form.value, register);
      if (!result) return [];
      const conjugations = [result];
      if (form.group === 'causative_passive' && verb.kind === 'godan' && !verb.kana.endsWith('す')) {
        conjugations.push(conjugateVerb(verb, form.value, register, true)!);
      }
      return [{ id: `tense_${verb.id}_${form.value}_${form.fixed ? 'fixed' : register}`, kana: verb.word, answers: conjugations.map(entry => entry.romaji), tense: true as const,
        verbId: verb.id, meaning: verb.meaning, dictionaryReading: verb.romaji, formId: form.value,
        tenseLabel: `${form.label}${form.fixed ? '' : register === 'plain' ? ' · Plain' : ' · Polite'}`, conjugations }];
    });
  }));
}
export const getTenseAnswers = (card: TenseCard, mode: TenseSettings['answerMode']) => [...new Set(card.conjugations.flatMap(form => mode === 'japanese' ? [form.japanese, form.kana] : [form.romaji]))];
const normalizeRomaji = (value: string) => value.toLowerCase().replace(/ō/g, 'ou').replace(/ū/g, 'uu').normalize('NFD').replace(/[^a-z]/g, '');
export const isTenseAnswerCorrect = (card: TenseCard, value: string, mode: TenseSettings['answerMode']) => {
  const normalize = mode === 'japanese' ? (text: string) => text.normalize('NFKC').replace(/\s/g, '') : normalizeRomaji;
  const normalized = normalize(value);
  return Boolean(normalized) && getTenseAnswers(card, mode).some(answer => normalize(answer) === normalized);
};
export const getTenseModeKey = (settings: TenseSettings, queue = 'rapidfire') => `tense_n5:${settings.group}:${settings.form}:${settings.register}:${settings.answerMode}:${settings.verb}:q_${queue}`;
export function getTenseModeLabel(mode: string): string | null {
  if (!mode.startsWith('tense_n5:')) return null;
  const [, group, form, register, answer, verb] = mode.split(':');
  const formLabel = form === 'all' ? (TENSE_GROUPS.find(entry => entry.value === group)?.label || 'All forms') : TENSE_FORMS.find(entry => entry.value === form)?.label || form;
  const verbLabel = verb === 'all' ? 'N5 verbs' : N5_TENSE_VERBS.find(entry => entry.id === verb)?.word || verb;
  return `${verbLabel} · ${formLabel} · ${register === 'both' ? 'Plain + polite' : register} · ${answer === 'japanese' ? 'Japanese' : 'Romaji'}`;
}
