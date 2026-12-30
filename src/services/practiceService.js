import {
  DIFFICULTY_LEVELS,
  PROBLEM_TOPICS,
  SAMPLE_PROBLEMS,
  createProblem,
} from '../data';

const PRACTICE_BANK = [
  createProblem({
    id: 'prac-alg-easy-1',
    question: 'Solve for x: 3x + 4 = 19',
    topic: PROBLEM_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: ['Subtract 4 from both sides first.', 'Divide by 3.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Subtract 4 from both sides',
        expression: '3x = 15',
        explanation: '19 - 4 equals 15.',
      },
      {
        stepNumber: 2,
        title: 'Divide by 3',
        expression: 'x = 5',
        explanation: '15 / 3 equals 5.',
      },
    ],
    finalAnswer: 'x = 5',
  }),
  createProblem({
    id: 'prac-alg-easy-2',
    question: 'Solve for x: 5x - 10 = 20',
    topic: PROBLEM_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: ['Add 10 to both sides.', 'Divide both sides by 5.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Add 10 to both sides',
        expression: '5x = 30',
        explanation: '20 + 10 equals 30.',
      },
      {
        stepNumber: 2,
        title: 'Divide by 5',
        expression: 'x = 6',
        explanation: '30 / 5 equals 6.',
      },
    ],
    finalAnswer: 'x = 6',
  }),
  createProblem({
    id: 'prac-alg-easy-3',
    question: 'Solve for x: 4x + 2 = 14',
    topic: PROBLEM_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: ['Subtract 2 from both sides.', 'Divide by 4.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Subtract 2 from both sides',
        expression: '4x = 12',
        explanation: '14 - 2 equals 12.',
      },
      {
        stepNumber: 2,
        title: 'Divide by 4',
        expression: 'x = 3',
        explanation: '12 / 4 equals 3.',
      },
    ],
    finalAnswer: 'x = 3',
  }),
  createProblem({
    id: 'prac-geo-easy-1',
    question: 'Find the area of a rectangle with length 9 cm and width 4 cm.',
    topic: PROBLEM_TOPICS.GEOMETRY,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: ['Multiply length by width.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Apply rectangle area formula',
        expression: 'Area = 9 × 4 = 36',
        explanation: 'Multiply length and width.',
      },
    ],
    finalAnswer: '36 cm²',
  }),
  createProblem({
    id: 'prac-geo-easy-2',
    question: 'Find the perimeter of a square with side length 7 cm.',
    topic: PROBLEM_TOPICS.GEOMETRY,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: ['A square has 4 equal sides.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Multiply side length by 4',
        expression: 'Perimeter = 4 × 7 = 28',
        explanation: 'Sum all four equal sides.',
      },
    ],
    finalAnswer: '28 cm',
  }),
  createProblem({
    id: 'prac-calc-med-1',
    question: 'Find the derivative of f(x) = 4x² - 3x + 5.',
    topic: PROBLEM_TOPICS.CALCULUS,
    difficulty: DIFFICULTY_LEVELS.MEDIUM,
    hints: ['Use the power rule on each term.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Differentiate term by term',
        expression: "f'(x) = 8x - 3",
        explanation: 'd/dx(4x²) = 8x, d/dx(-3x) = -3, and d/dx(5) = 0.',
      },
    ],
    finalAnswer: "f'(x) = 8x - 3",
  }),
  createProblem({
    id: 'prac-stat-easy-1',
    question: 'Find the mean of the numbers: [6, 10, 14, 18].',
    topic: PROBLEM_TOPICS.STATISTICS,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: ['Add all 4 numbers and divide by 4.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Sum and divide by count',
        expression: '(6 + 10 + 14 + 18) / 4 = 48 / 4 = 12',
        explanation: 'The average of the four numbers is 12.',
      },
    ],
    finalAnswer: '12',
  }),
  createProblem({
    id: 'prac-trig-hard-1',
    question: 'Evaluate 2·sin(30°) + cos(0°).',
    topic: PROBLEM_TOPICS.TRIGONOMETRY,
    difficulty: DIFFICULTY_LEVELS.HARD,
    hints: ['sin(30°) = 0.5 and cos(0°) = 1.'],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Substitute exact values',
        expression: '2(0.5) + 1 = 1 + 1 = 2',
        explanation: 'Multiply 2 by 0.5 and add 1.',
      },
    ],
    finalAnswer: '2',
  }),
];

/**
 * Normalizes an answer string for forgiving student comparison
 * (e.g., accepts both "6" and "x = 6", or "36" and "36 cm²").
 */
function normalizeAnswer(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/^(x|y|f'\(x\)|area|perimeter)=/i, '')
    .replace(/(cm²|cm|m²|m)$/i, '');
}

/**
 * Returns up to `count` (default 3) similar practice questions
 * prioritized by matching topic + difficulty, then topic, then difficulty.
 */
export function getSimilarPracticeQuestions(
  topic = PROBLEM_TOPICS.ALGEBRA,
  difficulty = DIFFICULTY_LEVELS.EASY,
  count = 3,
  excludeId = null
) {
  const pool = [...PRACTICE_BANK, ...SAMPLE_PROBLEMS].filter(
    (item) => item.id !== excludeId
  );

  const exactMatches = pool.filter(
    (item) => item.topic === topic && item.difficulty === difficulty
  );
  const topicMatches = pool.filter(
    (item) => item.topic === topic && item.difficulty !== difficulty
  );
  const difficultyMatches = pool.filter(
    (item) => item.topic !== topic && item.difficulty === difficulty
  );
  const remaining = pool.filter(
    (item) => item.topic !== topic && item.difficulty !== difficulty
  );

  const ordered = [
    ...exactMatches,
    ...topicMatches,
    ...difficultyMatches,
    ...remaining,
  ];

  const unique = [];
  const seen = new Set();
  for (const q of ordered) {
    if (!seen.has(q.id)) {
      seen.add(q.id);
      unique.push(q);
    }
    if (unique.length >= count) break;
  }

  return unique;
}

/**
 * Evaluates a student's submitted practice answer and returns structured feedback.
 */
export function submitPracticeAnswer(question, userAnswer) {
  const trimmed = String(userAnswer || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      isCorrect: false,
      feedback: 'Please enter an answer before submitting.',
    };
  }

  const expectedRaw = String(question?.finalAnswer || '').trim();
  const isCorrect =
    trimmed.toLowerCase() === expectedRaw.toLowerCase() ||
    normalizeAnswer(trimmed) === normalizeAnswer(expectedRaw);

  const explanation =
    question?.solutionSteps?.map((s) => s.expression).join(' → ') ||
    `The correct answer is ${expectedRaw}.`;

  return {
    ok: true,
    isCorrect,
    submittedAnswer: trimmed,
    correctAnswer: expectedRaw,
    explanation,
    feedback: isCorrect
      ? 'Great job! Your answer is correct.'
      : `Not quite right. The correct answer is ${expectedRaw}.`,
  };
}
