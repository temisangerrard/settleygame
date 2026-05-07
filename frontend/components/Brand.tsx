import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../lib/theme';

export function Brand({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const fs = size === 'lg' ? 36 : size === 'sm' ? 14 : 22;
  const ms = size === 'lg' ? 56 : size === 'sm' ? 18 : 28;
  return (
    <View style={styles.row}>
      <Text style={[styles.mark, { fontSize: ms }]}>◆</Text>
      <Text style={[styles.name, { fontSize: fs }]}>SETTLEY</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: { color: COLORS.accentFounder, fontFamily: FONTS.heading, lineHeight: undefined },
  name: { color: COLORS.textPrimary, fontFamily: FONTS.heading, letterSpacing: -1 },
});
