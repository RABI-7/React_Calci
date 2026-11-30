import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_STATE,
  inputDigit,
  inputDecimal,
  chooseOperator,
  evaluateCalculation,
  calculatePercentage,
  deleteLastDigit,
  clearCalculator,
  formatDisplayOperand,
} from './calculator.js';

function pressSequence(actions) {
  let state = { ...INITIAL_STATE };
  for (const action of actions) {
    if (/^[0-9]$/.test(action)) {
      state = inputDigit(state, action);
    } else if (action === '.') {
      state = inputDecimal(state);
    } else if (['+', '-', '−', '*', '×', '/', '÷'].includes(action)) {
      state = chooseOperator(state, action);
    } else if (action === '=') {
      state = evaluateCalculation(state);
    } else if (action === '%') {
      state = calculatePercentage(state);
    } else if (action === 'DEL') {
      state = deleteLastDigit(state);
    } else if (action === 'AC') {
      state = clearCalculator();
    }
  }
  return state;
}

test('performs basic arithmetic operations', () => {
  assert.equal(pressSequence(['7', '+', '8', '=']).currentOperand, '15');
  assert.equal(pressSequence(['9', '-', '4', '=']).currentOperand, '5');
  assert.equal(pressSequence(['6', '*', '7', '=']).currentOperand, '42');
  assert.equal(pressSequence(['8', '4', '/', '2', '=']).currentOperand, '42');
});

test('handles decimals cleanly and prevents multiple decimal points', () => {
  const decimalState = pressSequence(['0', '.', '1', '.', '+', '0', '.', '2', '=']);
  assert.equal(decimalState.currentOperand, '0.3');

  const doubleDot = pressSequence(['3', '.', '1', '.', '4']);
  assert.equal(doubleDot.currentOperand, '3.14');
});

test('supports negative numbers from subtraction and leading minus', () => {
  assert.equal(pressSequence(['3', '-', '8', '=']).currentOperand, '-5');
  assert.equal(pressSequence(['-', '5', '+', '2', '=']).currentOperand, '-3');
  assert.equal(pressSequence(['-', '.', '5', '*', '4', '=']).currentOperand, '-2');
});

test('handles division by zero gracefully and recovers on next input', () => {
  const errState = pressSequence(['9', '/', '0', '=']);
  assert.equal(errState.error, 'Cannot divide by 0');

  const recovered = inputDigit(errState, '5');
  assert.equal(recovered.error, null);
  assert.equal(recovered.currentOperand, '5');
});

test('supports continuous calculations and operator chaining', () => {
  const chained = pressSequence(['5', '+', '3', '*', '2', '=']);
  assert.equal(chained.currentOperand, '16');

  const continued = pressSequence(['5', '+', '3', '=', '+', '4', '=']);
  assert.equal(continued.currentOperand, '12');

  const freshAfterEquals = pressSequence(['5', '+', '3', '=', '9']);
  assert.equal(freshAfterEquals.currentOperand, '9');
  assert.equal(freshAfterEquals.lastExpression, '');
});

test('supports percentage, delete, and clear', () => {
  assert.equal(pressSequence(['5', '0', '%']).currentOperand, '0.5');
  assert.equal(pressSequence(['1', '2', '3', 'DEL']).currentOperand, '12');
  assert.equal(pressSequence(['-', '5', 'DEL', 'DEL']).currentOperand, '0');

  const cleared = pressSequence(['9', '+', '5', 'AC']);
  assert.deepEqual(cleared, INITIAL_STATE);
});

test('formats display numbers without breaking partial decimal inputs', () => {
  assert.equal(formatDisplayOperand('1234567.05'), '1,234,567.05');
  assert.equal(formatDisplayOperand('-0.'), '-0.');
  assert.equal(formatDisplayOperand('-'), '-');
});
