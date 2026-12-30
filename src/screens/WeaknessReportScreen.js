import React, { useMemo } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton, AppCard, AppHeader } from '../components';
import { useProgress } from '../context';
import { DIFFICULTY_LEVELS } from '../data';
import { getSimilarPracticeQuestions } from '../services';
import { colors, fonts, radii, spacing } from '../theme/theme';

const WEAK_TOPIC_THRESHOLD = 70;

function getAccuracyColor(pct) {
  if (pct >= 75) return colors.mint;
  if (pct >= 50) return colors.warning;
  return colors.secondary;
}

/**
 * MathLens Weakness Report Screen
 * Displays overall accuracy stats, topic-wise bar charts, identified weak topics,
 * and personalised practice suggestions based on actual student results.
 */
export default function WeaknessReportScreen({
  navigation,
  onStartPractice,
}) {
  const {
    attempted,
    correct,
    incorrect,
    accuracy,
    hintsUsed,
    topicBreakdown,
  } = useProgress();

  const topicStats = useMemo(() => {
    return Object.entries(topicBreakdown || {})
      .map(([topic, stats]) => {
        const total = Number(stats?.attempted) || 0;
        const right = Number(stats?.correct) || 0;
        const wrong = Number(stats?.incorrect) || 0;
        const pct = total > 0 ? Math.round((right / total) * 100) : 0;
        return {
          topic,
          attempted: total,
          correct: right,
          incorrect: wrong,
          accuracy: pct,
        };
      })
      .filter((item) => item.attempted > 0)
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [topicBreakdown]);

  const weakTopics = useMemo(
    () => topicStats.filter((item) => item.accuracy < WEAK_TOPIC_THRESHOLD),
    [topicStats]
  );

  const primaryFocusTopic =
    weakTopics[0]?.topic || topicStats[0]?.topic || 'Algebra';

  const suggestedQuestions = useMemo(() => {
    if (topicStats.length === 0) return [];
    const targetDifficulty =
      weakTopics[0]?.accuracy < 40
        ? DIFFICULTY_LEVELS.EASY
        : DIFFICULTY_LEVELS.MEDIUM;
    return getSimilarPracticeQuestions(primaryFocusTopic, targetDifficulty, 3);
  }, [topicStats.length, weakTopics, primaryFocusTopic]);

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handlePracticeQuestion = (question) => {
    if (onStartPractice) {
      onStartPractice(question);
      return;
    }
    if (navigation?.navigate) {
      try {
        navigation.navigate('Solution', { problem: question });
      } catch {
        // Screen not registered
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        variant="primary"
        title="My Progress"
        subtitle="Accuracy & weakness report"
        onBackPress={navigation?.goBack ? handleBack : undefined}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall Summary */}
        <AppCard
          variant="elevated"
          title="Performance Summary"
          subtitle="Based on your recorded practice attempts"
          badge={`${accuracy}% Accuracy`}
          badgeColor={getAccuracyColor(accuracy)}
          badgeBg={colors.surfaceAlt}
        >
          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {attempted}
              </Text>
              <Text style={styles.statLabel}>Attempted</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.mintLight }]}>
              <Text style={[styles.statValue, { color: colors.mint }]}>
                {correct}
              </Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.secondaryLight }]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>
                {incorrect}
              </Text>
              <Text style={styles.statLabel}>Incorrect</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.accentLight }]}>
              <Text style={[styles.statValue, { color: colors.warning }]}>
                {hintsUsed}
              </Text>
              <Text style={styles.statLabel}>Hints</Text>
            </View>
          </View>
        </AppCard>

        {topicStats.length === 0 ? (
          <AppCard
            variant="tintedPrimary"
            title="No Practice Data Yet"
            subtitle="Complete a few practice questions or scan a problem to see your topic-wise accuracy chart and personalised tips."
            badge="Get Started"
          >
            <AppButton
              title="Scan a Problem"
              variant="primary"
              size="md"
              onPress={() => navigation?.navigate?.('ScanProblems')}
              style={styles.emptyAction}
            />
          </AppCard>
        ) : (
          <>
            {/* Topic-Wise Accuracy Bar Chart */}
            <AppCard
              variant="base"
              title="Topic-Wise Accuracy"
              subtitle="Percentage of correct answers by topic"
              badge={`${topicStats.length} Topics`}
            >
              <View style={styles.chartList}>
                {topicStats.map((item) => {
                  const barColor = getAccuracyColor(item.accuracy);
                  return (
                    <View key={item.topic} style={styles.chartRow}>
                      <View style={styles.chartHeader}>
                        <Text style={styles.chartTopic}>{item.topic}</Text>
                        <Text style={[styles.chartPct, { color: barColor }]}>
                          {item.accuracy}% ({item.correct}/{item.attempted})
                        </Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            {
                              width: `${Math.max(item.accuracy, 4)}%`,
                              backgroundColor: barColor,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </AppCard>

            {/* Weak Topics */}
            <AppCard
              variant={weakTopics.length > 0 ? 'tintedCoral' : 'tintedMint'}
              title={
                weakTopics.length > 0
                  ? 'Weak Topics to Focus On'
                  : 'All Topics Looking Strong!'
              }
              subtitle={
                weakTopics.length > 0
                  ? `Topics below ${WEAK_TOPIC_THRESHOLD}% accuracy`
                  : 'Keep practising to maintain your mastery'
              }
              badge={weakTopics.length > 0 ? `${weakTopics.length} Weak` : 'Great'}
              badgeColor={weakTopics.length > 0 ? colors.secondary : colors.mint}
              badgeBg={colors.surface}
            >
              {weakTopics.length > 0 ? (
                <View style={styles.weakList}>
                  {weakTopics.map((item) => (
                    <View key={item.topic} style={styles.weakItem}>
                      <View>
                        <Text style={styles.weakTopicName}>{item.topic}</Text>
                        <Text style={styles.weakTopicMeta}>
                          {item.incorrect} missed out of {item.attempted} attempts
                        </Text>
                      </View>
                      <View style={styles.weakBadge}>
                        <Text style={styles.weakBadgeText}>{item.accuracy}%</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </AppCard>

            {/* Personalised Practice Suggestions */}
            <Text style={styles.sectionTitle}>
              Recommended Practice ({primaryFocusTopic})
            </Text>

            <View style={styles.suggestionsList}>
              {suggestedQuestions.map((q) => (
                <AppCard
                  key={q.id}
                  variant="tintedPrimary"
                  title={q.topic}
                  subtitle={q.question}
                  badge={q.difficulty}
                  onPress={() => handlePracticeQuestion(q)}
                >
                  <Text style={styles.suggestionAction}>
                    Practise this problem →
                  </Text>
                </AppCard>
              ))}
            </View>
          </>
        )}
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
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  statBox: {
    flex: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
  },
  statValue: {
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.extrabold,
  },
  statLabel: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.semibold,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyAction: {
    marginTop: spacing.xs,
  },
  chartList: {
    gap: spacing.sm,
  },
  chartRow: {
    gap: spacing.xxs + 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartTopic: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
  },
  chartPct: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
  },
  barTrack: {
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  weakList: {
    gap: spacing.xs,
  },
  weakItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radii.md,
  },
  weakTopicName: {
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
  },
  weakTopicMeta: {
    fontSize: fonts.size.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  weakBadge: {
    backgroundColor: colors.secondaryLight,
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
  },
  weakBadgeText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.extrabold,
    color: colors.secondary,
  },
  sectionTitle: {
    ...fonts.presets.h3,
    marginTop: spacing.xs,
  },
  suggestionsList: {
    gap: spacing.sm,
  },
  suggestionAction: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
  },
});
