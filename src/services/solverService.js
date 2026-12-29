import {
  DIFFICULTY_LEVELS,
  PROBLEM_TOPICS,
  SAMPLE_PROBLEMS,
  createProblem,
} from '../data';
import { analyzeMathFeatures, normalizeMathExpression } from './ocrService';

const DEFAULT_AI_TIMEOUT_MS = 20000;

/**
 * Safely evaluates a basic arithmetic expression (+, -, *, /, parentheses)
 * without using eval() or Function().
 */
function evaluateArithmetic(expr) {
  const cleaned = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/·/g, '*')
    .replace(/\s+/g, '');

  if (!/^[0-9+\-*/().]+$/.test(cleaned)) {
    return null;
  }

  let pos = 0;

  function parseExpression() {
    let left = parseTerm();
    if (left === null) return null;
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parseFactor();
    if (left === null) return null;
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/' && right === 0) return null;
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parseFactor() {
    if (cleaned[pos] === '-') {
      pos++;
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] !== ')') return null;
      pos++;
      return val;
    }
    const match = cleaned.slice(pos).match(/^\d+(\.\d+)?/);
    if (!match) return null;
    pos += match[0].length;
    return Number(match[0]);
  }

  const result = parseExpression();
  if (result === null || pos !== cleaned.length || !Number.isFinite(result)) {
    return null;
  }
  return Number.isInteger(result) ? result : Number(result.toFixed(4));
}

/**
 * Attempts to solve a linear equation of the form ax + b = c.
 */
function trySolveLinearEquation(expression) {
  const compact = expression.replace(/\s+/g, '');
  const match = compact.match(/^([+-]?\d*)x([+-]\d+)?=([+-]?\d+)$/i);
  if (!match) return null;

  const rawA = match[1];
  const a = rawA === '' || rawA === '+' ? 1 : rawA === '-' ? -1 : Number(rawA);
  const b = match[2] ? Number(match[2]) : 0;
  const c = Number(match[3]);

  if (!Number.isFinite(a) || a === 0 || !Number.isFinite(b) || !Number.isFinite(c)) {
    return null;
  }

  const rhsAfterMove = c - b;
  const xVal = rhsAfterMove / a;
  const formattedX = Number.isInteger(xVal) ? xVal : Number(xVal.toFixed(4));

  const steps = [];
  if (b !== 0) {
    const action = b > 0 ? `Subtract ${b}` : `Add ${Math.abs(b)}`;
    steps.push({
      stepNumber: 1,
      title: `${action} on both sides`,
      expression: `${a}x = ${c} ${b > 0 ? `- ${b}` : `+ ${Math.abs(b)}`}  →  ${a}x = ${rhsAfterMove}`,
      explanation: 'Move the constant term to the right-hand side to isolate the x term.',
    });
  }

  if (a !== 1) {
    steps.push({
      stepNumber: steps.length + 1,
      title: `Divide both sides by ${a}`,
      expression: `x = ${rhsAfterMove} / ${a}  →  x = ${formattedX}`,
      explanation: 'Divide by the coefficient of x to find its value.',
    });
  }

  return {
    topic: PROBLEM_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'Move constant numbers to the opposite side of the = sign.',
      'Divide both sides by the number multiplying x.',
    ],
    solutionSteps: steps,
    finalAnswer: `x = ${formattedX}`,
  };
}

/**
 * Resolves a question using sample data and local rule-based solvers.
 */
