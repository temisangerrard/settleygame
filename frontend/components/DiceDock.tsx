import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button } from './Button';
import { RollResultStrip } from './RollResultStrip';
import { SPACING } from '../lib/theme';

type Props = {
  rollsLeft: number;
  rolling: boolean;
  lastResult: any;
  onClearResult: () => void;
  onRoll: () => void;
  onAutoRoll: () => void;
};

export function DiceDock({
  rollsLeft, rolling, lastResult, onClearResult, onRoll, onAutoRoll,
}: Props) {
  const disabled = rolling || rollsLeft === 0;
  return (
    <View style={styles.dock} pointerEvents="box-none">
      {lastResult ? <RollResultStrip result={lastResult} onClear={onClearResult} /> : null}
      <View style={styles.row}>
        <Button
          testID="dice-roll-btn"
          label={rolling ? 'ROLLING…' : `ROLL  ◇◇   ·   ${rollsLeft} left`}
          onPress={onRoll}
          disabled={disabled}
          loading={rolling}
        />
        <Button
          testID="dice-roll-all-btn"
          label={`AUTO ${rollsLeft}`}
          onPress={onAutoRoll}
          disabled={disabled}
          variant="secondary"
          fullWidth={false}
          style={{ width: 110, paddingHorizontal: 0 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  row: { flexDirection: 'row', gap: SPACING.md },
});
