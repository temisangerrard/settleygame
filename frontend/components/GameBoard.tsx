/**
 * Square Monopoly board for mobile.
 *
 * 28 spaces arranged around a square perimeter:
 *   bottom row (left → right): START + 7 spaces + JAIL  (positions 0..9)
 *   right column (bottom → top):   6 spaces            (positions 10..15)
 *   top row (right → left):        FREE PARKING + 6 spaces  (positions 16..22)
 *   left column (top → bottom):    5 spaces           (positions 23..27)
 * That's 10 + 6 + 7 + 5 = 28 perimeter tiles on an 8×8 grid.
 *
 * The size auto-scales to viewport width with a 8-cell-per-side grid.
 */
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Dimensions, RefreshControl, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, RADIUS, SPACING, tierColor, formatPay, formatPct } from '../lib/theme';
import { api, type BoardSquare, type Pawn as PawnT } from '../lib/api';
import { Button } from './Button';
import { PropertyModal } from './PropertyModal';
import type { BoardState } from '../hooks/useBoard';

const SIDE = 8;                        // 8 cells per row → 28 perimeter cells
const HORIZ_PADDING = 12;
const screenWidth = Dimensions.get('window').width;
const BOARD_SIZE = Math.min(screenWidth - HORIZ_PADDING * 2, 440);
const CELL = BOARD_SIZE / SIDE;

/**
 * Map a 0-based perimeter index (0..27) to an (x,y) cell on the SIDE×SIDE grid.
 * Walks clockwise from bottom-left corner.
 */
function getCellXY(pos: number): { col: number; row: number } {
  const max = SIDE - 1;
  // bottom row: pos 0..max → col = max - pos? No. Go LEFT to RIGHT visually so
  // pawn moves along the bottom from col=0 to col=max. Map pos 0 = bottom-left corner (START).
  if (pos <= max) {
    // bottom row
    return { col: pos, row: max };
  }
  if (pos <= max * 2) {
    // right column going up: pos max+1 → top of right column
    return { col: max, row: max - (pos - max) };
  }
  if (pos <= max * 3) {
    // top row going right→left
    return { col: max - (pos - max * 2), row: 0 };
  }
  // left column going down
  return { col: 0, row: pos - max * 3 };
}

export function GameBoard({
  board, refreshing, onRefresh, onAfterRoll, onAfterBuy,
}: {
  board: BoardState | null;
  refreshing: boolean;
  onRefresh: () => Promise<void> | void;
  onAfterRoll: () => Promise<void> | void;
  onAfterBuy: () => Promise<void> | void;
}) {
  const [rolling, setRolling] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [openPos, setOpenPos] = useState<number | null>(null);

  const me = board?.me;
  const myPos = me?.position ?? 0;
  const rollsLeft = Math.max(0, 10 - (me?.rolls_today ?? 0));

  const doRoll = async (auto: boolean) => {
    if (rolling || rollsLeft === 0) return;
    setRolling(true);
    try {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
      const res: any = await api.roll(auto);
      setLastResult(res);
      await onAfterRoll();
    } catch (e: any) {
      const msg = e?.message || 'roll failed';
      if (typeof window !== 'undefined' && window.alert) window.alert(msg);
      else Alert.alert('Roll failed', msg);
    } finally {
      setRolling(false);
    }
  };

  if (!board) return <View style={styles.center}><Text style={styles.muted}>Loading board…</Text></View>;

  const squares = board.squares.slice(0, 28);
  // Pad to 28 if backend has fewer:
  while (squares.length < 28) squares.push({ pos: squares.length, type: 'EVENT' as any });

  const lastDice = lastResult?.rolls?.[lastResult.rolls.length - 1];
  const openSquare = openPos != null ? squares.find((s) => s.pos === openPos) ?? null : null;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: HORIZ_PADDING, alignItems: 'center', paddingBottom: 80 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
      }
    >
      <View style={[styles.board, { width: BOARD_SIZE, height: BOARD_SIZE }]}>
        {squares.map((sq) => {
          const { col, row } = getCellXY(sq.pos);
          const left = col * CELL;
          const top = row * CELL;
          return (
            <Tile
              key={sq.pos}
              sq={sq}
              left={left}
              top={top}
              isMyPosition={sq.pos === myPos}
              onPress={() => sq.type === 'PROPERTY' && setOpenPos(sq.pos)}
            />
          );
        })}

        {/* Pawns */}
        {(board.pawns || []).map((p, idx) => {
          const { col, row } = getCellXY(p.position);
          const dotIdx = idx % 4;
          const ox = (dotIdx % 2) * 10 + 4;
          const oy = Math.floor(dotIdx / 2) * 10 + 4;
          return (
            <View
              key={p.id}
              style={[
                styles.pawn,
                {
                  left: col * CELL + ox,
                  top: row * CELL + oy,
                  backgroundColor: p.is_me ? COLORS.primary :
                    p.is_bot ? COLORS.textMuted : COLORS.accentGold,
                  borderColor: p.is_me ? COLORS.primaryDeep : '#fff',
                },
              ]}
            />
          );
        })}

        {/* Center area — dice + last roll */}
        <View style={[styles.center, { left: CELL, top: CELL, width: BOARD_SIZE - CELL * 2, height: BOARD_SIZE - CELL * 2 }]}>
          <View style={styles.brandRow}>
            <Text style={styles.brandText}>Settley.</Text>
          </View>
          <View style={styles.diceRow}>
            <DiceFace n={lastDice?.dice?.[0]} rolling={rolling} />
            <DiceFace n={lastDice?.dice?.[1]} rolling={rolling} />
          </View>
          {lastDice ? (
            <Text style={styles.rollLabel} numberOfLines={2}>
              {summarizeLanding(lastDice)}
            </Text>
          ) : (
            <Text style={styles.rollHint}>Roll the dice to begin.</Text>
          )}
          <Text style={styles.rollsLeft}>{rollsLeft}/10 rolls left</Text>
        </View>
      </View>

      {/* Roll buttons */}
      <View style={styles.controls}>
        <Button
          testID="dice-roll-btn"
          label={rolling ? 'ROLLING…' : 'ROLL DICE'}
          onPress={() => doRoll(false)}
          disabled={rolling || rollsLeft === 0}
          loading={rolling}
        />
        <Button
          testID="dice-roll-all-btn"
          label={`AUTO ${rollsLeft}`}
          onPress={() => doRoll(true)}
          disabled={rolling || rollsLeft === 0}
          variant="secondary"
          fullWidth={false}
          style={{ width: 110, paddingHorizontal: 0 }}
        />
      </View>

      <PropertyModal
        square={openSquare}
        onClose={() => setOpenPos(null)}
        onAfterBuy={onAfterBuy}
      />
    </ScrollView>
  );
}

