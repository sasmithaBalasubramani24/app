import { PROBLEM_TOPICS } from '../data';

const TOPIC_FALLBACK_HINTS = {
  [PROBLEM_TOPICS.ALGEBRA]: [
    'Identify the unknown variable you are solving for.',
    'Keep the equation balanced by applying the same operation to both sides.',
    'Combine like terms before isolating the variable.',
  ],
  [PROBLEM_TOPICS.GEOMETRY]: [
    'Write down the geometric formula that connects the given measurements.',
    'Check that all units match before substituting numbers.',
    'Substitute the known values carefully and simplify.',
  ],
  [PROBLEM_TOPICS.CALCULUS]: [
    'Identify which rule applies (power rule, product rule, or chain rule).',
    'Handle one term at a time from left to right.',
    'Remember that the derivative of a constant is 0.',
  ],
  [PROBLEM_TOPICS.STATISTICS]: [
    'Sort the numbers in ascending order first if needed.',
    'Count how many values are in the dataset.',
    'Apply the formula for mean, median, or spread step by step.',
  ],
  [PROBLEM_TOPICS.TRIGONOMETRY]: [
    'Check whether the angle is a standard special angle (0°, 30°, 45°, 60°, 90°).',
    'Recall the exact sine, cosine, or tangent ratios.',
    'Substitute the exact values and simplify carefully.',
  ],
};

/**
 * Returns an ordered array of progressive clues for a math problem
 * without spoiling the final answer.
 */
export function getHintsForProblem(problem) {
  if (!problem) return [];

  if (Array.isArray(problem.hints) && problem.hints.length > 0) {
    return problem.hints.filter(Boolean);
  }

  if (Array.isArray(problem.solutionSteps) && problem.solutionSteps.length > 0) {
    return problem.solutionSteps.map(
      (step, index) =>
        step.explanation || step.title || `Focus on step ${index + 1} first.`
    );
  }

  return (
    TOPIC_FALLBACK_HINTS[problem.topic] || [
      'Break the problem into smaller parts.',
      'Write down what is given and what you need to find.',
      'Simplify one operation at a time.',
    ]
  );
}

/**
 * Advances progressive hint reveal state by one clue at a time.
 */
export function revealNextHint(hints = [], currentRevealedCount = 0) {
  const total = Array.isArray(hints) ? hints.length : 0;
  const safeCurrent = Math.max(0, Math.min(currentRevealedCount, total));
  const nextCount = safeCurrent < total ? safeCurrent + 1 : total;

  return {
    revealedCount: nextCount,
    revealedHints: hints.slice(0, nextCount),
    latestHint: nextCount > 0 ? hints[nextCount - 1] : null,
    hasMoreHints: nextCount < total,
    remainingCount: total - nextCount,
    allRevealed: total > 0 && nextCount >= total,
  };
}

/**
 * Formats a concise progress label for the hint card badge.
 */
export function getHintProgressLabel(revealedCount, totalHints) {
  if (!totalHints) return '0/0';
  return `${Math.min(revealedCount, totalHints)}/${totalHints} clues`;
}
