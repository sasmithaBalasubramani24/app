import AsyncStorage from '@react-native-async-storage/async-storage';

function getHistoryKey(userId = 'guest') {
  const safeId = String(userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `@mathlens/history/${safeId}`;
}

/**
 * Loads the user's saved solved-problem history from AsyncStorage.
 */
export async function getUserHistory(userId = 'guest') {
  try {
    const raw = await AsyncStorage.getItem(getHistoryKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves a solved problem with its solution steps and timestamp to user-specific storage.
 */
export async function saveSolvedProblem(userId = 'guest', problem) {
  if (!problem) return [];

  const current = await getUserHistory(userId);
  const existing = current.find((item) => item.id === problem.id);

  const entry = {
    id: problem.id || `hist-${Date.now()}`,
    question: problem.question || problem.image?.preview || 'Math Problem',
    topic: problem.topic || 'Algebra',
    difficulty: problem.difficulty || 'Easy',
    hints: Array.isArray(problem.hints) ? problem.hints : [],
    solutionSteps: Array.isArray(problem.solutionSteps)
      ? problem.solutionSteps
      : [],
    finalAnswer: problem.finalAnswer || '',
    bookmarked: existing ? Boolean(existing.bookmarked) : false,
    solvedAt: new Date().toISOString(),
  };

  const filtered = current.filter((item) => item.id !== entry.id);
  const next = [entry, ...filtered].slice(0, 100);

  await AsyncStorage.setItem(getHistoryKey(userId), JSON.stringify(next));
  return next;
}

/**
 * Toggles the bookmark status of a problem in the user's history.
 */
export async function toggleBookmarkProblem(userId = 'guest', problemId) {
  const current = await getUserHistory(userId);
  const next = current.map((item) =>
    item.id === problemId ? { ...item, bookmarked: !item.bookmarked } : item
  );
  await AsyncStorage.setItem(getHistoryKey(userId), JSON.stringify(next));
  return next;
}

/**
 * Clears all saved learning history for a specific user.
 */
export async function clearUserHistory(userId = 'guest') {
  await AsyncStorage.removeItem(getHistoryKey(userId));
  return [];
}
