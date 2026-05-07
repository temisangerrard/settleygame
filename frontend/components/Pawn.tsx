import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../lib/theme';

export function Pawn({
  label, isMe, isBot, offset = 0,
}: {
  label: string;
  isMe?: boolean;
  isBot?: boolean;
  offset?: number;
}) {
  return (
    <View style={[styles.pawn, { top: 8 + offset * 26 }]}>
      <View
        style={[
          styles.dot,
          isMe ? { backgroundColor: COLORS.accentFounder } :
          isBot ? { backgroundColor: COLORS.textMuted } :
          { backgroundColor: COLORS.tier4 },
        ]}
      />
      <Text style={[styles.label, isMe && { color: COLORS.accentFounder }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pawn: {
    position: 'absolute',
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    maxWidth: 100,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { color: COLORS.textSecondary, fontFamily: FONTS.bodyBold, fontSize: 9 },
});
