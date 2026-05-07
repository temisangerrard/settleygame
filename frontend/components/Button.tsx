import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SPACING } from '../lib/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: ViewStyle;
  testID?: string;
  fullWidth?: boolean;
};

export function Button({
  label, onPress, loading, disabled, variant = 'primary', style, testID, fullWidth = true,
}: Props) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isGhost = variant === 'ghost';
  const dim = disabled || loading;

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={dim}
      activeOpacity={0.85}
      style={[
        styles.base,
        fullWidth ? styles.full : null,
        isGhost && styles.ghost,
        isDanger && styles.danger,
        variant === 'secondary' && styles.secondary,
        dim && styles.dim,
        style,
      ]}
    >
      {isPrimary && (
        <LinearGradient
          colors={['#FF8500', '#FF3333']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#000' : COLORS.textPrimary} />
      ) : (
        <Text
          style={[
            styles.label,
            isPrimary && styles.labelPrimary,
            isDanger && styles.labelDanger,
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    minHeight: 52,
  },
  full: { alignSelf: 'stretch' },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: COLORS.borderStrong,
    borderWidth: 1,
  },
  secondary: {
    backgroundColor: COLORS.bgElev,
    borderColor: COLORS.borderStrong,
    borderWidth: 1,
  },
  danger: {
    backgroundColor: 'transparent',
    borderColor: COLORS.accentLoss,
    borderWidth: 1,
  },
  dim: { opacity: 0.4 },
  label: {
    fontFamily: FONTS.heading,
    fontSize: 13,
    letterSpacing: 2,
    color: COLORS.textPrimary,
  },
  labelPrimary: { color: '#000' },
  labelDanger: { color: COLORS.accentLoss },
});
