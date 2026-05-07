import React, { useCallback, useRef, useState } from 'react';
import { View, FlatList, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING } from '../lib/theme';
import { api, type BoardSquare, type Pawn as PawnT } from '../lib/api';
import { BoardSquareCard } from './BoardSquareCard';
import { DiceDock } from './DiceDock';
import { PropertyModal } from './PropertyModal';
import type { BoardState } from '../hooks/useBoard';

type Props = {
  board: BoardState | null;
  refreshing: boolean;
  onRefresh: () => Promise<void> | void;
  onAfterRoll: () => Promise<void> | void;
  onAfterBuy: () => Promise<void> | void;
};

export function GameBoard({ board, refreshing, onRefresh, onAfterRoll, onAfterBuy }: Props) {
  const [rolling, setRolling] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [openPos, setOpenPos] = useState<number | null>(null);
  const listRef = useRef<FlatList<BoardSquare>>(null);

  const me = board?.me;
  const myPos = me?.position ?? 0;
  const rollsLeft = Math.max(0, 10 - (me?.rolls_today ?? 0));

  const doRoll = useCallback(
    async (auto: boolean) => {
      if (rolling) return;
      setRolling(true);
      try {
        try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
        const res: any = await api.roll(auto);
        setLastResult(res);
        const last = res.rolls?.[res.rolls.length - 1];
        if (last?.new_position != null && listRef.current) {
          listRef.current.scrollToIndex({
            index: last.new_position,
            animated: true,
            viewPosition: 0.4,
          });
        }
        await onAfterRoll();
      } catch (e: any) {
        const msg = e?.message || 'roll failed';
        if (typeof window !== 'undefined' && window.alert) window.alert(msg);
        else Alert.alert('Roll failed', msg);
      } finally {
        setRolling(false);
      }
    },
    [rolling, onAfterRoll]
  );

  if (!board) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.accentFounder} />
      </View>
    );
  }

  const openSquare = openPos != null ? board.squares.find((s) => s.pos === openPos) ?? null : null;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={listRef}
        data={board.squares}
        keyExtractor={(s) => String(s.pos)}
        renderItem={({ item }) => (
          <BoardSquareCard
            sq={item}
            isMyPosition={item.pos === myPos}
            otherPawns={(board.pawns || []).filter(
              (p: PawnT) => p.position === item.pos && !p.is_me
            )}
            onPress={() => item.type === 'PROPERTY' && setOpenPos(item.pos)}
          />
        )}
        contentContainerStyle={{
          paddingHorizontal: SPACING.lg,
          paddingTop: SPACING.md,
          paddingBottom: 200,
        }}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
        onScrollToIndexFailed={() => {}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.textSecondary}
          />
        }
      />
      <DiceDock
        rollsLeft={rollsLeft}
        rolling={rolling}
        lastResult={lastResult}
        onClearResult={() => setLastResult(null)}
        onRoll={() => doRoll(false)}
        onAutoRoll={() => doRoll(true)}
      />
      <PropertyModal
        square={openSquare}
        onClose={() => setOpenPos(null)}
        onAfterBuy={onAfterBuy}
      />
    </View>
  );
}
