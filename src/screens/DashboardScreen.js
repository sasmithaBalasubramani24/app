import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppButton, AppCard, AppHeader } from '../components';
import { colors, fonts, radii, spacing } from '../theme/theme';

const SUBJECTS = [
  {
    name: 'Algebra',
    progress: '12 / 16 lessons',
    symbol: 'x²',
    theme: colors.subjects.math,
  },
  {
    name: 'Geometry',
    progress: '8 / 12 lessons',
    symbol: '△',
    theme: colors.subjects.science,
  },
  {
    name: 'Calculus',
    progress: '5 / 14 lessons',
    symbol: '∫',
    theme: colors.subjects.arts,
  },
  {
    name: 'Statistics',
    progress: '9 / 10 lessons',
    symbol: 'σ',
    theme: colors.subjects.tech,
  },
];

/**
 * MathLens Dashboard Screen showing student greeting, daily streak,
 * quick actions, and subject cards.
 */
export default function DashboardScreen({ navigation, route, onLogout }) {
  const userName = route?.params?.userName || 'Student';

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
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>Hi, {userName}!</Text>
          <Text style={styles.greetingSubtitle}>
            Ready to solve something new today?
          </Text>
        </View>

        <AppCard
          variant="tintedAmber"
          title="Daily Streak"
          subtitle="Keep solving to maintain your momentum"
          badge="5 Days"
          badgeColor={colors.warning}
          badgeBg={colors.surface}
          style={styles.streakCard}
        >
          <View style={styles.quickActionsRow}>
            <AppButton
              title="Snap Problem"
              variant="primary"
              size="md"
              style={styles.quickButton}
              onPress={() => {}}
            />
            <AppButton
              title="Practice Quiz"
              variant="secondary"
              size="md"
              style={styles.quickButton}
              onPress={() => {}}
            />
          </View>
        </AppCard>

        <Text style={styles.sectionTitle}>Your Subjects</Text>

        <View style={styles.subjectsGrid}>
          {SUBJECTS.map((subject) => (
            <AppCard
              key={subject.name}
              variant="base"
              style={styles.subjectCard}
              onPress={() => {}}
            >
              <View
                style={[
                  styles.subjectIcon,
                  { backgroundColor: subject.theme.bg },
                ]}
              >
                <Text
                  style={[
                    styles.subjectSymbol,
                    { color: subject.theme.main },
                  ]}
                >
                  {subject.symbol}
                </Text>
              </View>
              <Text style={styles.subjectName}>{subject.name}</Text>
              <Text style={styles.subjectProgress}>{subject.progress}</Text>
            </AppCard>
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
  greetingSection: {
    marginBottom: spacing.md,
  },
  greetingTitle: {
    ...fonts.presets.h1,
  },
  greetingSubtitle: {
    ...fonts.presets.subtitle,
    marginTop: 2,
  },
  streakCard: {
    marginBottom: spacing.lg,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  quickButton: {
    flex: 1,
  },
  sectionTitle: {
    ...fonts.presets.h3,
    marginBottom: spacing.sm,
  },
  subjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  subjectCard: {
    width: '48%',
    padding: spacing.md,
  },
  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  subjectSymbol: {
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.extrabold,
  },
  subjectName: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
  },
  subjectProgress: {
    ...fonts.presets.caption,
    marginTop: 2,
  },
});
