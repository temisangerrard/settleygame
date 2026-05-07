import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING } from '../lib/theme';

export type TabKey = 'board' | 'portfolio' | 'leaderboard' | 'wallet';

const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: 'board', icon: '◇', label: 'BOARD' },
  { key: 'portfolio', icon: '▲', label: 'PORTFOLIO' },
  { key: 'leaderboard', icon: '✦', label: 'RANKS' },
  { key: 'wallet', icon: '◉', label: 'WALLET' },
];

export function BottomTabs({ active, onChange }: { active: TabKey; onChange: (k: TabKey) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {TABS.map((t) => (
        <Pressable
          key={t.key}
          testID={`tab-${t.key}`}
          onPress={() => onChange(t.key)}
          style={styles.btn}
        >
          <Text style={[styles.icon, active === t.key && { color: COLORS.accentFounder }]}>{t.icon}</Text>
          <Text style={[styles.label, active === t.key && { color: COLORS.textPrimary }]}>{t.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSurface,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    paddingTop: 6,
  },
  btn: { flex: 1, alignItems: 'center', paddingVertical: 8, gap: 2 },
  icon: { color: COLORS.textMuted, fontSize: 18 },
  label: { color: COLORS.textMuted, fontFamily: FONTS.bodyBold, fontSize: 9, letterSpacing: 2 },
});
