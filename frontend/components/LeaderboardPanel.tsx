import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';
import { formatPay } from '../lib/format';
import { useLeaderboard, type LeaderRow } from '../hooks/useLeaderboard';

export function LeaderboardPanel() {
  const { rows, refresh } = useLeaderboard();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 140 }}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={COLORS.textSecondary} onRefresh={onRefresh} />}
    >
      <Text style={styles.h}>LEADERBOARD</Text>
      <Text style={styles.sub}>Net worth = cash + shares at current market.</Text>
      {rows.map((r) => <Row key={r.player_id} r={r} />)}
    </ScrollView>
  );
}

function Row({ r }: { r: LeaderRow }) {
  return (
    <View style={[styles.row, r.is_me && styles.rowMe]} testID={`lb-row-${r.rank}`}>
      <Text style={[
        styles.rank,
        r.rank === 1 && { color: COLORS.tier5 },
        r.rank === 2 && { color: COLORS.tier4 },
        r.rank === 3 && { color: COLORS.tier3 },
      ]}>#{r.rank}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.handle, r.is_me && { color: COLORS.accentFounder }]}>
          {r.is_bot ? '◌ ' : '◉ '}{r.handle}{r.is_me ? '  (YOU)' : ''}
        </Text>
        <Text style={styles.detail}>
          {formatPay(r.pay_balance)} cash · {formatPay(r.holdings_value_pay)} shares
        </Text>
      </View>
      <Text style={styles.net}>{formatPay(r.net_worth_pay)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 26, letterSpacing: -0.5 },
  sub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, marginBottom: SPACING.lg },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    padding: SPACING.lg, backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md, borderColor: COLORS.border, borderWidth: 1,
    marginBottom: SPACING.sm,
  },
  rowMe: { borderColor: COLORS.accentFounder, borderWidth: 1.5 },
  rank: { color: COLORS.textSecondary, fontFamily: FONTS.heading, fontSize: 16, width: 36 },
  handle: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 14 },
  detail: { color: COLORS.textMuted, fontFamily: FONTS.body, fontSize: 10, marginTop: 2 },
  net: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 14 },
});
