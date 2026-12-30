import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppCard, AppHeader, FadeInView } from '../components';
import { colors, fonts, layout, radii, spacing } from '../theme/theme';

const FEATURE_CARDS = [
  {
    key: 'scan',
    title: 'Scan Problems',
    subtitle: 'Snap any equation for step-by-step help',
    badge: 'Camera',
    icon: '📷',
    variant: 'tintedPrimary',
    badgeColor: colors.primary,
    badgeBg: colors.surface,
    iconBg: colors.primary,
    route: 'ScanProblems',
  },
  {
    key: 'practice',
    title: 'Practice Maths',
    subtitle: 'Solve fun quizzes tailored to your level',
    badge: 'Quiz',
    icon: '🧩',
    variant: 'tintedMint',
    badgeColor: colors.mint,
    badgeBg: colors.surface,
    iconBg: colors.mint,
    route: 'PracticeMaths',
  },
  {
    key: 'history',
    title: 'Learning History',
    subtitle: 'Revisit your solved problems and notes',
    badge: 'Saved',
    icon: '📚',
    variant: 'tintedCoral',
    badgeColor: colors.secondary,
    badgeBg: colors.surface,
    iconBg: colors.secondary,
    route: 'LearningHistory',
  },
  {
    key: 'progress',
    title: 'My Progress',
    subtitle: 'Track streaks, accuracy & topic mastery',
    badge: 'Stats',
    icon: '🏆',
    variant: 'tintedAmber',
    badgeColor: colors.warning,
    badgeBg: colors.surface,
    iconBg: colors.accent,
    route: 'MyProgress',
  },
];

function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatTodayDate(date = new Date()) {
  try {
    return date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return date.toDateString();
  }
}

/**
 * MathLens Student Dashboard with personalized greeting, current date,
 * and four colourful feature cards: Scan Problems, Practice Maths,
 * Learning History, and My Progress.
 */
export default function DashboardScreen({
  navigation,
  route,
  onLogout,
  onFeaturePress,
}) {
  const userName = route?.params?.userName || 'Student';
  const now = new Date();
  const greeting = getTimeGreeting(now);
  const formattedDate = formatTodayDate(now);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else if (navigation?.reset) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      });
    } else if (navigation?.navigate) {
      navigation.navigate('Welcome');
    }
  };

  const handleFeaturePress = (feature) => {
    if (onFeaturePress) {
      onFeaturePress(feature.key, feature);
    } else if (navigation?.navigate) {
      try {
        navigation.navigate(feature.route);
      } catch {
        // Screen not registered yet
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        variant="primary"
        title="MathLens"
        subtitle="learn maths step by step"
        rightAction={
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutPill}
            accessibilityRole="button"
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Student Greeting & Date */}
        <FadeInView delay={30}>
          <AppCard variant="elevated" style={styles.greetingCard}>
            <View style={styles.datePill}>
              <Text style={styles.dateText}>{formattedDate}</Text>
            </View>
            <Text style={styles.greetingTitle}>
              {greeting}, {userName}!
            </Text>
            <Text style={styles.greetingSubtitle}>
              Ready to tackle today&apos;s math goals step by step?
            </Text>
          </AppCard>
        </FadeInView>

        {/* Feature Cards */}
        <Text style={styles.sectionTitle}>Explore</Text>

        <View style={styles.featuresList}>
          {FEATURE_CARDS.map((feature, index) => (
            <FadeInView key={feature.key} delay={80 + index * 60}>
              <AppCard
                variant={feature.variant}
                title={feature.title}
                subtitle={feature.subtitle}
                badge={feature.badge}
                badgeColor={feature.badgeColor}
                badgeBg={feature.badgeBg}
                onPress={() => handleFeaturePress(feature)}
                style={styles.featureCard}
              >
                <View style={styles.featureFooter}>
                  <View
                    style={[
                      styles.featureIconBox,
                      { backgroundColor: feature.iconBg },
                    ]}
                  >
                    <Text style={styles.featureEmoji}>{feature.icon}</Text>
                  </View>
                  <Text
                    style={[styles.featureAction, { color: feature.badgeColor }]}
                  >
                    Open →
                  </Text>
                </View>
              </AppCard>
            </FadeInView>
          ))}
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
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    ...layout.centeredContent,
  },
  logoutPill: {
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoutText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.textInverse,
  },
  greetingCard: {
    marginBottom: spacing.lg,
  },
  datePill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingVertical: spacing.xxs + 1,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
  },
  greetingTitle: {
    ...fonts.presets.h1,
  },
  greetingSubtitle: {
    ...fonts.presets.subtitle,
    fontSize: fonts.size.sm,
    marginTop: spacing.xxs,
  },
  sectionTitle: {
    ...fonts.presets.h3,
    marginBottom: spacing.sm,
  },
  featuresList: {
    gap: spacing.md,
  },
  featureCard: {
    padding: spacing.md,
  },
  featureFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  featureIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureEmoji: {
    fontSize: fonts.size.lg,
  },
  featureAction: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
  },
});
