import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, spacing } from '../theme/theme';
import AppButton from './AppButton';
import AppCard from './AppCard';

/**
 * Reusable student-friendly empty state card with icon badge, message,
 * and optional call-to-action button.
 */
export default function EmptyState({
  icon = '✨',
  title,
  message,
  actionTitle,
  onActionPress,
  variant = 'tintedPrimary',
  style,
}) {
  return (
    <AppCard variant={variant} style={[styles.card, style]}>
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>{icon}</Text>
      </View>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionTitle && onActionPress ? (
        <AppButton
          title={actionTitle}
          variant="primary"
          size="md"
          onPress={onActionPress}
          style={styles.button}
        />
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  iconText: {
    fontSize: fonts.size.xxl,
  },
  title: {
    ...fonts.presets.h3,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    ...fonts.presets.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  button: {
    minWidth: 180,
  },
});
