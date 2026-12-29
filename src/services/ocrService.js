import { PROBLEM_TOPICS, SAMPLE_PROBLEMS, createProblem } from '../data';

const DEFAULT_OCR_ENDPOINT = 'https://api.mathpix.com/v3/text';
const DEFAULT_TIMEOUT_MS = 15000;
const MIN_CONFIDENCE_THRESHOLD = 0.25;

/**
 * Normalizes LaTeX / OCR math output into readable math notation
 * preserving numbers, operators, fractions, roots, and equations.
 */
export function normalizeMathExpression(rawText = '') {
  return String(rawText)
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\infty/g, '∞')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Classifies a recognized math string into a topic and structure flags.
 */
export function analyzeMathFeatures(expression = '') {
  const hasEquation = expression.includes('=');
  const hasFraction = /\([^)]+\)\/\([^)]+\)|\d+\s*\/\s*\d+/.test(expression);
  const hasVariables = /[a-zA-Z]/.test(expression);
  const hasCalculus = /\b(d\/dx|lim|sin|cos|tan)\b|∫/.test(expression);

  let topic = PROBLEM_TOPICS.ALGEBRA;
  if (/\b(sin|cos|tan)\b/i.test(expression)) {
    topic = PROBLEM_TOPICS.TRIGONOMETRY;
  } else if (hasCalculus) {
    topic = PROBLEM_TOPICS.CALCULUS;
  } else if (!hasVariables && !hasEquation) {
    topic = PROBLEM_TOPICS.ALGEBRA;
  }

  return {
    topic,
    hasEquation,
    hasFraction,
    hasVariables,
  };
}

/**
 * Maps provider HTTP status codes to safe, non-sensitive user messages.
 */
function mapProviderStatusToMessage(status) {
  if (status === 401 || status === 403) {
    return 'OCR service authentication failed. Please check app configuration.';
  }
  if (status === 429) {
    return 'Too many scan requests right now. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'The OCR service is temporarily unavailable. Please try again shortly.';
  }
  return 'Could not process this image. Try cropping closer to the math expression.';
}

/**
 * Converts a local image URI into a base64 data URI when possible.
 */
async function toDataUriIfNeeded(uri) {
  if (!uri || typeof uri !== 'string') {
    throw new Error('INVALID_IMAGE');
  }
  if (uri.startsWith('data:image/')) {
    return uri;
  }

  const response = await fetch(uri);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('IMAGE_READ_FAILED'));
      }
    };
    reader.onerror = () => reject(new Error('IMAGE_READ_FAILED'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Recognises handwritten or printed mathematics (numbers, operators, fractions, equations)
 * from a captured image using Mathpix OCR, with secure failure handling and an optional
 * offline sample fallback when no API credentials are configured.
 */
export async function recognizeMathFromImage(
  image,
  {
    endpoint = DEFAULT_OCR_ENDPOINT,
    appId = process.env?.EXPO_PUBLIC_MATHPIX_APP_ID || '',
    appKey = process.env?.EXPO_PUBLIC_MATHPIX_APP_KEY || '',
    timeoutMs = DEFAULT_TIMEOUT_MS,
    allowOfflineFallback = true,
  } = {}
) {
  if (!image?.uri) {
    return {
      ok: false,
      code: 'INVALID_IMAGE',
      message: 'No valid image was provided for recognition.',
    };
  }

  // Offline / demo mode when provider credentials are not configured
  if (!appId || !appKey) {
    if (!allowOfflineFallback) {
      return {
        ok: false,
        code: 'OCR_NOT_CONFIGURED',
        message: 'OCR service is not configured for this build.',
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 650));
    const sample = SAMPLE_PROBLEMS[0];
    const expression = sample.image?.preview || sample.question;

    return {
      ok: true,
      provider: 'offline-sample',
      rawText: expression,
      expression,
      confidence: 0.95,
      features: analyzeMathFeatures(expression),
      problem: {
        ...sample,
        image: {
          ...sample.image,
          uri: image.uri,
        },
      },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const src = await toDataUriIfNeeded(image.uri);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        app_id: appId,
        app_key: appKey,
      },
      body: JSON.stringify({
        src,
        formats: ['text', 'latex_simplified'],
        ocr: ['math', 'text'],
        skip_recrop: false,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        code: `HTTP_${response.status}`,
        message: mapProviderStatusToMessage(response.status),
      };
    }

    const data = await response.json();

    if (data?.error) {
      return {
        ok: false,
        code: 'OCR_RECOGNITION_ERROR',
        message:
          'Could not clearly read a math expression. Try better lighting or a closer crop.',
      };
    }

    const rawText = data?.latex_simplified || data?.text || '';
    const expression = normalizeMathExpression(rawText);
    const confidence =
      typeof data?.confidence === 'number' ? data.confidence : 0.8;

    if (!expression || confidence < MIN_CONFIDENCE_THRESHOLD) {
      return {
        ok: false,
        code: 'LOW_CONFIDENCE',
        message:
          'No clear math expression was detected. Please retake with sharper focus.',
      };
    }

    const features = analyzeMathFeatures(expression);
    const problem = createProblem({
      id: `ocr-${Date.now()}`,
      question: `Solve: ${expression}`,
      image: {
        uri: image.uri,
        preview: expression,
        caption: 'Scanned math problem',
      },
      topic: features.topic,
      hints: ['Break the expression down into smaller steps.'],
      solutionSteps: [],
      finalAnswer: '',
    });

    return {
      ok: true,
      provider: 'mathpix',
      rawText,
      expression,
      confidence,
      features,
      problem,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        code: 'TIMEOUT',
        message:
          'Recognition timed out. Please check your connection and try again.',
      };
    }

    return {
      ok: false,
      code: 'NETWORK_OR_PARSE_ERROR',
      message:
        'Unable to reach the OCR service right now. Please check your connection and try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
