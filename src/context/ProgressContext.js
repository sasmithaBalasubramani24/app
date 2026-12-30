import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_STORAGE_KEY = '@mathlens/progress_context';

const INITIAL_PROGRESS = {
  attempted: 0,
  correct: 0,
  incorrect: 0,
  topicsPractised: [],
  topicBreakdown: {},
  hintsUsed: 0,
  answersRevealed: 0,
  history: [],
};

const ProgressContext = createContext(null);

/**
 * ProgressProvider tracks attempted, correct, and incorrect questions,
 * topics practised, hints used, and answers revealed with AsyncStorage persistence.
 */
export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(INITIAL_PROGRESS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      try {
        const raw = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          setProgress({
            attempted: Number(parsed?.attempted) || 0,
            correct: Number(parsed?.correct) || 0,
            incorrect: Number(parsed?.incorrect) || 0,
            topicsPractised: Array.isArray(parsed?.topicsPractised)
              ? parsed.topicsPractised
              : [],
            topicBreakdown: parsed?.topicBreakdown || {},
            hintsUsed: Number(parsed?.hintsUsed) || 0,
            answersRevealed: Number(parsed?.answersRevealed) || 0,
            history: Array.isArray(parsed?.history) ? parsed.history : [],
          });
        }
      } catch {
        // Ignore corrupted progress data and use defaults
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const persistProgress = useCallback(async (nextState) => {
    setProgress(nextState);
    try {
      await AsyncStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(nextState)
      );
    } catch {
      // Non-blocking persistence error
    }
  }, []);

  const recordAttempt = useCallback(
    async ({ topic = 'Algebra', isCorrect = false, question = '' }) => {
      setProgress((prev) => {
        const nextTopics = prev.topicsPractised.includes(topic)
          ? prev.topicsPractised
          : [...prev.topicsPractised, topic];

        const prevTopicStats = prev.topicBreakdown[topic] || {
          attempted: 0,
          correct: 0,
          incorrect: 0,
        };

        const nextTopicStats = {
          attempted: prevTopicStats.attempted + 1,
          correct: prevTopicStats.correct + (isCorrect ? 1 : 0),
          incorrect: prevTopicStats.incorrect + (isCorrect ? 0 : 1),
        };

        const entry = {
          id: `attempt-${Date.now()}`,
          type: 'practice',
          question,
          topic,
          isCorrect,
          timestamp: new Date().toISOString(),
        };

        const nextState = {
          ...prev,
          attempted: prev.attempted + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
          incorrect: prev.incorrect + (isCorrect ? 0 : 1),
          topicsPractised: nextTopics,
          topicBreakdown: {
            ...prev.topicBreakdown,
            [topic]: nextTopicStats,
          },
          history: [entry, ...prev.history].slice(0, 50),
        };

        AsyncStorage.setItem(
          PROGRESS_STORAGE_KEY,
          JSON.stringify(nextState)
        ).catch(() => {});

        return nextState;
      });
    },
    []
  );

  const recordHint = useCallback(async (count = 1) => {
    setProgress((prev) => {
      const nextState = {
        ...prev,
        hintsUsed: prev.hintsUsed + count,
      };
      AsyncStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(nextState)
      ).catch(() => {});
      return nextState;
    });
  }, []);

  const recordAnswerReveal = useCallback(
    async (problem, hintsUsedForProblem = 0) => {
      const topic = problem?.topic || 'Algebra';
      setProgress((prev) => {
        const nextTopics = prev.topicsPractised.includes(topic)
          ? prev.topicsPractised
          : [...prev.topicsPractised, topic];

        const entry = {
          id: problem?.id || `reveal-${Date.now()}`,
          type: 'solution',
          question: problem?.question || problem?.image?.preview || 'Math Problem',
          topic,
          difficulty: problem?.difficulty || 'Easy',
          finalAnswer: problem?.finalAnswer || '',
          hintsUsed: hintsUsedForProblem,
          timestamp: new Date().toISOString(),
        };

        const nextState = {
          ...prev,
          answersRevealed: prev.answersRevealed + 1,
          topicsPractised: nextTopics,
          history: [entry, ...prev.history].slice(0, 50),
        };

        AsyncStorage.setItem(
          PROGRESS_STORAGE_KEY,
          JSON.stringify(nextState)
        ).catch(() => {});

        return nextState;
      });
    },
    []
  );

  const resetProgress = useCallback(async () => {
    await persistProgress(INITIAL_PROGRESS);
  }, [persistProgress]);

  const accuracy =
    progress.attempted > 0
      ? Math.round((progress.correct / progress.attempted) * 100)
      : 0;

  const value = useMemo(
    () => ({
      ...progress,
      accuracy,
      isLoading,
      recordAttempt,
      recordHint,
      recordAnswerReveal,
      resetProgress,
    }),
    [
      progress,
      accuracy,
      isLoading,
      recordAttempt,
      recordHint,
      recordAnswerReveal,
      resetProgress,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

/**
 * Hook to access student progress stats and tracking actions.
 */
export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider.');
  }
  return ctx;
}

export default ProgressContext;
