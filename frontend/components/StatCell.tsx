import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';

export function StatCell({
  label, value, color, testID, full,
}: {
  label: string;
  value: string;
  color?: string;
  testID?: string;
  full?: boolean;
}) {
  return (
    <View style={[styles.cell, full && styles.full]} testID={testID}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    minWidth: '40%',
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    backgroundColor: COLORS.bgElev,
  },
  full: { minWidth: '100%' },
  label: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bodyBold,
    fontSize: 9,
    letterSpacing: 2,
  },
  value: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.heading,
    fontSize: 18,
    marginTop: 4,
  },
});
