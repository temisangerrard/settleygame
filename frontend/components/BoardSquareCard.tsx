import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING, tierColor } from '../lib/theme';
import { formatPct, formatUSD } from '../lib/format';
import { Pawn } from './Pawn';
import type { BoardSquare, Pawn as PawnT } from '../lib/api';

type Props = {
  sq: BoardSquare;
  isMyPosition: boolean;
  otherPawns: PawnT[];
  onPress?: () => void;
};

/**
 * Single board square — vertical-stripe variant.
 * Renders either a property card or a non-property tile (start/event/tax/quarantine).
 */
export function BoardSquareCard({ sq, isMyPosition, otherPawns, onPress }: Props) {
  if (sq.type !== 'PROPERTY') {
    return (
      <View
        style={[styles.nonProp, isMyPosition && styles.mine]}
        testID={`square-${sq.pos}`}
      >
        <View style={styles.nonPropInner}>
          <Text style={styles.pos}>#{sq.pos}</Text>
          <Text style={styles.kind}>{nonPropTitle(sq.type)}</Text>
          <Text style={styles.sub}>{nonPropSub(sq.type)}</Text>
        </View>
        {isMyPosition && <Pawn isMe label="YOU" />}
        {otherPawns.map((p, i) => (
          <Pawn key={p.id} label={p.handle} isBot={p.is_bot} offset={i + (isMyPosition ? 1 : 0)} />
        ))}
      </View>
    );
  }

  const stripe = tierColor(sq.tier ?? 1);
  const change = sq.change_24h ?? 0;
  const heldPct = Math.min(100, ((sq.player_shares_held ?? 0) / 80) * 100);

  return (
    <Pressable
      onPress={onPress}
      style={[styles.prop, isMyPosition && styles.mine]}
      testID={`square-${sq.pos}`}
    >
      <View style={[styles.stripe, { backgroundColor: stripe }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.symbol}>{sq.symbol}</Text>
            <Text style={styles.name} numberOfLines={1}>{sq.name}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.priceUSD}>{formatUSD(sq.current_price_usd)}</Text>
            <Text
              style={[
                styles.chg,
                change >= 0 ? { color: COLORS.accentProfit } : { color: COLORS.accentLoss },
              ]}
            >
              {formatPct(change)}
            </Text>
          </View>
        </View>

        <View style={styles.midRow}>
          <View style={styles.track}>
            <View
              style={[
                styles.trackFill,
                {
                  width: `${heldPct}%`,
                  backgroundColor: sq.activated ? COLORS.accentProfit : COLORS.accentFounder,
                },
              ]}
            />
            <View style={[styles.trackMarker, { left: '25%' }]} />
          </View>
          <Text style={styles.shares}>{sq.player_shares_held ?? 0}/80</Text>
        </View>

        <View style={styles.bottomRow}>
          <Text
            style={[
              styles.badge,
              sq.activated ? { color: COLORS.accentProfit } : { color: COLORS.accentFounder },
            ]}
          >
            {sq.activated ? 'ACTIVATED' : sq.founder ? 'FOUNDER WINDOW' : 'EARLY'}
          </Text>
          <Text style={styles.perShare}>
            {(sq.share_price_pay ?? 0).toLocaleString('en-US')} PAY/share
          </Text>
        </View>
      </View>

      {isMyPosition && <Pawn isMe label="YOU" />}
      {otherPawns.map((p, i) => (
        <Pawn key={p.id} label={p.handle} isBot={p.is_bot} offset={i + (isMyPosition ? 1 : 0)} />
      ))}
    </Pressable>
  );
}

function nonPropTitle(t: BoardSquare['type']) {
  switch (t) {
    case 'START': return '◆ START';
    case 'EVENT': return '✦ EVENT';
    case 'TAX': return '⚠ TAX';
    case 'QUARANTINE': return '⏸ QUARANTINE';
    default: return String(t);
  }
}
function nonPropSub(t: BoardSquare['type']) {
  switch (t) {
    case 'START': return '+200 PAY on pass';
    case 'EVENT': return 'draw a card — good or bad';
    case 'TAX': return '−200 PAY';
    case 'QUARANTINE': return 'just visiting';
    default: return '';
  }
}

const styles = StyleSheet.create({
  nonProp: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderColor: COLORS.border,
    borderWidth: 1,
    padding: SPACING.lg,
    minHeight: 84,
    justifyContent: 'center',
  },
  nonPropInner: { gap: 4 },
  pos: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bodyBold,
    fontSize: 10,
    letterSpacing: 2,
  },
  kind: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.heading,
    fontSize: 16,
    letterSpacing: 1,
  },
  sub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12 },
  mine: { borderColor: COLORS.accentFounder, borderWidth: 2 },
  prop: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.lg,
    borderColor: COLORS.border,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
    minHeight: 124,
  },
  stripe: { width: 6 },
  body: { flex: 1, padding: SPACING.lg, gap: SPACING.sm },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  symbol: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 22, letterSpacing: -0.5 },
  name: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
  priceUSD: { color: COLORS.textPrimary, fontFamily: FONTS.bodyBold, fontSize: 16 },
  chg: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  midRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  track: {
    flex: 1, height: 4,
    backgroundColor: COLORS.bgElev,
    borderRadius: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  trackFill: { height: '100%' },
  trackMarker: { position: 'absolute', top: -2, width: 1, height: 8, backgroundColor: COLORS.textMuted },
  shares: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { fontFamily: FONTS.bodyBold, fontSize: 9, letterSpacing: 2 },
  perShare: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11 },
});
