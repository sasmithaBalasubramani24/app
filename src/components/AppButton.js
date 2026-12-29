import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { buttons, colors, spacing } from '../theme/theme';

const VARIANT_STYLES = {
  primary: buttons.primary,
  secondary: buttons.secondary,
  accent: buttons.accent,
  outline: buttons.outline,
  ghost: buttons.ghost,
  pill: buttons.pill,
};

const TEXT_VARIANT_STYLES = {
  primary: buttons.text.primary,
  secondary: buttons.text.primary,
  accent: buttons.text.dark,
  outline: buttons.text.outline,
  ghost: buttons.text.ghost,
  pill: buttons.text.primary,
};

/**
 * Reusable themed button supporting multiple variants, sizes, icons, and loading state.
 */
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  leftIcon = null,
  rightIcon = null,
  style,
  textStyle,
  activeOpacity = 0.82,
  ...rest
}) {
  const isDisabled = disabled || loading;
  const containerVariant = VARIANT_STYLES[variant] || buttons.primary;
  const sizeStyle = buttons.sizes[size] || buttons.sizes.md;
  const labelVariant = TEXT_VARIANT_STYLES[variant] || buttons.text.primary;
  const spinnerColor =
    variant === 'outline' || variant === 'ghost'
      ? colors.primary
      : variant === 'accent'
        ? colors.textPrimary
        : colors.textInverse;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={activeOpacity}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        containerVariant,
        sizeStyle,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
          {title ? (
            <Text style={[labelVariant, textStyle]} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: spacing.xs,
  },
  iconRight: {
    marginLeft: spacing.xs,
  },
  disabled: {
    opacity: 0.55,
  },
});
