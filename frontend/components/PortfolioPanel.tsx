import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING, tierColor } from '../lib/theme';
import { formatPay } from '../lib/format';
import { usePortfolio, type Holding } from '../hooks/usePortfolio';

export function PortfolioPanel() {
  const { data, loading, refresh } = usePortfolio();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  if (loading || !data) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.accentFounder} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 140 }}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={COLORS.textSecondary} onRefresh={onRefresh} />}
    >
      <Text style={styles.h}>PORTFOLIO</Text>

      <View style={styles.netCard}>
        <Text style={styles.netLabel}>NET WORTH</Text>
        <Text style={styles.netValue} testID="portfolio-net-worth">
          {formatPay(data.net_worth_pay)}
        </Text>
        <View style={styles.netSplit}>
          <View>
            <Text style={styles.subLabel}>CASH</Text>
            <Text style={styles.subValue}>{formatPay(data.pay_balance)}</Text>
          </View>
          <View>
            <Text style={styles.subLabel}>SHARES VALUE</Text>
            <Text style={styles.subValue}>{formatPay(data.total_holdings_value_pay)}</Text>
          </View>
        </View>
      </View>

      {data.holdings.length === 0 ? (
        <Text style={styles.empty}>No properties yet. Roll the dice and grab some shares.</Text>
      ) : (
        data.holdings.map((h) => <HoldingRow key={h.property_pos} h={h} />)
      )}
    </ScrollView>
  );
}

function HoldingRow({ h }: { h: Holding }) {
  return (
    <View style={styles.row}>
      <View style={[styles.stripe, { backgroundColor: tierColor(h.tier) }]} />
      <View style={{ flex: 1, padding: SPACING.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={styles.symbol}>{h.symbol}</Text>
            <Text style={styles.name}>{h.name}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.shares}>{h.shares} sh</Text>
            <Text style={[styles.pl, h.pl_pay >= 0 ? { color: COLORS.accentProfit } : { color: COLORS.accentLoss }]}>
              {h.pl_pay >= 0 ? '+' : ''}{Math.round(h.pl_pay).toLocaleString()} PAY
            </Text>
          </View>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.micro}>VALUE {formatPay(h.current_value_pay)}</Text>
          <Text style={styles.micro}>AVG {Math.round(h.avg_buy_pay).toLocaleString()}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  h: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 26, letterSpacing: -0.5 },
  netCard: {
    backgroundColor: COLORS.bgSurface, borderColor: COLORS.border, borderWidth: 1,
    borderRadius: RADIUS.lg, padding: SPACING.xl, marginVertical: SPACING.lg,
  },
  netLabel: { color: COLORS.textMuted, fontFamily: FONTS.bodyBold, fontSize: 10, letterSpacing: 2 },
  netValue: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 36, marginTop: 4, letterSpacing: -1 },
  netSplit: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.lg, gap: SPACING.lg },
  subLabel: { color: COLORS.textMuted, fontFamily: FONTS.bodyBold, fontSize: 9, letterSpacing: 2 },
  subValue: { color: COLORS.textSecondary, fontFamily: FONTS.bodyBold, fontSize: 14, marginTop: 2 },
  empty: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 13, fontStyle: 'italic', textAlign: 'center', padding: SPACING.xl },
  row: { flexDirection: 'row', backgroundColor: COLORS.bgSurface, borderRadius: RADIUS.lg, borderColor: COLORS.border, borderWidth: 1, marginBottom: SPACING.md, overflow: 'hidden' },
  stripe: { width: 6 },
  symbol: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 22, letterSpacing: -0.5 },
  name: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
  shares: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 16 },
  pl: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopColor: COLORS.border, borderTopWidth: 1 },
  micro: { color: COLORS.textMuted, fontFamily: FONTS.body, fontSize: 11 },
});