export async function solveWithMockData(questionInput) {
  const rawQuestion =
    typeof questionInput === 'string'
      ? questionInput
      : questionInput?.image?.preview || questionInput?.question || '';

  const normalized = normalizeMathExpression(
    rawQuestion.replace(/^Solve:\s*/i, '')
  );

  // 1. Check matching sample problem
  const matchedSample = SAMPLE_PROBLEMS.find((item) => {
    const preview = normalizeMathExpression(item.image?.preview || '');
    const question = normalizeMathExpression(item.question || '');
    return (
      preview.toLowerCase() === normalized.toLowerCase() ||
      question.toLowerCase() === rawQuestion.trim().toLowerCase()
    );
  });

  if (matchedSample) {
    return {
      ok: true,
      source: 'sample-dataset',
      topic: matchedSample.topic,
      difficulty: matchedSample.difficulty,
      hints: matchedSample.hints,
      solutionSteps: matchedSample.solutionSteps,
      finalAnswer: matchedSample.finalAnswer,
      problem: matchedSample,
    };
  }

  // 2. Try linear equation solver (ax + b = c)
  const linearResult = trySolveLinearEquation(normalized);
  if (linearResult) {
    const problem = createProblem({
      id: `solved-${Date.now()}`,
      question: `Solve: ${normalized}`,
      image: { uri: null, preview: normalized, caption: 'Solved equation' },
      ...linearResult,
    });
    return {
      ok: true,
      source: 'local-algebra-solver',
      ...linearResult,
      problem,
    };
  }

  // 3. Try safe arithmetic evaluator
  const arithmeticValue = evaluateArithmetic(normalized);
  if (arithmeticValue !== null) {
    const result = {
      topic: PROBLEM_TOPICS.ALGEBRA,
      difficulty: DIFFICULTY_LEVELS.EASY,
      hints: ['Follow order of operations: parentheses, multiplication/division, then addition/subtraction.'],
      solutionSteps: [
        {
          stepNumber: 1,
          title: 'Evaluate the expression',
          expression: `${normalized} = ${arithmeticValue}`,
          explanation: 'Compute the operations in standard order (PEMDAS/BODMAS).',
        },
      ],
      finalAnswer: String(arithmeticValue),
    };
    const problem = createProblem({
      id: `solved-${Date.now()}`,
      question: `Evaluate: ${normalized}`,
      image: { uri: null, preview: normalized, caption: 'Arithmetic evaluation' },
      ...result,
    });
    return {
      ok: true,
      source: 'local-arithmetic-solver',
      ...result,
      problem,
    };
  }

  // 4. Structured mock fallback for general expressions
  const features = analyzeMathFeatures(normalized);
  const fallback = {
    topic: features.topic,
    difficulty: DIFFICULTY_LEVELS.MEDIUM,
    hints: [
      'Identify the known values and the unknown variable.',
      'Simplify one operation at a time while keeping both sides balanced.',
    ],
    solutionSteps: [
      {
        stepNumber: 1,
        title: 'Parse the expression',
        expression: normalized || rawQuestion,
        explanation: 'Identify the terms, operators, and target quantity.',
      },
      {
        stepNumber: 2,
        title: 'Simplify step by step',
        expression: 'Group like terms and apply inverse operations',
        explanation: 'Connect an AI solver endpoint in production for full symbolic steps.',
      },
    ],
    finalAnswer: 'See steps above (AI solver not configured)',
  };

  return {
    ok: true,
    source: 'mock-fallback',
    ...fallback,
    problem: createProblem({
      id: `mock-${Date.now()}`,
      question: rawQuestion || normalized,
      image: { uri: null, preview: normalized, caption: 'Math problem' },
      ...fallback,
    }),
  };
}

/**
 * Calls a configured secure AI solver backend endpoint (recommended proxy)
 * and validates the returned structure without exposing credentials.
 */
export async function solveWithAI(
  questionText,
  {
    endpoint = process.env?.EXPO_PUBLIC_SOLVER_API_URL || '',
    apiKey = process.env?.EXPO_PUBLIC_SOLVER_API_KEY || '',
    timeoutMs = DEFAULT_AI_TIMEOUT_MS,
  } = {}
) {
  const cleanedQuestion = (questionText || '').trim();
  if (!cleanedQuestion) {
    return {
      ok: false,
      code: 'EMPTY_QUESTION',
      message: 'Please provide a math question to solve.',
    };
  }

  if (!endpoint) {
    return {
      ok: false,
      code: 'AI_NOT_CONFIGURED',
      message: 'AI solver endpoint is not configured.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        question: cleanedQuestion,
        responseFormat: {
          topic: 'string',
          difficulty: 'Easy | Medium | Hard',
          hints: 'string[]',
          solutionSteps: '{ stepNumber, title, expression, explanation }[]',
          finalAnswer: 'string',
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const message =
        response.status === 401 || response.status === 403
          ? 'Solver authentication failed. Please check app configuration.'
          : response.status === 429
            ? 'Too many solver requests. Please wait a moment and try again.'
            : 'The math solver service is temporarily unavailable.';
      return {
        ok: false,
        code: `HTTP_${response.status}`,
        message,
      };
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.solutionSteps) || !data.finalAnswer) {
      return {
        ok: false,
        code: 'INVALID_AI_RESPONSE',
        message: 'Received an incomplete solution from the solver service.',
      };
    }

    const topic = data.topic || analyzeMathFeatures(cleanedQuestion).topic;
    const difficulty = data.difficulty || DIFFICULTY_LEVELS.MEDIUM;
    const hints = Array.isArray(data.hints) ? data.hints : [];

    const problem = createProblem({
      id: `ai-${Date.now()}`,
      question: cleanedQuestion,
      topic,
      difficulty,
      hints,
      solutionSteps: data.solutionSteps,
      finalAnswer: String(data.finalAnswer),
    });

    return {
      ok: true,
      source: 'ai-api',
      topic,
      difficulty,
      hints,
      solutionSteps: data.solutionSteps,
      finalAnswer: String(data.finalAnswer),
      problem,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        code: 'TIMEOUT',
        message: 'Solving timed out. Please check your connection and try again.',
      };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the solver service. Please try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Main solver entry point: uses the secure AI API when configured,
 * and falls back to the local/mock solver otherwise.
 */
export async function solveMathProblem(questionInput, options = {}) {
  const questionText =
    typeof questionInput === 'string'
      ? questionInput
      : questionInput?.image?.preview || questionInput?.question || '';

  if (!questionText.trim()) {
    return {
      ok: false,
      code: 'EMPTY_QUESTION',
      message: 'Please provide a math question to solve.',
    };
  }

  const hasEndpoint = Boolean(
    options.endpoint || process.env?.EXPO_PUBLIC_SOLVER_API_URL
  );

  if (hasEndpoint && options.preferMock !== true) {
    const aiResult = await solveWithAI(questionText, options);
    if (aiResult.ok || options.allowMockFallback === false) {
      return aiResult;
    }
  }

  return solveWithMockData(questionInput);
}
