import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING } from '../lib/theme';
import { Brand } from './Brand';
import type { Player } from '../lib/api';

export function GameHeader({ player }: { player: Player | null | undefined }) {
  const insets = useSafeAreaInsets();
  const rollsLeft = Math.max(0, 10 - (player?.rolls_today ?? 0));
  return (
    <View style={[styles.row, { paddingTop: insets.top + 6 }]}>
      <View style={{ flex: 1 }}>
        <Brand size="sm" />
        <Text style={styles.handle} numberOfLines={1}>{player?.handle ?? '—'}</Text>
      </View>
      <View style={styles.stat}>
        <Text style={styles.label}>PAY</Text>
        <Text style={styles.value} testID="header-pay-balance">
          {(player?.pay_balance ?? 0).toLocaleString('en-US')}
        </Text>
      </View>
      <View style={styles.stat}>
        <Text style={styles.label}>ROLLS</Text>
        <Text style={[styles.value, { color: COLORS.accentFounder }]}>{rollsLeft}/10</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    backgroundColor: COLORS.bgSurface,
  },
  handle: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11, marginTop: 2 },
  stat: { alignItems: 'flex-end' },
  label: { color: COLORS.textMuted, fontFamily: FONTS.bodyBold, fontSize: 9, letterSpacing: 2 },
  value: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 16 },
});
