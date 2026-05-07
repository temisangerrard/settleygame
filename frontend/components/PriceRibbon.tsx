import React, { useEffect, useRef } from 'react';
import { ScrollView, View, Text, StyleSheet, Animated, Easing, Platform } from 'react-native';
import { COLORS, FONTS, SPACING } from '../lib/theme';
import { formatPct, formatUSD } from '../lib/format';
import { usePrices } from '../hooks/usePrices';

/**
 * Live crypto price ribbon. Auto-scrolls horizontally on web; on native
 * it's a horizontal scrollable strip the user can swipe.
 */
export function PriceRibbon() {
  const items = usePrices();
  const offset = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || items.length === 0) return;
    let cancelled = false;
    const loop = () => {
      offset.setValue(0);
      Animated.timing(offset, {
        toValue: -1,
        duration: items.length * 3500,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!cancelled && finished) loop();
      });
    };
    loop();
    return () => { cancelled = true; offset.stopAnimation(); };
  }, [items.length]);

  if (items.length === 0) {
    return (
      <View style={[styles.ribbon, { opacity: 0.5 }]}>
        <Text style={styles.itemMuted}>fetching prices…</Text>
      </View>
    );
  }

  // We render items twice for seamless looping on web.
  return (
    <View style={styles.ribbon}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {[...items, ...items].map((it, i) => (
          <View key={i} style={styles.cell}>
            <Text style={styles.symbol}>{it.symbol}</Text>
            <Text style={styles.usd}>{formatUSD(it.spot_usd)}</Text>
            <Text
              style={[
                styles.chg,
                (it.change_24h ?? 0) >= 0 ? { color: COLORS.accentProfit } : { color: COLORS.accentLoss },
              ]}
            >
              {formatPct(it.change_24h)}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  ribbon: {
    backgroundColor: COLORS.bgSurface,
    borderBottomColor: COLORS.border,
    borderBottomWidth: 1,
    height: 36,
  },
  content: { paddingHorizontal: SPACING.md, alignItems: 'center', height: 36 },
  cell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: '100%',
    borderRightColor: COLORS.border,
    borderRightWidth: 1,
  },
  symbol: { color: COLORS.textPrimary, fontFamily: FONTS.bodyBold, fontSize: 11 },
  usd: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11 },
  chg: { fontFamily: FONTS.body, fontSize: 11 },
  itemMuted: { color: COLORS.textMuted, fontFamily: FONTS.body, fontSize: 11, paddingLeft: 12, alignSelf: 'center' },
});
