import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, ScrollView, Pressable, StyleSheet, Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, RADIUS, SPACING, tierColor } from '../lib/theme';
import { formatPay, formatPct, formatUSD } from '../lib/format';
import { api, type BoardSquare } from '../lib/api';
import { Button } from './Button';
import { StatCell } from './StatCell';

type Props = {
  square: BoardSquare | null;
  onClose: () => void;
  onAfterBuy: () => Promise<void> | void;
};

export function PropertyModal({ square, onClose, onAfterBuy }: Props) {
  const [coOwners, setCoOwners] = useState<any[]>([]);
  const [shares, setShares] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!square) return;
    setShares(1);
    api.coOwners(square.pos).then(setCoOwners).catch(() => setCoOwners([]));
  }, [square?.pos]);

  if (!square || square.type !== 'PROPERTY') return null;

  const stripe = tierColor(square.tier ?? 1);
  const max = 80 - (square.player_shares_held ?? 0);
  const totalCost = (square.share_price_pay ?? 0) * shares;

  const onConfirm = async () => {
    setBusy(true);
    try {
      await api.buyShare(square.pos, shares);
      try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
      await onAfterBuy();
      onClose();
    } catch (e: any) {
      const msg = e?.message || 'buy failed';
      if (typeof window !== 'undefined' && window.alert) window.alert(msg);
      else Alert.alert('Buy failed', msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.card}>
          <View style={[styles.accent, { backgroundColor: stripe }]} />

          <ScrollView contentContainerStyle={{ padding: SPACING.xl }}>
            <Text style={styles.symbol}>{square.symbol}</Text>
            <Text style={styles.name}>{square.name}</Text>

            <View style={styles.grid}>
              <StatCell label="VALUE" value={formatUSD(square.current_price_usd)} />
              <StatCell
                label="24H"
                value={formatPct(square.change_24h)}
                color={(square.change_24h ?? 0) >= 0 ? COLORS.accentProfit : COLORS.accentLoss}
              />
              <StatCell label="OWNED" value={`${square.player_shares_held ?? 0}/80`} />
              <StatCell
                label="STATE"
                value={square.activated ? 'ACTIVATED' : 'FOUNDER'}
                color={square.activated ? COLORS.accentProfit : COLORS.accentFounder}
              />
            </View>

            <Text style={styles.section}>BUY SHARES</Text>
            {!square.activated && (
              <Text style={styles.founderNote}>
                Founder window: 10% off until 25% activation. Push it past 20 shares to activate the property.
              </Text>
            )}

            <View style={styles.slider}>
              <Pressable
                testID="buy-shares-minus"
                onPress={() => setShares((s) => Math.max(1, s - 1))}
                style={styles.btnRound}
              >
                <Text style={styles.btnRoundLabel}>−</Text>
              </Pressable>
              <Text style={styles.sliderValue} testID="buy-shares-value">{shares}</Text>
              <Pressable
                testID="buy-shares-plus"
                onPress={() => setShares((s) => Math.min(max, s + 1))}
                style={styles.btnRound}
              >
                <Text style={styles.btnRoundLabel}>+</Text>
              </Pressable>
              <Pressable onPress={() => setShares(Math.min(max, 5))} style={styles.quick}>
                <Text style={styles.quickLabel}>5</Text>
              </Pressable>
              <Pressable onPress={() => setShares(Math.min(max, 10))} style={styles.quick}>
                <Text style={styles.quickLabel}>10</Text>
              </Pressable>
              <Pressable onPress={() => setShares(max)} style={styles.quick}>
                <Text style={styles.quickLabel}>MAX</Text>
              </Pressable>
            </View>

            <Text style={styles.totalLabel}>
              TOTAL <Text style={styles.totalValue}>{formatPay(totalCost)}</Text>
            </Text>
            <Button
              testID="buy-shares-confirm-btn"
              label={`BUY ${shares} SHARE${shares > 1 ? 'S' : ''}`}
              onPress={onConfirm}
              disabled={busy || max === 0}
              loading={busy}
              style={{ marginTop: SPACING.md }}
            />

            <Text style={[styles.section, { marginTop: SPACING.xl }]}>CO-OWNERS</Text>
            {coOwners.length === 0 ? (
              <Text style={styles.coEmpty}>No owners yet — be the founder.</Text>
            ) : (
              coOwners.map((co) => (
                <View key={co.player_id} style={styles.coRow}>
                  <Text style={[styles.coHandle, co.is_me && { color: COLORS.accentFounder }]}>
                    {co.is_bot ? '◌ ' : '◉ '}{co.handle}{co.is_me ? ' (YOU)' : ''}
                  </Text>
                  <Text style={styles.coShares}>{co.shares} sh</Text>
                </View>
              ))
            )}
          </ScrollView>

          <Pressable testID="modal-close-btn" onPress={onClose} style={styles.close}>
            <Text style={{ color: COLORS.textSecondary, fontSize: 24 }}>×</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: '85%', overflow: 'hidden',
  },
  accent: { height: 4 },
  symbol: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 32, letterSpacing: -1 },
  name: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 14, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.lg },
  section: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    letterSpacing: 2,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  founderNote: { color: COLORS.accentFounder, fontFamily: FONTS.body, fontSize: 12, marginBottom: SPACING.md },
  slider: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  btnRound: {
    width: 44, height: 44, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgElev,
    alignItems: 'center', justifyContent: 'center',
    borderColor: COLORS.border, borderWidth: 1,
  },
  btnRoundLabel: { color: COLORS.textPrimary, fontSize: 22, fontFamily: FONTS.heading },
  sliderValue: {
    color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 22,
    minWidth: 40, textAlign: 'center',
  },
  quick: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md, backgroundColor: COLORS.bgElev,
    borderColor: COLORS.border, borderWidth: 1,
  },
  quickLabel: { color: COLORS.textSecondary, fontFamily: FONTS.bodyBold, fontSize: 11, letterSpacing: 1 },
  totalLabel: {
    color: COLORS.textMuted, fontFamily: FONTS.bodyBold,
    fontSize: 11, letterSpacing: 2, marginTop: SPACING.lg,
  },
  totalValue: { color: COLORS.textPrimary, fontFamily: FONTS.heading, fontSize: 20 },
  coEmpty: { color: COLORS.textMuted, fontFamily: FONTS.body, fontSize: 12, fontStyle: 'italic' },
  coRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomColor: COLORS.border, borderBottomWidth: 1,
  },
  coHandle: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 13 },
  coShares: { color: COLORS.textSecondary, fontFamily: FONTS.bodyBold, fontSize: 13 },
  close: {
    position: 'absolute', top: 12, right: 12,
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.bgElev,
  },
});
