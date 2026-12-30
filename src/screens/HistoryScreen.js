import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppLoader,
  EmptyState,
  FadeInView,
} from '../components';
import { useAuth } from '../context';
import { getUserHistory, toggleBookmarkProblem } from '../services';
import { colors, fonts, layout, radii, spacing } from '../theme/theme';

function formatSolvedDate(isoString) {
  if (!isoString) return 'Recently';
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}

/**
 * MathLens Learning History Screen
 * Displays user-specific solved problems, dates, topics, saved solutions,
 * and bookmark filtering.
 */
export default function HistoryScreen({ navigation }) {
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const loadHistory = useCallback(async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const items = await getUserHistory(userId);
      setHistory(items);
    } catch {
      setErrorMessage('Could not load your learning history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleToggleBookmark = async (problemId) => {
    const updated = await toggleBookmarkProblem(userId, problemId);
    setHistory(updated);
  };

  const handleOpenSolution = (item) => {
    if (navigation?.navigate) {
      navigation.navigate('Solution', { problem: item });
    }
  };

  const visibleItems = useMemo(() => {
    if (!showBookmarksOnly) return history;
    return history.filter((item) => item.bookmarked);
  }, [history, showBookmarksOnly]);

  const bookmarkCount = useMemo(
    () => history.filter((item) => item.bookmarked).length,
    [history]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        variant="primary"
        title="Learning History"
        subtitle={`${history.length} saved solutions`}
        onBackPress={navigation?.goBack ? () => navigation.goBack() : undefined}
      />

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          onPress={() => setShowBookmarksOnly(false)}
          style={[
            styles.filterTab,
            !showBookmarksOnly && styles.filterTabActive,
          ]}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.filterTabText,
              !showBookmarksOnly && styles.filterTabTextActive,
            ]}
          >
            All ({history.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowBookmarksOnly(true)}
          style={[
            styles.filterTab,
            showBookmarksOnly && styles.filterTabActive,
          ]}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.filterTabText,
              showBookmarksOnly && styles.filterTabTextActive,
            ]}
          >
            ★ Bookmarked ({bookmarkCount})
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centerBox}>
          <AppLoader variant="card" message="Loading your history..." />
        </View>
      ) : errorMessage ? (
        <View style={styles.centerBox}>
          <EmptyState
            icon="⚠️"
            variant="tintedCoral"
            title="Unable to Load History"
            message={errorMessage}
            actionTitle="Try Again"
            onActionPress={loadHistory}
          />
        </View>
      ) : visibleItems.length === 0 ? (
        <View style={styles.centerBox}>
          <EmptyState
            icon={showBookmarksOnly ? '⭐' : '📚'}
            title={
              showBookmarksOnly
                ? 'No Bookmarks Yet'
                : 'No Solved Problems Yet'
            }
            message={
              showBookmarksOnly
                ? 'Tap the star on any solved problem to bookmark it for quick review.'
                : 'Scan and solve a math problem to save its steps and answer here.'
            }
            actionTitle={!showBookmarksOnly ? 'Scan a Problem' : undefined}
            onActionPress={
              !showBookmarksOnly
                ? () => navigation?.navigate?.('ScanProblems')
                : undefined
            }
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {visibleItems.map((item, index) => (
            <FadeInView key={item.id} delay={index * 50}>
              <AppCard
                variant="base"
                title={item.question}
                subtitle={`${item.topic} · ${formatSolvedDate(item.solvedAt)}`}
                badge={item.difficulty || 'Easy'}
                onPress={() => handleOpenSolution(item)}
                style={styles.historyCard}
              >
                {item.finalAnswer ? (
                  <View style={styles.answerPill}>
                    <Text style={styles.answerText}>
                      Answer: {item.finalAnswer}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    onPress={() => handleToggleBookmark(item.id)}
                    style={[
                      styles.bookmarkButton,
                      item.bookmarked && styles.bookmarkButtonActive,
                    ]}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.bookmarkText,
                        item.bookmarked && styles.bookmarkTextActive,
                      ]}
                    >
                      {item.bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.openLink}>View Steps →</Text>
                </View>
              </AppCard>
            </FadeInView>
          ))}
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  filterTab: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterTabText: {
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.bold,
    color: colors.textSecondary,
  },
  filterTabTextActive: {
    color: colors.textInverse,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  emptyButton: {
    marginTop: spacing.xs,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    ...layout.centeredContent,
  },
  historyCard: {
    padding: spacing.md,
  },
  answerPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.mintLight,
    paddingVertical: spacing.xxs + 1,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
    marginBottom: spacing.sm,
  },
  answerText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.mint,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  bookmarkButton: {
    paddingVertical: spacing.xxs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
  },
  bookmarkButtonActive: {
    backgroundColor: colors.accentLight,
  },
  bookmarkText: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.textSecondary,
  },
  bookmarkTextActive: {
    color: colors.warning,
  },
  openLink: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.primary,
  },
});
