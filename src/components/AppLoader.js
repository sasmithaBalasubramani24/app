import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { cards, colors, fonts, spacing } from '../theme/theme';

/**
 * Reusable themed loading indicator supporting inline, card, and fullscreen overlay variants.
 */
export default function AppLoader({
  size = 'large',
  color = colors.primary,
  message = 'Loading...',
  variant = 'inline',
  style,
}) {
  if (variant === 'fullscreen') {
    return (
      <View style={[styles.fullscreen, style]} accessibilityRole="progressbar">
        <View style={styles.cardBox}>
          <ActivityIndicator size={size} color={color} />
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>
      </View>
    );
  }

  if (variant === 'card') {
    return (
      <View style={[styles.cardBox, style]} accessibilityRole="progressbar">
        <ActivityIndicator size={size} color={color} />
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    );
  }

  return (
    <View style={[styles.inline, style]} accessibilityRole="progressbar">
      <ActivityIndicator size={size} color={color} />
      {message ? <Text style={styles.inlineMessage}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  inlineMessage: {
    ...fonts.presets.subtitle,
    fontSize: fonts.size.sm,
  },
  cardBox: {
    ...cards.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  fullscreen: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(30, 41, 59, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    zIndex: 999,
  },
  message: {
    ...fonts.presets.subtitle,
    textAlign: 'center',
  },
});
