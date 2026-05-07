import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';
import { formatPay } from '../lib/format';

/**
 * Banner shown after a roll, summarising landing outcome.
 * Tap to dismiss.
 */
export function RollResultStrip({ result, onClear }: { result: any; onClear: () => void }) {
  const last = result?.rolls?.[result.rolls.length - 1];
  if (!last) return null;
  const land = last.landing;

  let title = 'YOU LANDED';
  let subtitle = '';
  let tone = COLORS.textPrimary;

  if (land?.kind === 'PROPERTY') {
    title = `${land.symbol} — ${land.name}`;
    if (land.activated) {
      const paid = land.rent?.rent_paid;
      subtitle = paid
        ? `Paid ${formatPay(paid)} rent to ${land.rent.rent_split?.length || 0} owner(s)`
        : 'No rent due — you own most of it';
      tone = paid ? COLORS.accentLoss : COLORS.accentProfit;
    } else {
      subtitle = `Founder window — ${land.share_price_pay} PAY/share`;
      tone = COLORS.accentFounder;
    }
  } else if (land?.kind === 'EVENT') {
    title = land.card?.title || 'EVENT';
    subtitle = land.card?.desc || '';
    tone = (land.card?.delta ?? 0) >= 0 ? COLORS.accentProfit : COLORS.accentLoss;
  } else if (land?.kind === 'TAX') {
    title = 'TAX';
    subtitle = `−${land.loss_pay} PAY`;
    tone = COLORS.accentLoss;
  } else if (land?.kind === 'START') {
    title = 'START';
    subtitle = `+${land.bonus_pay} PAY`;
    tone = COLORS.accentProfit;
  } else if (land?.kind === 'QUARANTINE') {
    title = 'QUARANTINE';
    subtitle = 'Just visiting.';
  }

  return (
    <Pressable onPress={onClear} style={[styles.strip, { borderColor: tone + '88' }]}>
      <View style={styles.row}>
        <DiceFace n={last.dice?.[0]} />
        <DiceFace n={last.dice?.[1]} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: tone }]}>{title}</Text>
          <Text style={styles.sub}>{subtitle}</Text>
        </View>
        <Text style={styles.close}>×</Text>
      </View>
    </Pressable>
  );
}

function DiceFace({ n }: { n?: number }) {
  return (
    <View style={styles.diceFace}>
      <Text style={styles.diceFaceText}>{n ?? '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 0.5 },
  sub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11, marginTop: 2 },
  close: { color: COLORS.textMuted, fontSize: 24, paddingHorizontal: 8 },
  diceFace: {
    width: 36, height: 36, borderRadius: 6,
    backgroundColor: COLORS.bgElev,
    alignItems: 'center', justifyContent: 'center',
  },
  diceFaceText: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 18 },
});
