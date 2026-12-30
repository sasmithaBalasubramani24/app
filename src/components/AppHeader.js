import React from 'react';
import {
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, fonts, radii, shadows, spacing } from '../theme/theme';

/**
 * Reusable themed screen header with optional back button, subtitle, and right action slot.
 */
export default function AppHeader({
  title,
  subtitle,
  onBackPress,
  leftAction = null,
  rightAction = null,
  variant = 'default',
  style,
}) {
  const isPrimary = variant === 'primary';
  const isTransparent = variant === 'transparent';

  return (
    <View
      style={[
        styles.container,
        isPrimary && styles.primaryContainer,
        isTransparent && styles.transparentContainer,
        style,
      ]}
    >
      <StatusBar
        barStyle={isPrimary ? 'light-content' : 'dark-content'}
        backgroundColor={isPrimary ? colors.primary : colors.surface}
      />
      <View style={styles.sideSlot}>
        {leftAction ? (
          leftAction
        ) : onBackPress ? (
          <TouchableOpacity
            onPress={onBackPress}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[styles.backButton, isPrimary && styles.primaryBackButton]}
          >
            <Text
              style={[
                styles.backArrow,
                isPrimary && styles.primaryText,
              ]}
            >
              ←
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.titleContainer}>
        <Text
          numberOfLines={1}
          style={[styles.title, isPrimary && styles.primaryText]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={[styles.subtitle, isPrimary && styles.primarySubtitle]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={[styles.sideSlot, styles.rightSlot]}>{rightAction}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight || 0) + spacing.sm
        : spacing.sm + 2,
    paddingBottom: spacing.sm + 2,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
  },
  primaryContainer: {
    backgroundColor: colors.primary,
    borderBottomWidth: 0,
  },
  transparentContainer: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  sideSlot: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  rightSlot: {
    alignItems: 'flex-end',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBackButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  backArrow: {
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  title: {
    ...fonts.presets.h3,
    textAlign: 'center',
  },
  subtitle: {
    ...fonts.presets.caption,
    marginTop: 2,
    textAlign: 'center',
  },
  primaryText: {
    color: colors.textInverse,
  },
  primarySubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
  },
});
