import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';
import { Brand } from './Brand';
import { Button } from './Button';
import { StatCell } from './StatCell';
import { useAuth } from '../lib/auth';

const FACTS: { l: string; v: string; c?: string }[] = [
  { l: 'STARTING $', v: '100 USDT' },
  { l: 'STARTING PAY', v: '10,000' },
  { l: 'DAILY ROLLS', v: '10' },
  { l: 'STAKES', v: 'REAL', c: '#FF3333' },
];

/** Login + brand intro screen, shown when no authenticated player. */
export function Landing() {
  const { devLogin, privyEnabled } = useAuth();
  const [handle, setHandle] = useState('');
  const [busy, setBusy] = useState(false);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandStack}>
          <Brand size="lg" />
          <Text style={styles.tag}>Tokenize the board.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Enter the arena</Text>
          <Text style={styles.sub}>
            {privyEnabled
              ? 'Sign in with email or passkey. An embedded Base wallet will be provisioned for you.'
              : 'Pick a handle to play. Add Privy keys later to enable embedded wallets.'}
          </Text>

          {!privyEnabled && (
            <>
              <Text style={styles.fieldLabel}>HANDLE</Text>
              <TextInput
                testID="login-handle-input"
                style={styles.input}
                placeholder="degen.eth"
                placeholderTextColor={COLORS.textMuted}
                value={handle}
                onChangeText={setHandle}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Button
                testID="login-submit-btn"
                label={busy ? 'JOINING…' : 'JOIN BOARD'}
                disabled={!handle.trim() || busy}
                loading={busy}
                onPress={async () => {
                  setBusy(true);
                  try { await devLogin(handle); }
                  catch (e) { console.warn(e); }
                  finally { setBusy(false); }
                }}
              />
            </>
          )}

          <View style={styles.factRow}>
            {FACTS.map((f) => (
              <StatCell key={f.l} label={f.l} value={f.v} color={f.c} />
            ))}
          </View>
        </View>

        <Text style={styles.legal}>
          You can lose what you put in. No loss caps, no resets. Closed alpha — invited players only.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgApp },
  scroll: {
    padding: SPACING.xl, paddingTop: 80, paddingBottom: 60,
    gap: SPACING.xxl, minHeight: '100%',
  },
  brandStack: { alignItems: 'center', gap: SPACING.sm },
  tag: { color: COLORS.textSecondary, fontFamily: FONTS.body, letterSpacing: 1 },
  card: {
    backgroundColor: COLORS.bgSurface, borderColor: COLORS.border, borderWidth: 1,
    borderRadius: RADIUS.lg, padding: SPACING.xl, gap: SPACING.md,
  },
  heading: { color: COLORS.textPrimary, fontSize: 22, fontFamily: FONTS.heading },
  sub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 13, lineHeight: 18 },
  fieldLabel: {
    color: COLORS.textMuted, fontSize: 11,
    fontFamily: FONTS.bodyBold, letterSpacing: 2, marginTop: SPACING.md,
  },
  input: {
    color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 16,
    borderColor: COLORS.borderStrong, borderWidth: 1, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgElev,
  },
  factRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.lg,
  },
  legal: {
    color: COLORS.textMuted, fontFamily: FONTS.body,
    fontSize: 11, textAlign: 'center', lineHeight: 16,
  },
});
