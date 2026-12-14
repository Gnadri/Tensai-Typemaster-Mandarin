import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from '../styles/appStyles';

type Props = {
  levels: { label: string; concepts: { value: string; tabLabel: string }[] }[];
  quizMode: string;
  openLevel: string | null;
  disabled: boolean;
  onToggle: (level: string) => void;
  onSelect: (mode: string) => void;
};

export function LevelTabs({ levels, quizMode, openLevel, disabled, onToggle, onSelect }: Props) {
  return (
    <View style={[styles.quizSubNavTabs, { flexWrap: "wrap" }]}>
      {levels.map(level => {
        const isHsk = level.label.startsWith("HSK ");
        const selected = level.concepts.some(concept => concept.value === quizMode);
        const activeConcept = level.concepts.find(concept => concept.value === quizMode) || level.concepts[0];
        const open = openLevel === level.label;
        return (
          <View key={level.label} style={styles.quizSplitTabGroup} onTouchStart={event => event.stopPropagation()}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={level.label}
              accessibilityHint={activeConcept ? activeConcept.tabLabel : 'No concepts yet'}
              accessibilityState={{ selected, disabled: disabled || !activeConcept }}
              disabled={disabled || !activeConcept}
              style={[styles.quizSubNavTab, styles.quizSplitTabMain, selected && styles.quizSubNavTabActive]}
              onPress={() => activeConcept && onSelect(activeConcept.value)}
            >
              <Text style={[styles.quizSubNavTabText, selected && styles.quizSubNavTabTextActive]}>{level.label}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${level.label} ${isHsk ? 'sets' : 'concepts'}`}
              accessibilityState={{ expanded: open, disabled }}
              disabled={disabled}
              style={[styles.quizSubNavTab, styles.quizSplitTabToggle, selected && styles.quizSplitTabToggleActive]}
              onPress={() => onToggle(level.label)}
            >
              <Text style={[styles.quizSubNavTabText, styles.quizSplitTabChevron, selected && styles.quizSubNavTabTextActive]}>
                {open ? '▲' : '▼'}
              </Text>
            </Pressable>
            {open ? (
              <View style={[styles.quizSplitTabMenu, { minWidth: 190, maxHeight: 300, overflow: 'scroll', ...(isHsk ? { right: 0 } : { left: 0, right: 'auto' }) }]}>
                {level.concepts.length ? level.concepts.map(concept => (
                  <Pressable
                    key={concept.value}
                    accessibilityRole="button"
                    accessibilityLabel={concept.tabLabel}
                    disabled={disabled}
                    style={[styles.quizDropdownMenuItem, quizMode === concept.value && styles.quizDropdownMenuItemActive]}
                    onPress={() => onSelect(concept.value)}
                  >
                    <Text style={[styles.quizDropdownMenuItemText, quizMode === concept.value && styles.quizDropdownMenuItemTextActive]}>
                      {concept.tabLabel}
                    </Text>
                  </Pressable>
                )) : (
                  <View style={styles.quizDropdownMenuItem}>
                    <Text style={styles.quizDropdownMenuItemText}>No concepts yet</Text>
                  </View>
                )}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
