import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton, AppCard, AppHeader, AppLoader } from '../components';
import { DIFFICULTY_LEVELS, SAMPLE_PROBLEMS } from '../data';
import {
  getHintProgressLabel,
  getHintsForProblem,
  revealNextHint,
  solveMathProblem,
} from '../services';
import { colors, fonts, radii, spacing } from '../theme/theme';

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

  const handleRevealNextHint = () => {
    const nextState = revealNextHint(hints, revealedHintsCount);
    setRevealedHintsCount(nextState.revealedCount);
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
                <AppCard key={stepNum} variant="base" style={styles.stepCard}>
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
              );
            })}
          </View>

          {/* Highlighted Final Answer */}
          <AppCard
            variant="tintedMint"
            title="Final Answer"
            badge={showAnswer ? 'Solved' : 'Hidden'}
            badgeColor={colors.mint}
            badgeBg={colors.surface}
            style={styles.finalAnswerCard}
          >
            {showAnswer ? (
              <View style={styles.finalAnswerBox}>
                <Text style={styles.finalAnswerText}>
                  {activeProblem?.finalAnswer}
                </Text>
              </View>
            ) : (
              <AppButton
                title="Reveal Final Answer"
                variant="secondary"
                size="md"
                onPress={() => setShowAnswer(true)}
              />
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
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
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
  footerActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
