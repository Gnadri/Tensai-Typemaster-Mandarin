import { normalizeAnswer } from './mandarin';

export type TenseSettings = {
  group: string; form: string; verb: string;
  polarity: 'both' | 'positive' | 'negative';
  answerMode: 'pinyin' | 'english';
};
export const DEFAULT_TENSE_SETTINGS: TenseSettings = {
  group: 'core', form: 'all', verb: 'all', polarity: 'both', answerMode: 'pinyin',
};

export const VERBS = [
  ['吃','chī','eat','ate','eaten','eating'], ['喝','hē','drink','drank','drunk','drinking'],
  ['看','kàn','watch','watched','watched','watching'], ['听','tīng','listen','listened','listened','listening'],
  ['说','shuō','speak','spoke','spoken','speaking'], ['读','dú','read','read','read','reading'],
  ['写','xiě','write','wrote','written','writing'], ['买','mǎi','buy','bought','bought','buying'],
  ['卖','mài','sell','sold','sold','selling'], ['学','xué','study','studied','studied','studying'],
  ['做','zuò','do','did','done','doing'], ['等','děng','wait','waited','waited','waiting'],
  ['找','zhǎo','search','searched','searched','searching'], ['走','zǒu','walk','walked','walked','walking'],
  ['跑','pǎo','run','ran','run','running'], ['跳','tiào','jump','jumped','jumped','jumping'],
  ['唱','chàng','sing','sang','sung','singing'], ['笑','xiào','laugh','laughed','laughed','laughing'],
  ['哭','kū','cry','cried','cried','crying'], ['睡','shuì','sleep','slept','slept','sleeping'],
  ['玩','wán','play','played','played','playing'], ['画','huà','draw','drew','drawn','drawing'],
  ['洗','xǐ','wash','washed','washed','washing'], ['开','kāi','open','opened','opened','opening'],
  ['关','guān','close','closed','closed','closing'], ['教','jiāo','teach','taught','taught','teaching'],
  ['问','wèn','ask','asked','asked','asking'], ['练习','liànxí','practice','practiced','practiced','practicing'],
  ['工作','gōngzuò','work','worked','worked','working'], ['休息','xiūxi','rest','rested','rested','resting'],
].map(([word, reading, meaning, past, participle, ongoing]) =>
  ({ id: word, word, reading, meaning, past, participle, ongoing }));

export const TENSE_GROUPS = [
  { value: 'core', label: 'Time and aspect' }, { value: 'modal', label: 'Intent and ability' },
];
export const TENSE_FORMS = [
  { value: 'completed', label: 'Completed', group: 'core' },
  { value: 'ongoing', label: 'In progress', group: 'core' },
  { value: 'experience', label: 'Experience', group: 'core' },
  { value: 'want', label: 'Desire', group: 'modal' },
  { value: 'can', label: 'Ability', group: 'modal' },
  { value: 'plan', label: 'Plan', group: 'modal' },
];

function phrase(v: typeof VERBS[number], form: string, negative: boolean) {
  const { word, reading, meaning } = v;
  const patterns: Record<string, [string, string, string]> = {
    completed: negative ? ['没' + word, 'méi ' + reading, 'did not ' + meaning]
      : [word + '了', reading + ' le', v.past],
    ongoing: negative ? ['没在' + word, 'méi zài ' + reading, 'not ' + v.ongoing]
      : ['在' + word, 'zài ' + reading, v.ongoing],
    experience: negative ? ['没' + word + '过', 'méi ' + reading + ' guo', 'have never ' + v.participle]
      : [word + '过', reading + ' guo', 'have ' + v.participle + ' before'],
    want: negative ? ['不想' + word, 'bù xiǎng ' + reading, 'do not want to ' + meaning]
      : ['想' + word, 'xiǎng ' + reading, 'want to ' + meaning],
    can: negative ? ['不能' + word, 'bù néng ' + reading, 'cannot ' + meaning]
      : ['能' + word, 'néng ' + reading, 'can ' + meaning],
    plan: negative ? ['不打算' + word, 'bù dǎsuàn ' + reading, 'do not plan to ' + meaning]
      : ['打算' + word, 'dǎsuàn ' + reading, 'plan to ' + meaning],
  };
  return patterns[form];
}

export function buildTenseDataset(settings: TenseSettings) {
  const verbs = VERBS.filter(v => settings.verb === 'all' || v.id === settings.verb);
  const forms = TENSE_FORMS.filter(f => (settings.group === 'all' || f.group === settings.group)
    && (settings.form === 'all' || f.value === settings.form));
  const polarities = settings.polarity === 'both' ? ['positive', 'negative'] : [settings.polarity];
  return verbs.flatMap(v => forms.flatMap(f => polarities.map(polarity => {
    const negative = polarity === 'negative';
    const [hanzi, pinyin, english] = phrase(v, f.value, negative);
    return {
      id: ['tense', v.id, f.value, polarity].join('_'), prompt: v.word, answers: [pinyin], tense: true,
      meaning: v.meaning, dictionaryReading: v.reading, hanzi, pinyin, english,
      tenseLabel: f.label + (negative ? ' · Negative' : ' · Positive'),
    };
  })));
}
type TenseCard = ReturnType<typeof buildTenseDataset>[number];
export const getTenseAnswers = (card: TenseCard, mode: TenseSettings['answerMode']) => [card[mode]];
export const isTenseAnswerCorrect = (card: TenseCard, text: string, mode: TenseSettings['answerMode']) =>
  normalizeAnswer(text) === normalizeAnswer(card[mode]);
export const getTenseModeKey = (s: TenseSettings, queue = 'rapidfire') =>
  ['tense_mandarin', s.group, s.form, s.polarity, s.answerMode, s.verb, 'q_' + queue].join(':');
export function getTenseModeLabel(mode: string) {
  if (!mode.startsWith('tense_mandarin:')) return null;
  const [, group, form, polarity, answer, verb] = mode.split(':');
  const formLabel = TENSE_FORMS.find(f => f.value === form)?.label ||
    TENSE_GROUPS.find(g => g.value === group)?.label || 'All forms';
  const verbLabel = VERBS.find(v => v.id === verb)?.word || 'All verbs';
  return [verbLabel, formLabel, polarity === 'both' ? 'Positive + negative' : polarity,
    answer === 'english' ? 'English' : 'Pinyin'].join(' · ');
}
