export const OPERATORS = {
  ADD: '+',
  SUBTRACT: '−',
  MULTIPLY: '×',
  DIVIDE: '÷',
};

export const INITIAL_STATE = {
  currentOperand: '0',
  previousOperand: null,
  operator: null,
  waitingForSecondOperand: false,
  justEvaluated: false,
  lastExpression: '',
  error: null,
};

const MAX_INPUT_DIGITS = 16;

const KEY_TO_OPERATOR = {
  '+': OPERATORS.ADD,
  '-': OPERATORS.SUBTRACT,
  '−': OPERATORS.SUBTRACT,
  '*': OPERATORS.MULTIPLY,
  '×': OPERATORS.MULTIPLY,
  '/': OPERATORS.DIVIDE,
  '÷': OPERATORS.DIVIDE,
};

/**
 * Normalizes keyboard or symbol operator characters into canonical display operators.
 * @param {string} op
 * @returns {string | null}
 */
export function normalizeOperator(op) {
  return KEY_TO_OPERATOR[op] ?? null;
}

/**
 * Normalizes floating-point inaccuracies and formats large/small numbers safely.
 * @param {number} value
 * @returns {{ value?: string, error?: string }}
 */
export function formatComputedNumber(value) {
  if (!Number.isFinite(value)) {
    return { error: 'Error' };
  }

  // Eliminate binary floating-point artifacts such as 0.1 + 0.2 = 0.30000000000000004.
  const rounded = Number(value.toPrecision(12));
  const normalized = rounded === 0 ? 0 : rounded;

  if (!Number.isFinite(normalized)) {
    return { error: 'Error' };
  }

  const abs = Math.abs(normalized);
  if (abs >= 1e12 || (normalized !== 0 && abs < 1e-7)) {
    const exp = normalized.toExponential(6).replace(/(\.\d*?[1-9])0+e/, '$1e').replace(/\.0+e/, 'e');
    return { value: exp };
  }

  return { value: String(normalized) };
}

/**
 * Formats an operand string with grouping commas for display without altering typed decimals.
 * @param {string} operand
 * @returns {string}
 */
export function formatDisplayOperand(operand) {
  if (operand == null || operand === '') return '0';
  if (operand === '-') return '-';
  if (operand.includes('e') || operand.includes('E')) return operand;

  const isNegative = operand.startsWith('-');
  const unsigned = isNegative ? operand.slice(1) : operand;
  const [integerPart, decimalPart] = unsigned.split('.');

  const parsedInt = Number(integerPart);
  const formattedInt =
    integerPart === ''
      ? '0'
      : Number.isSafeInteger(parsedInt)
        ? parsedInt.toLocaleString('en-US')
        : integerPart;

  const prefix = isNegative ? '-' : '';
  return decimalPart !== undefined ? `${prefix}${formattedInt}.${decimalPart}` : `${prefix}${formattedInt}`;
}

/**
 * Performs a binary arithmetic operation without using eval().
 * @param {string} leftStr
 * @param {string} rightStr
 * @param {string} rawOperator
 * @returns {{ value?: string, error?: string }}
 */
export function compute(leftStr, rightStr, rawOperator) {
  const operator = normalizeOperator(rawOperator);
  const left = Number(leftStr);
  const right = Number(rightStr);

  if (!operator || Number.isNaN(left) || Number.isNaN(right)) {
    return { error: 'Error' };
  }

  let result;
  switch (operator) {
    case OPERATORS.ADD:
      result = left + right;
      break;
    case OPERATORS.SUBTRACT:
      result = left - right;
      break;
    case OPERATORS.MULTIPLY:
      result = left * right;
      break;
    case OPERATORS.DIVIDE:
      if (right === 0) {
        return { error: 'Cannot divide by 0' };
      }
      result = left / right;
      break;
    default:
      return { error: 'Error' };
  }

  return formatComputedNumber(result);
}

/**
 * Handles digit (0-9) input.
 * @param {typeof INITIAL_STATE} state
 * @param {string} digit
 */
export function inputDigit(state, digit) {
  if (!/^[0-9]$/.test(digit)) return state;

  if (state.error || state.justEvaluated) {
    return {
      ...INITIAL_STATE,
      currentOperand: digit,
    };
  }

  if (state.waitingForSecondOperand) {
    return {
      ...state,
      currentOperand: digit,
      waitingForSecondOperand: false,
    };
  }

  if (state.currentOperand === '0') {
    return {
      ...state,
      currentOperand: digit,
    };
  }

  if (state.currentOperand === '-0') {
    return {
      ...state,
      currentOperand: `-${digit}`,
    };
  }

  const digitCount = state.currentOperand.replace(/[^0-9]/g, '').length;
  if (digitCount >= MAX_INPUT_DIGITS) {
    return state;
  }

  return {
    ...state,
    currentOperand: `${state.currentOperand}${digit}`,
  };
}

/**
 * Handles decimal point (.) input while preventing duplicates.
 * @param {typeof INITIAL_STATE} state
 */
