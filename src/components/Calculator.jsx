import { useCallback, useEffect, useRef, useState } from 'react';
import Display from './Display.jsx';
import Keypad from './Keypad.jsx';
import {
  INITIAL_STATE,
  calculatePercentage,
  chooseOperator,
  clearCalculator,
  deleteLastDigit,
  evaluateCalculation,
  inputDecimal,
  inputDigit,
  normalizeOperator,
} from '../utils/calculator.js';

export default function Calculator() {
  const [state, setState] = useState(INITIAL_STATE);
  const [activeButton, setActiveButton] = useState(null);
  const activeTimerRef = useRef(null);

  const flashButton = useCallback((label) => {
    if (activeTimerRef.current) {
      clearTimeout(activeTimerRef.current);
    }
    setActiveButton(label);
    activeTimerRef.current = setTimeout(() => {
      setActiveButton(null);
    }, 120);
  }, []);

  useEffect(() => {
    return () => {
      if (activeTimerRef.current) {
        clearTimeout(activeTimerRef.current);
      }
    };
  }, []);

  const handleButtonPress = useCallback((button) => {
    switch (button.type) {
      case 'digit':
        setState((prev) => inputDigit(prev, button.label));
        break;
      case 'decimal':
        setState((prev) => inputDecimal(prev));
        break;
      case 'operator':
        setState((prev) => chooseOperator(prev, button.label));
        break;
      case 'equals':
        setState((prev) => evaluateCalculation(prev));
        break;
      case 'percent':
        setState((prev) => calculatePercentage(prev));
        break;
      case 'delete':
        setState((prev) => deleteLastDigit(prev));
        break;
      case 'clear':
        setState(clearCalculator());
        break;
      default:
        break;
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const { key } = event;

      if (/^[0-9]$/.test(key)) {
        setState((prev) => inputDigit(prev, key));
        flashButton(key);
        return;
      }

      if (key === '.') {
        setState((prev) => inputDecimal(prev));
        flashButton('.');
        return;
      }

      const normalizedOp = normalizeOperator(key);
      if (normalizedOp) {
        if (key === '/') {
          event.preventDefault();
        }
        setState((prev) => chooseOperator(prev, normalizedOp));
        flashButton(normalizedOp);
        return;
      }

      if (key === 'Enter' || key === '=') {
        event.preventDefault();
        setState((prev) => evaluateCalculation(prev));
        flashButton('=');
        return;
      }

      if (key === 'Backspace') {
        event.preventDefault();
        setState((prev) => deleteLastDigit(prev));
        flashButton('DEL');
        return;
      }

      if (key === 'Escape') {
        event.preventDefault();
        setState(clearCalculator());
        flashButton('AC');
        return;
      }

      if (key === '%') {
        setState((prev) => calculatePercentage(prev));
        flashButton('%');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flashButton]);

  return (
    <section className="calculator" aria-label="Simple Calculator">
      <div className="calculator__header">
        <span className="calculator__brand">Calc</span>
        <span className="calculator__badge">Keyboard Ready</span>
      </div>

      <Display
        currentOperand={state.currentOperand}
        previousOperand={state.previousOperand}
        operator={state.operator}
        lastExpression={state.lastExpression}
        error={state.error}
      />

      <Keypad
        activeButton={activeButton}
        activeOperator={state.operator}
        waitingForSecondOperand={state.waitingForSecondOperand}
        onButtonPress={handleButtonPress}
      />
    </section>
  );
}
