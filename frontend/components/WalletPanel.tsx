import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';
import { formatPay, truncAddress } from '../lib/format';
import { Button } from './Button';
import type { Player } from '../lib/api';

const HOW: { k: string; v: string }[] = [
  { k: '10 ROLLS / DAY', v: "Auto-execute at end of day. Don't sleep on them." },
  { k: 'FRACTIONAL OWNERSHIP', v: 'Each property has 80 player shares. Buy as little as 1.' },
  { k: 'FOUNDER WINDOW', v: 'Pre-25% activation: 10% off + activation bonus to whoever flips it.' },
  { k: 'RENT', v: '0.5% of value flows from lander to co-owners pro-rata. No caps.' },
  { k: 'BANKRUPTCY', v: "Can't pay rent? Cheapest shares auto-liquidate. Out of shares = exit." },
  { k: 'WALLET ROADMAP', v: 'Privy embedded Base wallets land in the next milestone (EAS native dev build). Web SDK has Metro incompatibilities; native SDK is the right path for real wallets.' },
];

export function WalletPanel({
  player,
  privyEnabled,
  onLogout,
}: {
  player: Player | null;
  privyEnabled: boolean;
  onLogout: () => void;
}) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 140 }}>
      <Text style={styles.h}>WALLET</Text>

      <View style={styles.card}>
        <Field label="HANDLE" value={player?.handle ?? '—'} />
        <Field label="EMAIL" value={player?.email ?? '—'} />
        <Field label="BASE WALLET" value={truncAddress(player?.wallet_address) || (privyEnabled ? 'creating…' : 'dev mode')} mono />
        <Field label="PAY BALANCE" value={formatPay(player?.pay_balance ?? 0)} color={COLORS.accentFounder} />
      </View>

      <Text style={[styles.h, { marginTop: SPACING.xxl, fontSize: 18 }]}>HOW IT WORKS</Text>
      {HOW.map((it) => (
        <View key={it.k} style={styles.howItem}>
          <Text style={styles.howK}>{it.k}</Text>
          <Text style={styles.howV}>{it.v}</Text>
        </View>
      ))}

      <Button
        testID="logout-btn"
        label="SIGN OUT"
        onPress={onLogout}
        variant="danger"
        style={{ marginTop: SPACING.xl }}
      />
    </ScrollView>
  );
}

function Field({ label, value, mono, color }: { label: string; value: string; mono?: boolean; color?: string }) {
  return (
    <View style={{ marginBottom: SPACING.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={[styles.fieldValue, mono && { fontSize: 12 }, color ? { color } : null]} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 26, letterSpacing: -0.5 },
  card: {
    backgroundColor: COLORS.bgSurface, borderColor: COLORS.border, borderWidth: 1,
    borderRadius: RADIUS.lg, padding: SPACING.xl, marginTop: SPACING.lg,
  },
  fieldLabel: { color: COLORS.textMuted, fontFamily: FONTS.bodyBold, fontSize: 9, letterSpacing: 2 },
  fieldValue: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 14, marginTop: 4 },
  howItem: { paddingVertical: SPACING.md, borderBottomColor: COLORS.border, borderBottomWidth: 1 },
  howK: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 0.5 },
  howV: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, marginTop: 4, lineHeight: 18 },
});
