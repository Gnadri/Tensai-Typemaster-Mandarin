import React from 'react';
import { Text, View } from 'react-native';
import { VERBS, TENSE_FORMS, TENSE_GROUPS, TenseSettings } from '../data/tense_verbs';

type Props = { settings: TenseSettings; disabled: boolean; cardCount: number; onChange: (settings: TenseSettings) => void };
export function TenseControls({ settings, disabled, cardCount, onChange }: Props) {
  const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 5, color: '#94a3b8', fontSize: 11, fontWeight: 700, minWidth: 150, maxWidth: '100%' };
  const selectStyle: React.CSSProperties = { background: '#0f172a', color: disabled ? '#64748b' : '#f8fafc', border: '1px solid #334155', borderRadius: 8, padding: '9px 10px', fontSize: 13, maxWidth: '100%', cursor: disabled ? 'not-allowed' : 'pointer' };
  const update = (patch: Partial<TenseSettings>) => { if (!disabled) onChange({ ...settings, ...patch }); };
  return (
    <View style={{ gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#1f2937' }}>
      <Text style={{ color: '#cbd5e1', fontSize: 13 }}>Practice Mandarin verb phrases. Choose a time, aspect or intention and type the requested form.</Text>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <label style={fieldStyle}>Verb
          <select aria-label="Tense verb" style={selectStyle} value={settings.verb} disabled={disabled}
            onChange={event => update({ verb: event.target.value })}>
            <option value="all">All 30 verbs</option>
            {VERBS.map(entry => <option key={entry.id} value={entry.id}>{entry.word} · {entry.meaning}</option>)}
          </select>
        </label>
        <label style={fieldStyle}>Practice
          <select aria-label="Tense practice group" style={selectStyle} value={settings.group} disabled={disabled} onChange={event => update({ group: event.target.value, form: 'all' })}>
            <option value="all">All forms</option>
            {TENSE_GROUPS.map(group => <option key={group.value} value={group.value}>{group.label}</option>)}
          </select>
        </label>
        <label style={fieldStyle}>Requested form
          <select aria-label="Tense form" style={selectStyle} value={settings.form} disabled={disabled} onChange={event => update({ form: event.target.value })}>
            <option value="all">Mixed forms</option>
            {TENSE_FORMS.filter(form => settings.group === 'all' || form.group === settings.group).map(form =>
              <option key={form.value} value={form.value}>{form.label}</option>)}
          </select>
        </label>
        <label style={fieldStyle}>Polarity
          <select aria-label="Tense polarity" style={selectStyle} value={settings.polarity} disabled={disabled} onChange={event => update({ polarity: event.target.value as TenseSettings['polarity'] })}>
            <option value="both">Positive + negative</option><option value="positive">Positive</option><option value="negative">Negative</option>
          </select>
        </label>
        <label style={fieldStyle}>Answer
          <select aria-label="Tense answer format" style={selectStyle} value={settings.answerMode} disabled={disabled} onChange={event => update({ answerMode: event.target.value as TenseSettings['answerMode'] })}>
            <option value="pinyin">Pinyin</option><option value="english">English</option>
          </select>
        </label>
      </div>
      <Text style={{ color: '#94a3b8', fontSize: 12 }}>
        {cardCount} practice cards · For example, completed 吃 becomes 吃了 (chī le / ate).
        {disabled ? ' Stop the round to change practice settings.' : ''}
      </Text>
    </View>
  );
}