function summarizeLanding(roll: any): string {
  const land = roll?.landing;
  if (!land) return '';
  if (land.kind === 'PROPERTY') {
    return `${land.symbol} — ${land.activated ? (land.rent?.rent_paid ? `paid ${formatPay(land.rent.rent_paid)} rent` : 'no rent') : 'founder window!'}`;
  }
  if (land.kind === 'EVENT') return land.card?.title || 'Event drawn';
  if (land.kind === 'TAX') return `Tax: -${formatPay(land.loss_pay)}`;
  if (land.kind === 'START') return `+${formatPay(land.bonus_pay)} (passed GO)`;
  if (land.kind === 'QUARANTINE') return 'Just visiting.';
  return '';
}

function DiceFace({ n, rolling }: { n?: number; rolling?: boolean }) {
  return (
    <View style={[styles.die, rolling && { opacity: 0.5 }]}>
      <Text style={styles.dieText}>{rolling ? '?' : (n ?? '?')}</Text>
    </View>
  );
}

function Tile({
  sq, left, top, isMyPosition, onPress,
}: {
  sq: BoardSquare;
  left: number;
  top: number;
  isMyPosition: boolean;
  onPress?: () => void;
}) {
  const isProperty = sq.type === 'PROPERTY';
  const bg = isProperty ? tierColor(sq.tier ?? 1) :
    sq.type === 'EVENT' ? COLORS.tileYellowPastel :
    sq.type === 'TAX' ? COLORS.tileRedPastel :
    sq.type === 'START' ? COLORS.tileGreenPastel :
    sq.type === 'QUARANTINE' ? COLORS.tileGrayPastel :
    COLORS.tileGrayPastel;

  const label = isProperty ? sq.symbol :
    sq.type === 'START' ? 'START' :
    sq.type === 'EVENT' ? '?' :
    sq.type === 'TAX' ? 'TAX' :
    sq.type === 'QUARANTINE' ? 'JAIL' : sq.type;

  return (
    <Pressable
      testID={`square-${sq.pos}`}
      onPress={onPress}
      style={[
        styles.tile,
        {
          width: CELL, height: CELL, left, top, backgroundColor: bg,
          borderWidth: isMyPosition ? 2.5 : 1,
          borderColor: isMyPosition ? COLORS.primary : COLORS.border,
        },
      ]}
    >
      <Text style={styles.tileLabel} numberOfLines={1}>{label}</Text>
      {isProperty && sq.share_price_pay != null && (
        <Text style={styles.tilePrice} numberOfLines={1}>
          ${(sq.share_price_pay / 100).toFixed(0)}
        </Text>
      )}
      {isProperty && sq.activated && <View style={styles.activatedDot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.bgApp,
    padding: SPACING.md, gap: SPACING.sm,
  },
  brandRow: { marginBottom: 4 },
  brandText: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.primaryDeep, letterSpacing: -0.5 },
  diceRow: { flexDirection: 'row', gap: 12, marginVertical: 8 },
  die: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    backgroundColor: '#fff', borderColor: COLORS.borderStrong, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  dieText: { fontFamily: FONTS.heading, fontSize: 28, color: COLORS.textPrimary },
  rollLabel: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 8 },
  rollHint: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textMuted, textAlign: 'center' },
  rollsLeft: { fontFamily: FONTS.headingSemi, fontSize: 11, color: COLORS.primary, marginTop: 4, letterSpacing: 1 },

  board: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.lg,
    borderColor: COLORS.borderStrong, borderWidth: 1.5,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginTop: SPACING.md,
  },
  tile: {
    position: 'absolute',
    alignItems: 'center', justifyContent: 'center',
    padding: 2,
  },
  tileLabel: { fontFamily: FONTS.headingSemi, fontSize: 9, color: COLORS.textPrimary, textAlign: 'center' },
  tilePrice: { fontFamily: FONTS.body, fontSize: 8, color: COLORS.textSecondary, marginTop: 1 },
  activatedDot: {
    position: 'absolute', top: 3, right: 3,
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: COLORS.profit,
  },
  pawn: {
    position: 'absolute',
    width: 10, height: 10, borderRadius: 5,
    borderWidth: 1.5,
  },
  controls: {
    flexDirection: 'row', gap: SPACING.md,
    marginTop: SPACING.lg,
    width: BOARD_SIZE,
  },
  muted: { color: COLORS.textMuted, fontFamily: FONTS.body },
});
