import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppLoader,
  FadeInView,
} from '../components';
import { useAuth } from '../context';
import { DIFFICULTY_LEVELS, SAMPLE_PROBLEMS } from '../data';
import {
  getHintProgressLabel,
  getHintsForProblem,
  getProgressStats,
  recordAnswerRevealed,
  recordHintUsed,
  revealNextHint,
  saveSolvedProblem,
  solveMathProblem,
} from '../services';
import { colors, fonts, layout, radii, spacing } from '../theme/theme';

function getDifficultyBadgeColors(difficulty) {
  if (difficulty === DIFFICULTY_LEVELS.HARD) {
    return { color: colors.secondary, bg: colors.secondaryLight };
  }
  if (difficulty === DIFFICULTY_LEVELS.MEDIUM) {
    return { color: colors.warning, bg: colors.accentLight };
  }
  return { color: colors.mint, bg: colors.mintLight };
}

/**
 * MathLens Step-by-Step Solution Screen
 * Displays the problem summary, optional hints, numbered solving steps
 * with formulas and simple explanations, and a highlighted final answer.
 */
export default function SolutionScreen({ navigation, route }) {
  const { user } = useAuth();
  const initialProblem = route?.params?.problem || SAMPLE_PROBLEMS[0];
  const correctedExpression = route?.params?.correctedExpression || '';

  const [solvedData, setSolvedData] = useState(
    initialProblem?.solutionSteps?.length > 0 && initialProblem?.finalAnswer
      ? initialProblem
      : null
  );
  const [isLoading, setIsLoading] = useState(!solvedData);
  const [errorMessage, setErrorMessage] = useState('');
  const [revealedHintsCount, setRevealedHintsCount] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [stats, setStats] = useState({ hintsUsed: 0, answersRevealed: 0 });

  const loadSolution = useCallback(async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const input = correctedExpression || initialProblem;
      const result = await solveMathProblem(input);
      if (!result.ok) {
        setErrorMessage(
          result.message || 'Unable to solve this problem right now.'
        );
        return;
      }

      setSolvedData({
        ...(result.problem || initialProblem),
        topic: result.topic,
        difficulty: result.difficulty,
        hints: result.hints,
        solutionSteps: result.solutionSteps,
        finalAnswer: result.finalAnswer,
      });
    } catch {
      setErrorMessage('Something went wrong while solving. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [correctedExpression, initialProblem]);

  useEffect(() => {
    if (!solvedData) {
      loadSolution();
    }
  }, [solvedData, loadSolution]);

  useEffect(() => {
    getProgressStats().then(setStats).catch(() => {});
  }, []);

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const activeProblem = solvedData || initialProblem;
  const hints = getHintsForProblem(activeProblem);
  const steps = activeProblem?.solutionSteps || [];
  const difficultyColors = getDifficultyBadgeColors(activeProblem?.difficulty);
  const hasMoreHints = revealedHintsCount < hints.length;

  const handleRevealNextHint = async () => {
    const nextState = revealNextHint(hints, revealedHintsCount);
    if (nextState.revealedCount > revealedHintsCount) {
      setRevealedHintsCount(nextState.revealedCount);
      try {
        const updated = await recordHintUsed();
        setStats(updated);
      } catch {
        // Non-blocking stats update
      }
    }
  };

  const handleRevealAnswer = async () => {
    if (showAnswer) return;
    setShowAnswer(true);
    try {
      const updated = await recordAnswerRevealed(
        activeProblem,
        revealedHintsCount
      );
      setStats(updated);
      await saveSolvedProblem(user?.id || 'guest', activeProblem);
    } catch {
      // Non-blocking stats update
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        variant="primary"
        title="Step-by-Step Solution"
        subtitle={activeProblem?.topic || 'MathLens Solver'}
        onBackPress={navigation?.goBack ? handleBack : undefined}
      />

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <AppLoader variant="card" message="Solving step by step..." />
        </View>
      ) : errorMessage ? (
        <View style={styles.loaderContainer}>
          <AppCard
            variant="tintedCoral"
            title="Could Not Solve"
            subtitle={errorMessage}
            badge="Error"
            badgeColor={colors.error}
            badgeBg={colors.surface}
          >
            <AppButton
              title="Try Again"
              variant="primary"
              size="md"
              onPress={loadSolution}
              style={styles.retryButton}
            />
          </AppCard>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Question Summary Card */}
          <AppCard variant="elevated" style={styles.questionCard}>
            <View style={styles.badgesRow}>
              <View style={[styles.pill, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.pillText, { color: colors.primary }]}>
                  {activeProblem?.topic || 'Algebra'}
                </Text>
              </View>
              <View style={[styles.pill, { backgroundColor: difficultyColors.bg }]}>
                <Text style={[styles.pillText, { color: difficultyColors.color }]}>
                  {activeProblem?.difficulty || DIFFICULTY_LEVELS.EASY}
                </Text>
              </View>
            </View>

            <Text style={styles.questionText}>
              {activeProblem?.question || activeProblem?.image?.preview}
            </Text>
          </AppCard>

          {/* Progressive Hints */}
          {hints.length > 0 ? (
            <AppCard
              variant="tintedPrimary"
              title="Progressive Hints"
              subtitle="Reveal one clue at a time before checking the answer"
              badge={getHintProgressLabel(revealedHintsCount, hints.length)}
              style={styles.hintsCard}
            >
              {hints.slice(0, revealedHintsCount).map((hint, idx) => (
                <View key={idx} style={styles.hintRow}>
                  <Text style={styles.hintBullet}>Clue {idx + 1}:</Text>
                  <Text style={styles.hintText}>{hint}</Text>
                </View>
              ))}

              {hasMoreHints ? (
                <AppButton
                  title={
                    revealedHintsCount === 0 ? 'Reveal Clue 1' : 'Reveal Next Clue'
                  }
                  variant="ghost"
                  size="sm"
                  onPress={handleRevealNextHint}
                  style={styles.hintButton}
                />
              ) : null}
            </AppCard>
          ) : null}

          {/* Numbered Solving Steps */}
          <Text style={styles.sectionTitle}>Solution Steps</Text>

          <View style={styles.stepsList}>
            {steps.map((step, index) => {
              const stepNum = step.stepNumber || index + 1;
              return (
                <FadeInView key={stepNum} delay={index * 60}>
                  <AppCard variant="base" style={styles.stepCard}>
                    <View style={styles.stepHeader}>
                      <View style={styles.stepBadge}>
                        <Text style={styles.stepBadgeText}>{stepNum}</Text>
                      </View>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                    </View>

                    {step.expression ? (
                      <View style={styles.formulaBox}>
                        <Text style={styles.formulaText}>{step.expression}</Text>
                      </View>
                    ) : null}

                    {step.explanation ? (
                      <Text style={styles.explanationText}>
                        {step.explanation}
                      </Text>
                    ) : null}
                  </AppCard>
                </FadeInView>
              );
            })}
          </View>

          {/* Highlighted Final Answer & Complete Explanation */}
          <AppCard
            variant="tintedMint"
            title="Final Answer"
            badge={showAnswer ? 'Revealed' : 'Hidden'}
            badgeColor={colors.mint}
            badgeBg={colors.surface}
            style={styles.finalAnswerCard}
          >
            {showAnswer ? (
              <View style={styles.answerRevealedContent}>
                <View style={styles.finalAnswerBox}>
                  <Text style={styles.finalAnswerText}>
                    {activeProblem?.finalAnswer}
                  </Text>
                </View>

                <View style={styles.explanationSummaryBox}>
                  <Text style={styles.explanationSummaryTitle}>
                    Complete Explanation
                  </Text>
                  {steps.length > 0 ? (
                    steps.map((step, index) => (
                      <Text key={index} style={styles.summaryStepText}>
                        {index + 1}. {step.title}: {step.explanation || step.expression}
                      </Text>
                    ))
                  ) : (
                    <Text style={styles.summaryStepText}>
                      Follow the steps above carefully to arrive at {activeProblem?.finalAnswer}.
                    </Text>
                  )}
                </View>

                <View style={styles.trackingRow}>
                  <View style={styles.trackingPill}>
                    <Text style={styles.trackingText}>
                      Hints used here: {revealedHintsCount}
                    </Text>
                  </View>
                  <View style={styles.trackingPill}>
                    <Text style={styles.trackingText}>
                      Total hints: {stats.hintsUsed} · Revealed: {stats.answersRevealed}
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.revealPrompt}>
                <Text style={styles.revealHintText}>
                  Try solving with the clues first, or reveal the answer with a full explanation.
                </Text>
                <AppButton
                  title="Reveal Final Answer"
                  variant="secondary"
                  size="md"
                  onPress={handleRevealAnswer}
                />
              </View>
            )}
          </AppCard>

          {/* Footer Navigation */}
          <View style={styles.footerActions}>
            <AppButton
              title="Scan Another Problem"
              variant="primary"
              size="lg"
              onPress={() => navigation?.navigate?.('ScanProblems')}
            />
            <AppButton
              title="Back to Dashboard"
              variant="outline"
              size="md"
              onPress={() => navigation?.navigate?.('Dashboard')}
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  retryButton: {
    marginTop: spacing.sm,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    ...layout.centeredContent,
  },
  questionCard: {
    padding: spacing.lg,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  pill: {
    paddingVertical: spacing.xxs + 1,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
  },
  pillText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
  },
  questionText: {
    ...fonts.presets.h2,
    lineHeight: 30,
  },
  hintsCard: {
    padding: spacing.md,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  hintBullet: {
    color: colors.primary,
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
  },
  hintText: {
    ...fonts.presets.body,
    flex: 1,
    color: colors.textSecondary,
  },
  hintButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...fonts.presets.h3,
    marginTop: spacing.xs,
  },
  stepsList: {
    gap: spacing.sm,
  },
  stepCard: {
    padding: spacing.md,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  stepBadge: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    color: colors.textInverse,
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
  },
  stepTitle: {
    ...fonts.presets.h3,
    fontSize: fonts.size.md,
    flex: 1,
  },
  formulaBox: {
    backgroundColor: colors.surfaceAlt,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    borderRadius: radii.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  formulaText: {
    fontFamily: fonts.family.mono,
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
  },
  explanationText: {
    ...fonts.presets.body,
    color: colors.textSecondary,
  },
  finalAnswerCard: {
    marginTop: spacing.xs,
  },
  finalAnswerBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.mint,
  },
  finalAnswerText: {
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.extrabold,
    color: colors.mint,
    textAlign: 'center',
  },
  answerRevealedContent: {
    gap: spacing.sm,
  },
  explanationSummaryBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  explanationSummaryTitle: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  summaryStepText: {
    ...fonts.presets.body,
    fontSize: fonts.size.sm,
    color: colors.textSecondary,
  },
  trackingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  trackingPill: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
  },
  trackingText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.semibold,
    color: colors.textSecondary,
  },
  revealPrompt: {
    gap: spacing.sm,
  },
  revealHintText: {
    ...fonts.presets.body,
    fontSize: fonts.size.sm,
    color: colors.textSecondary,
  },
  footerActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
