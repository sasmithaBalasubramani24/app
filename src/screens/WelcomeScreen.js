import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton, AppCard, FadeInView } from '../components';
import { colors, fonts, layout, radii, shadows, spacing } from '../theme/theme';

const HIGHLIGHTS = [
  {
    symbol: '📷',
    title: 'Snap & Solve',
    description: 'Scan any math problem in seconds',
    variant: 'tintedPrimary',
    badgeBg: colors.primary,
  },
  {
    symbol: '🧩',
    title: 'Clear Steps',
    description: 'Understand the why behind every line',
    variant: 'tintedMint',
    badgeBg: colors.mint,
  },
  {
    symbol: '🏆',
    title: 'Daily Streaks',
    description: 'Build confidence one quiz at a time',
    variant: 'tintedAmber',
    badgeBg: colors.accent,
  },
];

/**
 * MathLens Welcome Screen with custom emblem logo, tagline, highlights,
 * and Login / Register actions.
 */
export default function WelcomeScreen({
  navigation,
  onLoginPress,
  onRegisterPress,
}) {
  const handleLogin = () => {
    if (onLoginPress) {
      onLoginPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Login');
    }
  };

  const handleRegister = () => {
    if (onRegisterPress) {
      onRegisterPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Register');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Decorative floating math badges */}
        <View style={styles.decorRow}>
          <View style={[styles.mathPill, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.mathSymbol, { color: colors.primary }]}>π</Text>
          </View>
          <View style={[styles.mathPill, { backgroundColor: colors.secondaryLight }]}>
            <Text style={[styles.mathSymbol, { color: colors.secondary }]}>∑</Text>
          </View>
          <View style={[styles.mathPill, { backgroundColor: colors.mintLight }]}>
            <Text style={[styles.mathSymbol, { color: colors.mint }]}>√x</Text>
          </View>
          <View style={[styles.mathPill, { backgroundColor: colors.accentLight }]}>
            <Text style={[styles.mathSymbol, { color: colors.warning }]}>÷</Text>
          </View>
        </View>

        {/* Brand Logo & Tagline */}
        <FadeInView delay={40} style={styles.heroSection}>
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>
              <Text style={styles.logoGlyph}>√π</Text>
            </View>
            <View style={styles.lensHandle} />
          </View>

          <Text style={styles.brandName}>
            Math<Text style={styles.brandAccent}>Lens</Text>
          </Text>

          <View style={styles.taglinePill}>
            <Text style={styles.tagline}>learn maths step by step</Text>
          </View>

          <Text style={styles.heroDescription}>
            Your colourful study companion for algebra, geometry, calculus, and
            everyday homework.
          </Text>
        </FadeInView>

        {/* Feature Highlights */}
        <FadeInView delay={140} style={styles.highlightsContainer}>
          {HIGHLIGHTS.map((item) => (
            <AppCard
              key={item.title}
              variant={item.variant}
              style={styles.highlightCard}
            >
              <View style={styles.highlightRow}>
                <View
                  style={[
                    styles.highlightIconBox,
                    { backgroundColor: item.badgeBg },
                  ]}
                >
                  <Text style={styles.highlightEmoji}>{item.symbol}</Text>
                </View>
                <View style={styles.highlightTextBox}>
                  <Text style={styles.highlightTitle}>{item.title}</Text>
                  <Text style={styles.highlightDesc}>{item.description}</Text>
                </View>
              </View>
            </AppCard>
          ))}
        </FadeInView>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <AppButton
            title="Login"
            variant="primary"
            size="lg"
            onPress={handleLogin}
            style={styles.actionButton}
          />
          <AppButton
            title="Register"
            variant="outline"
            size="lg"
            onPress={handleRegister}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    ...layout.centeredContent,
  },
  decorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  mathPill: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  mathSymbol: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.extrabold,
  },
  heroSection: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  logoOuter: {
    width: 96,
    height: 96,
    borderRadius: radii.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    position: 'relative',
    ...shadows.primaryGlow,
  },
  logoInner: {
    width: 68,
    height: 68,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 4,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlyph: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.extrabold,
    color: colors.primary,
  },
  lensHandle: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 18,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.secondary,
    transform: [{ rotate: '45deg' }],
  },
  brandName: {
    fontSize: fonts.size.hero,
    fontWeight: fonts.weight.extrabold,
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  brandAccent: {
    color: colors.primary,
  },
  taglinePill: {
    marginTop: spacing.xs,
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  tagline: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
    letterSpacing: 0.3,
  },
  heroDescription: {
    ...fonts.presets.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  highlightsContainer: {
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  highlightCard: {
    padding: spacing.sm + 2,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  highlightIconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightEmoji: {
    fontSize: fonts.size.lg,
  },
  highlightTextBox: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
  },
  highlightDesc: {
    fontSize: fonts.size.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  actionsContainer: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    width: '100%',
  },
});
