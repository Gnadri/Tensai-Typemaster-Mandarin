import React from 'react';
import { Text, View } from 'react-native';
import { conjugateVerb, N5_TENSE_VERBS, TENSE_FORMS, TENSE_GROUPS, TenseSettings } from '../data/tense_verbs';

type Props = { settings: TenseSettings; disabled: boolean; cardCount: number; onChange: (settings: TenseSettings) => void };
export function TenseControls({ settings, disabled, cardCount, onChange }: Props) {
  const verb = N5_TENSE_VERBS.find(entry => entry.id === settings.verb);
  const supports = (form: string) => !verb || Boolean(conjugateVerb(verb, form));
  const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 5, color: '#94a3b8', fontSize: 11, fontWeight: 700, minWidth: 150, maxWidth: '100%' };
  const selectStyle: React.CSSProperties = { background: '#0f172a', color: disabled ? '#64748b' : '#f8fafc', border: '1px solid #334155', borderRadius: 8, padding: '9px 10px', fontSize: 13, maxWidth: '100%', cursor: disabled ? 'not-allowed' : 'pointer' };
  const update = (patch: Partial<TenseSettings>) => { if (!disabled) onChange({ ...settings, ...patch }); };
  return (
    <View style={{ gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#1f2937' }}>
      <Text style={{ color: '#cbd5e1', fontSize: 13 }}>Conjugate common N5-level verbs. Broader forms extend beyond N5 grammar.</Text>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <label style={fieldStyle}>Verb
          <select aria-label="Tense verb" style={selectStyle} value={settings.verb} disabled={disabled}
            onChange={event => {
              const nextVerb = N5_TENSE_VERBS.find(entry => entry.id === event.target.value);
              const currentForms = TENSE_FORMS.filter(form => settings.group === 'all' || form.group === settings.group);
              const groupSupported = !nextVerb || currentForms.some(form => conjugateVerb(nextVerb, form.value));
              const formSupported = settings.form === 'all' || !nextVerb || Boolean(conjugateVerb(nextVerb, settings.form));
              update({ verb: event.target.value, group: groupSupported ? settings.group : 'all', form: groupSupported && formSupported ? settings.form : 'all' });
            }}>
            <option value="all">All 30 verbs</option>
            {N5_TENSE_VERBS.map(entry => <option key={entry.id} value={entry.id}>{entry.word} · {entry.meaning}</option>)}
          </select>
        </label>
        <label style={fieldStyle}>Practice
          <select aria-label="Tense practice group" style={selectStyle} value={settings.group} disabled={disabled} onChange={event => update({ group: event.target.value, form: 'all' })}>
            <option value="all">All conjugations</option>
            {TENSE_GROUPS.map(group => <option key={group.value} value={group.value} disabled={!TENSE_FORMS.some(form => form.group === group.value && supports(form.value))}>{group.label}</option>)}
          </select>
        </label>
        <label style={fieldStyle}>Requested form
          <select aria-label="Tense form" style={selectStyle} value={settings.form} disabled={disabled} onChange={event => update({ form: event.target.value })}>
            <option value="all">Mixed forms</option>
            {TENSE_FORMS.filter(form => settings.group === 'all' || form.group === settings.group).map(form =>
              <option key={form.value} value={form.value} disabled={!supports(form.value)}>{form.label}</option>)}
          </select>
        </label>
        <label style={fieldStyle}>Style
          <select aria-label="Tense style" style={selectStyle} value={settings.register} disabled={disabled} onChange={event => update({ register: event.target.value as TenseSettings['register'] })}>
            <option value="both">Plain + polite</option><option value="plain">Plain</option><option value="polite">Polite</option>
          </select>
        </label>
        <label style={fieldStyle}>Answer
          <select aria-label="Tense answer format" style={selectStyle} value={settings.answerMode} disabled={disabled} onChange={event => update({ answerMode: event.target.value as TenseSettings['answerMode'] })}>
            <option value="romaji">Romaji</option><option value="japanese">Japanese</option>
          </select>
        </label>
      </div>
      <Text style={{ color: '#94a3b8', fontSize: 12 }}>
        {cardCount} practice cards · Style applies to forms with plain/polite variants. Japanese answers accept kanji or hiragana.
        {disabled ? ' Stop the round to change practice settings.' : ''}
      </Text>
    </View>
  );
}
