import Button from './Button.jsx';
import { OPERATORS } from '../utils/calculator.js';

const KEYPAD_BUTTONS = [
  { label: 'AC', type: 'clear', variant: 'clear', ariaLabel: 'Clear all' },
  { label: 'DEL', type: 'delete', variant: 'utility', ariaLabel: 'Delete last digit' },
  { label: '%', type: 'percent', variant: 'utility', ariaLabel: 'Percentage' },
  { label: OPERATORS.DIVIDE, type: 'operator', variant: 'operator', ariaLabel: 'Divide' },

  { label: '7', type: 'digit', variant: 'number' },
  { label: '8', type: 'digit', variant: 'number' },
  { label: '9', type: 'digit', variant: 'number' },
  { label: OPERATORS.MULTIPLY, type: 'operator', variant: 'operator', ariaLabel: 'Multiply' },

  { label: '4', type: 'digit', variant: 'number' },
  { label: '5', type: 'digit', variant: 'number' },
  { label: '6', type: 'digit', variant: 'number' },
  { label: OPERATORS.SUBTRACT, type: 'operator', variant: 'operator', ariaLabel: 'Subtract' },

  { label: '1', type: 'digit', variant: 'number' },
  { label: '2', type: 'digit', variant: 'number' },
  { label: '3', type: 'digit', variant: 'number' },
  { label: OPERATORS.ADD, type: 'operator', variant: 'operator', ariaLabel: 'Add' },

  { label: '0', type: 'digit', variant: 'number', spanTwo: true },
  { label: '.', type: 'decimal', variant: 'number', ariaLabel: 'Decimal point' },
  { label: '=', type: 'equals', variant: 'equals', ariaLabel: 'Equals' },
];

export default function Keypad({
  activeButton,
  activeOperator,
  waitingForSecondOperand,
  onButtonPress,
}) {
  return (
    <div className="calc-keypad" role="group" aria-label="Calculator keypad">
      {KEYPAD_BUTTONS.map((btn) => (
        <Button
          key={btn.label}
          label={btn.label}
          value={btn}
          variant={btn.variant}
          spanTwo={Boolean(btn.spanTwo)}
          isActive={activeButton === btn.label}
          isSelected={
            btn.type === 'operator' &&
            waitingForSecondOperand &&
            activeOperator === btn.label
          }
          ariaLabel={btn.ariaLabel}
          onPress={() => onButtonPress(btn)}
        />
      ))}
    </div>
  );
}
