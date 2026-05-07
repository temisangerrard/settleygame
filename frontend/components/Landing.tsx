import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, TextInput, Image } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';
import { Button } from './Button';
import { useAuth } from '../lib/auth';

/**
 * Settley landing — light theme, "Master Digital Ownership" hero,
 * matches the existing repo's marketing voice.
 */
export function Landing() {
  const { devLogin } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [handle, setHandle] = useState('');
  const [busy, setBusy] = useState(false);

  if (showLogin) {
    return (
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.loginScroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>Settley.</Text>
          <Text style={styles.h1}>Welcome back</Text>
          <Text style={styles.sub}>Pick a handle to enter the game.</Text>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>HANDLE</Text>
            <TextInput
              testID="login-handle-input"
              style={styles.input}
              placeholder="alex.eth"
              placeholderTextColor={COLORS.textMuted}
              value={handle}
              onChangeText={setHandle}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Button
              testID="login-submit-btn"
              label={busy ? 'STARTING…' : 'START PLAYING'}
              disabled={!handle.trim() || busy}
              loading={busy}
              onPress={async () => {
                setBusy(true);
                try { await devLogin(handle); }
                catch (e) { console.warn(e); }
                finally { setBusy(false); }
              }}
            />
            <Text
              testID="login-back-btn"
              style={styles.backLink}
              onPress={() => setShowLogin(false)}
            >
              ← Back
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>Settley.</Text>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.pillBadge}>
          <Text style={styles.pillText}>A GAME FROM SETTLEY</Text>
        </View>
        <Text style={styles.heroTitle}>Master Digital Ownership</Text>
        <Text style={styles.heroBody}>
          Experience true digital ownership before you invest for real. Learn property
          tokenization, build investment confidence, and discover the future of ownership —
          all starting with $10,000 virtual money.
        </Text>
        <Button
          testID="get-started-btn"
          label="START PLAYING FREE"
          onPress={() => setShowLogin(true)}
          fullWidth={false}
          style={{ paddingHorizontal: 32 }}
        />
      </View>

      {/* Three cards */}
      <View style={styles.cardsRow}>
        <View style={styles.miniCard}>
          <Text style={styles.miniH}>The Challenge</Text>
          <Text style={styles.miniBody}>
            Million-dollar properties, $10K budget. Can you build an empire from small
            beginnings?
          </Text>
        </View>
        <View style={styles.miniCard}>
          <Text style={styles.miniH}>The Game</Text>
          <Text style={styles.miniBody}>
            Start with $10K virtual money. Learn by playing. Build confidence risk-free.
          </Text>
        </View>
        <View style={styles.miniCard}>
          <Text style={styles.miniH}>The Empire</Text>
          <Text style={styles.miniBody}>
            True digital ownership. Your choices, your empire. Ready when you are.
          </Text>
        </View>
      </View>

      {/* Pudding */}
      <View style={styles.pudding}>
        <Text style={styles.puddingH}>Taste the pudding before you buy the pie</Text>
        <Text style={styles.puddingBody}>
          This game is your gateway to understanding true digital ownership. When you're
          ready, <Text style={styles.link}>Settley.co</Text> offers the real thing.
        </Text>
      </View>

      {/* How */}
      <View style={styles.how}>
        <Text style={styles.howH}>How it works</Text>
        <Step n="1" title="Start with $10K" body="Begin with virtual money. No risk, all learning. Grow your portfolio through smart tokenized property investments." />
        <Step n="2" title="Buy Property Tokens" body="Purchase fractional ownership in high-value properties. Learn how tokenization makes million-dollar real estate accessible to everyone." />
        <Step n="3" title="Earn & Learn" body="Collect rent, trade tokens, and watch your portfolio grow. Refer friends to earn bonus money. Your game points might become something more…" />
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <Stat n="238+" label="Players building confidence" />
        <Stat n="$1.2M" label="In virtual property trades" />
        <Stat n="16" label="Tokenized dream properties" />
      </View>

      {/* CTA bottom */}
      <View style={styles.ctaBottom}>
        <Text style={styles.ctaH}>Ready to experience the future of ownership?</Text>
        <Text style={styles.ctaBody}>
          Join hundreds of players learning tokenization through gameplay. Start with $10,000
          virtual money and see how far you can go.
        </Text>
        <Button
          label="START YOUR JOURNEY FREE"
          onPress={() => setShowLogin(true)}
          fullWidth={false}
          style={{ paddingHorizontal: 32, marginTop: SPACING.md }}
        />
        <Text style={styles.fineprint}>No credit card required • Play instantly • Learn at your own pace</Text>
      </View>
    </ScrollView>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNum}><Text style={styles.stepNumText}>{n}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepBody}>{body}</Text>
      </View>
    </View>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statN}>{n}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgApp },
  scroll: { padding: SPACING.lg, paddingBottom: 80, gap: SPACING.xl },
  loginScroll: { padding: SPACING.xl, paddingTop: 80, gap: SPACING.lg },

  header: { alignItems: 'flex-start', marginTop: SPACING.lg },
  brand: { fontFamily: FONTS.heading, fontSize: 28, color: COLORS.primaryDeep, letterSpacing: -1 },

  hero: { alignItems: 'center', gap: SPACING.lg, paddingTop: SPACING.xl, paddingHorizontal: SPACING.sm },
  pillBadge: {
    backgroundColor: COLORS.bgSurface, borderColor: COLORS.borderStrong, borderWidth: 1,
    paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.pill,
  },
  pillText: { fontFamily: FONTS.headingSemi, fontSize: 10, color: COLORS.primary, letterSpacing: 2 },
  heroTitle: { fontFamily: FONTS.heading, fontSize: 36, color: COLORS.textPrimary, textAlign: 'center', letterSpacing: -1, lineHeight: 40 },
  heroBody: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22 },

  cardsRow: { gap: SPACING.md },
  miniCard: {
    backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.lg,
    borderColor: COLORS.border, borderWidth: 1,
    padding: SPACING.lg, gap: SPACING.sm,
  },
  miniH: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.textPrimary },
  miniBody: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },

  pudding: { backgroundColor: COLORS.bgSurface, padding: SPACING.lg, borderRadius: RADIUS.lg, borderColor: COLORS.borderStrong, borderWidth: 1, gap: SPACING.sm },
  puddingH: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.textPrimary, lineHeight: 26 },
  puddingBody: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
  link: { color: COLORS.primary, fontFamily: FONTS.headingSemi },

  how: { gap: SPACING.lg, paddingTop: SPACING.lg },
  howH: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  step: { flexDirection: 'row', gap: SPACING.md, alignItems: 'flex-start' },
  stepNum: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { color: '#fff', fontFamily: FONTS.heading, fontSize: 14 },
  stepTitle: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.textPrimary },
  stepBody: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginTop: 4 },

  stats: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.lg, paddingVertical: SPACING.lg, borderColor: COLORS.border, borderWidth: 1 },
  stat: { alignItems: 'center', gap: 4 },
  statN: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.primary },
  statLabel: { fontFamily: FONTS.body, fontSize: 10, color: COLORS.textMuted, textAlign: 'center' },

  ctaBottom: { alignItems: 'center', backgroundColor: COLORS.bgSurface, padding: SPACING.xl, borderRadius: RADIUS.lg, borderColor: COLORS.borderStrong, borderWidth: 1, gap: SPACING.md },
  ctaH: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.textPrimary, textAlign: 'center', lineHeight: 28 },
  ctaBody: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  fineprint: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.textMuted, marginTop: SPACING.sm },

  // Login
  h1: { fontFamily: FONTS.heading, fontSize: 28, color: COLORS.textPrimary },
  sub: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.textSecondary },
  card: { backgroundColor: COLORS.bgSurface, padding: SPACING.xl, borderRadius: RADIUS.lg, borderColor: COLORS.border, borderWidth: 1, gap: SPACING.md, marginTop: SPACING.lg },
  fieldLabel: { fontFamily: FONTS.headingSemi, fontSize: 10, color: COLORS.textMuted, letterSpacing: 2 },
  input: {
    fontFamily: FONTS.body, fontSize: 16, color: COLORS.textPrimary,
    borderColor: COLORS.borderStrong, borderWidth: 1, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, backgroundColor: COLORS.bgElev,
  },
  backLink: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.primary, textAlign: 'center', marginTop: SPACING.sm },
});
