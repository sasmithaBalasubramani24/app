import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_STORAGE_KEY = '@mathlens/progress';

const DEFAULT_STATS = {
  hintsUsed: 0,
  answersRevealed: 0,
  problemsSolved: 0,
  history: [],
};

/**
 * Reads persisted student progress stats from AsyncStorage.
 */
export async function getProgressStats() {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw);
    return {
      hintsUsed: Number(parsed?.hintsUsed) || 0,
      answersRevealed: Number(parsed?.answersRevealed) || 0,
      problemsSolved: Number(parsed?.problemsSolved) || 0,
      history: Array.isArray(parsed?.history) ? parsed.history : [],
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

async function saveProgressStats(stats) {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(stats));
  return stats;
}

/**
 * Increments total hints used when a student reveals a clue.
 */
export async function recordHintUsed() {
  const current = await getProgressStats();
  const next = {
    ...current,
    hintsUsed: current.hintsUsed + 1,
  };
  return saveProgressStats(next);
}

/**
 * Records an answer reveal event and appends the problem to learning history.
 */
export async function recordAnswerRevealed(problem, hintsUsedForProblem = 0) {
  const current = await getProgressStats();
  const entry = {
    id: problem?.id || `hist-${Date.now()}`,
    question: problem?.question || problem?.image?.preview || 'Math Problem',
    topic: problem?.topic || 'Algebra',
    difficulty: problem?.difficulty || 'Easy',
    finalAnswer: problem?.finalAnswer || '',
    hintsUsed: hintsUsedForProblem,
    answerRevealed: true,
    solvedAt: new Date().toISOString(),
  };

  const filteredHistory = current.history.filter((item) => item.id !== entry.id);
  const nextHistory = [entry, ...filteredHistory].slice(0, 50);

  const next = {
    ...current,
    answersRevealed: current.answersRevealed + 1,
    problemsSolved: nextHistory.length,
    history: nextHistory,
  };

  return saveProgressStats(next);
}

/**
 * Resets stored progress stats (useful for testing or user reset).
 */
export async function resetProgressStats() {
  await AsyncStorage.removeItem(PROGRESS_STORAGE_KEY);
  return { ...DEFAULT_STATS };
}
