import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { cards, colors, commonStyles, fonts, radii, spacing } from '../theme/theme';

const CARD_VARIANTS = {
  base: cards.base,
  elevated: cards.elevated,
  outlined: cards.outlined,
  tintedPrimary: cards.tintedPrimary,
  tintedMint: cards.tintedMint,
  tintedAmber: cards.tintedAmber,
  tintedCoral: cards.tintedCoral,
};

/**
 * Reusable themed card supporting tinted/elevated variants, optional header, badge, and press action.
 */
export default function AppCard({
  children,
  variant = 'base',
  title,
  subtitle,
  badge,
  badgeColor = colors.primary,
  badgeBg = colors.primaryLight,
  onPress,
  style,
  activeOpacity = 0.88,
  ...rest
}) {
  const cardVariantStyle = CARD_VARIANTS[variant] || cards.base;
  const hasHeader = Boolean(title || subtitle || badge);

  const content = (
    <>
      {hasHeader ? (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: badgeBg }]}>
              <Text style={[styles.badgeText, { color: badgeColor }]}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
      {children}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={activeOpacity}
        accessibilityRole="button"
        style={[cardVariantStyle, style]}
        {...rest}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[cardVariantStyle, style]} {...rest}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    ...commonStyles.rowBetween,
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...fonts.presets.h3,
  },
  subtitle: {
    ...fonts.presets.caption,
    marginTop: 2,
    color: colors.textSecondary,
  },
  badge: {
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
  },
});