export function inputDecimal(state) {
  if (state.error || state.justEvaluated) {
    return {
      ...INITIAL_STATE,
      currentOperand: '0.',
    };
  }

  if (state.waitingForSecondOperand) {
    return {
      ...state,
      currentOperand: '0.',
      waitingForSecondOperand: false,
    };
  }

  if (state.currentOperand === '-') {
    return {
      ...state,
      currentOperand: '-0.',
    };
  }

  if (state.currentOperand.includes('.')) {
    return state;
  }

  return {
    ...state,
    currentOperand: `${state.currentOperand}.`,
  };
}

/**
 * Handles operator selection (+, -, *, /) and continuous calculation chaining.
 * @param {typeof INITIAL_STATE} state
 * @param {string} rawOperator
 */
export function chooseOperator(state, rawOperator) {
  const operator = normalizeOperator(rawOperator);
  if (!operator || state.error) return state;

  // Allow entering a negative number directly from the initial zero state.
  if (
    operator === OPERATORS.SUBTRACT &&
    state.previousOperand === null &&
    state.operator === null &&
    !state.justEvaluated &&
    !state.waitingForSecondOperand &&
    state.currentOperand === '0'
  ) {
    return {
      ...state,
      currentOperand: '-',
      lastExpression: '',
    };
  }

  // If user started a unary minus and then chose a binary operator, revert '-' to '0'.
  if (state.currentOperand === '-') {
    return {
      ...state,
      currentOperand: '0',
      previousOperand: '0',
      operator,
      waitingForSecondOperand: true,
      justEvaluated: false,
      lastExpression: '',
    };
  }

  if (state.waitingForSecondOperand && state.operator !== null) {
    return {
      ...state,
      operator,
    };
  }

  if (state.previousOperand !== null && state.operator !== null && !state.waitingForSecondOperand) {
    const result = compute(state.previousOperand, state.currentOperand, state.operator);
    if (result.error) {
      return {
        ...INITIAL_STATE,
        error: result.error,
        lastExpression: `${formatDisplayOperand(state.previousOperand)} ${state.operator} ${formatDisplayOperand(state.currentOperand)}`,
      };
    }

    return {
      ...state,
      currentOperand: result.value,
      previousOperand: result.value,
      operator,
      waitingForSecondOperand: true,
      justEvaluated: false,
      lastExpression: '',
    };
  }

  return {
    ...state,
    previousOperand: state.currentOperand,
    operator,
    waitingForSecondOperand: true,
    justEvaluated: false,
    lastExpression: '',
  };
}

/**
 * Evaluates the pending calculation (= / Enter).
 * @param {typeof INITIAL_STATE} state
 */
export function evaluateCalculation(state) {
  if (state.error) return state;

  if (state.currentOperand === '-') {
    return {
      ...INITIAL_STATE,
    };
  }

  if (state.operator === null || state.previousOperand === null) {
    return state;
  }

  const rightOperand = state.waitingForSecondOperand ? state.previousOperand : state.currentOperand;
  const result = compute(state.previousOperand, rightOperand, state.operator);
  const expression = `${formatDisplayOperand(state.previousOperand)} ${state.operator} ${formatDisplayOperand(rightOperand)} =`;

  if (result.error) {
    return {
      ...INITIAL_STATE,
      error: result.error,
      lastExpression: expression,
    };
  }

  return {
    ...INITIAL_STATE,
    currentOperand: result.value,
    justEvaluated: true,
    lastExpression: expression,
  };
}

/**
 * Converts the current operand to a percentage (value / 100).
 * @param {typeof INITIAL_STATE} state
 */
export function calculatePercentage(state) {
  if (state.error || state.currentOperand === '-') return state;

  const numeric = Number(state.currentOperand);
  if (!Number.isFinite(numeric)) {
    return {
      ...INITIAL_STATE,
      error: 'Error',
    };
  }

  const result = formatComputedNumber(numeric / 100);
  if (result.error) {
    return {
      ...INITIAL_STATE,
      error: result.error,
    };
  }

  return {
    ...state,
    currentOperand: result.value,
    waitingForSecondOperand: false,
    justEvaluated: false,
    lastExpression: state.justEvaluated ? '' : state.lastExpression,
  };
}

/**
 * Deletes the last entered character (DEL / Backspace).
 * @param {typeof INITIAL_STATE} state
 */
export function deleteLastDigit(state) {
  if (state.error) {
    return { ...INITIAL_STATE };
  }

  if (state.waitingForSecondOperand) {
    return state;
  }

  if (state.currentOperand.includes('e') || state.currentOperand.includes('E')) {
    return {
      ...state,
      currentOperand: '0',
      justEvaluated: false,
      lastExpression: '',
    };
  }

  if (state.currentOperand.length <= 1) {
    return {
      ...state,
      currentOperand: '0',
      justEvaluated: false,
      lastExpression: state.justEvaluated ? '' : state.lastExpression,
    };
  }

  const next = state.currentOperand.slice(0, -1);
  return {
    ...state,
    currentOperand: next === '' ? '0' : next,
    justEvaluated: false,
    lastExpression: state.justEvaluated ? '' : state.lastExpression,
  };
}

/**
 * Resets the calculator to its initial state (AC / Escape).
 */
export function clearCalculator() {
  return { ...INITIAL_STATE };
}
