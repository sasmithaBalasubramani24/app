/**
 * MathLens Problem Data Model & Sample Dataset
 * Defines topic/difficulty constants, a problem factory helper,
 * sample problems, and query helpers for practice & scanning flows.
 */

export const PROBLEM_TOPICS = {
  ALGEBRA: 'Algebra',
  GEOMETRY: 'Geometry',
  CALCULUS: 'Calculus',
  STATISTICS: 'Statistics',
  TRIGONOMETRY: 'Trigonometry',
};

export const DIFFICULTY_LEVELS = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

/**
 * Creates a normalized problem record matching the MathLens schema.
 */
export function createProblem({
  id,
  question,
  image = null,
  topic = PROBLEM_TOPICS.ALGEBRA,
  difficulty = DIFFICULTY_LEVELS.EASY,
  hints = [],
  solutionSteps = [],
  finalAnswer = '',
}) {
  return {
    id: String(id),
    question,
    image: image || {
      uri: null,
      preview: question,
      caption: `${topic} problem`,
    },
    topic,
    difficulty,
    hints,
    solutionSteps,
    finalAnswer,
  };
}

export const SAMPLE_PROBLEMS = [
  createProblem({
    id: 'prob-1',
    question: 'Solve for x: 2x + 5 = 17',
    image: {
      uri: null,
      preview: '2x + 5 = 17',
      caption: 'Linear equation in one variable',
    },
    topic: PROBLEM_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'Isolate the term with x by undoing the addition first.',
      'Subtract 5 from both sides of the equation.',
      'Divide both sides by the coefficient of x.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Subtract 5 from both sides',
        expression: '2x + 5 - 5 = 17 - 5  →  2x = 12',
        explanation: 'Removing the constant term keeps the equation balanced.',
      },
      {
        stepNumber: 2,
        title: 'Divide both sides by 2',
        expression: '2x / 2 = 12 / 2  →  x = 6',
        explanation: 'Dividing by the coefficient isolates x.',
      },
    ],
    finalAnswer: 'x = 6',
  }),

  createProblem({
    id: 'prob-2',
    question: 'Find the area of a triangle with base 10 cm and height 6 cm.',
    image: {
      uri: null,
      preview: 'Area = ½ × b × h  (b = 10, h = 6)',
      caption: 'Right-angled triangle diagram',
    },
    topic: PROBLEM_TOPICS.GEOMETRY,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'Recall the triangle area formula using base and height.',
      'Area = (1/2) × base × height.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Write the area formula',
        expression: 'Area = ½ × b × h',
        explanation: 'A triangle is half the area of a rectangle with the same base and height.',
      },
      {
        stepNumber: 2,
        title: 'Substitute b = 10 and h = 6',
        expression: 'Area = ½ × 10 × 6 = 30',
        explanation: 'Multiply 10 by 6 to get 60, then take half.',
      },
    ],
    finalAnswer: '30 cm²',
  }),

  createProblem({
    id: 'prob-3',
    question: 'Solve the quadratic equation: x² - 5x + 6 = 0',
    image: {
      uri: null,
      preview: 'x² - 5x + 6 = 0',
      caption: 'Quadratic equation by factoring',
    },
    topic: PROBLEM_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.MEDIUM,
    hints: [
      'Look for two numbers that multiply to +6 and add up to -5.',
      'Try factoring into the form (x - a)(x - b) = 0.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Find factor pairs of 6 that sum to -5',
        expression: '(-2) × (-3) = 6  and  (-2) + (-3) = -5',
        explanation: 'Both numbers are negative because their sum is negative and product is positive.',
      },
      {
        stepNumber: 2,
        title: 'Factor the quadratic',
        expression: '(x - 2)(x - 3) = 0',
        explanation: 'Rewrite the trinomial as a product of two binomials.',
      },
      {
        stepNumber: 3,
        title: 'Apply the zero-product property',
        expression: 'x - 2 = 0  or  x - 3 = 0  →  x = 2, 3',
        explanation: 'Set each factor equal to zero and solve for x.',
      },
    ],
    finalAnswer: 'x = 2 or x = 3',
  }),

  createProblem({
    id: 'prob-4',
    question: 'Find the derivative of f(x) = 3x² + 4x - 7.',
    image: {
      uri: null,
      preview: 'd/dx (3x² + 4x - 7)',
      caption: 'Polynomial differentiation',
    },
    topic: PROBLEM_TOPICS.CALCULUS,
    difficulty: DIFFICULTY_LEVELS.MEDIUM,
    hints: [
      'Apply the power rule d/dx(xⁿ) = n·xⁿ⁻¹ to each term.',
      'Remember that the derivative of any constant is 0.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Differentiate 3x²',
        expression: 'd/dx (3x²) = 3 × 2x¹ = 6x',
        explanation: 'Bring down the exponent 2 and multiply by 3.',
      },
      {
        stepNumber: 2,
        title: 'Differentiate 4x and constant -7',
        expression: 'd/dx (4x) = 4,  d/dx (-7) = 0',
        explanation: 'The derivative of kx is k, and constants differentiate to 0.',
      },
      {
        stepNumber: 3,
        title: 'Combine all terms',
        expression: "f'(x) = 6x + 4",
        explanation: 'Sum the derivatives of each individual term.',
      },
    ],
    finalAnswer: "f'(x) = 6x + 4",
  }),

  createProblem({
    id: 'prob-5',
    question: 'Find the mean and median of the dataset: [4, 8, 15, 16, 23, 42].',
    image: {
      uri: null,
      preview: 'Data: [4, 8, 15, 16, 23, 42]',
      caption: 'Descriptive statistics summary',
    },
    topic: PROBLEM_TOPICS.STATISTICS,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'For the mean, add all 6 numbers and divide by 6.',
      'Since there are 6 (even) values, the median is the average of the 3rd and 4th numbers.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Calculate the mean',
        expression: '(4 + 8 + 15 + 16 + 23 + 42) / 6 = 108 / 6 = 18',
        explanation: 'Sum all observations and divide by the total count.',
      },
      {
        stepNumber: 2,
        title: 'Calculate the median',
        expression: '(15 + 16) / 2 = 15.5',
        explanation: 'Average the two middle values in the sorted list.',
      },
    ],
    finalAnswer: 'Mean = 18, Median = 15.5',
  }),

  createProblem({
    id: 'prob-6',
    question: 'Evaluate sin(30°) + cos(60°) - tan(45°).',
    image: {
      uri: null,
      preview: 'sin(30°) + cos(60°) - tan(45°)',
      caption: 'Special trigonometric angles',
    },
    topic: PROBLEM_TOPICS.TRIGONOMETRY,
    difficulty: DIFFICULTY_LEVELS.HARD,
    hints: [
      'Recall the exact values for 30°, 45°, and 60° from special right triangles.',
      'sin(30°) = 1/2, cos(60°) = 1/2, and tan(45°) = 1.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Substitute exact trigonometric values',
        expression: 'sin(30°) = 0.5,  cos(60°) = 0.5,  tan(45°) = 1',
        explanation: 'Use standard unit-circle / special-triangle values.',
      },
      {
        stepNumber: 2,
        title: 'Simplify the expression',
        expression: '0.5 + 0.5 - 1 = 1 - 1 = 0',
        explanation: 'Add the first two terms and subtract 1.',
      },
    ],
    finalAnswer: '0',
  }),
];

export function getProblemsByTopic(topic) {
  return SAMPLE_PROBLEMS.filter((p) => p.topic === topic);
}

export function getProblemsByDifficulty(difficulty) {
  return SAMPLE_PROBLEMS.filter((p) => p.difficulty === difficulty);
}

export function getProblemById(id) {
  return SAMPLE_PROBLEMS.find((p) => p.id === id) || null;
}
