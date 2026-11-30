import { formatDisplayOperand } from '../utils/calculator.js';

export default function Display({
  currentOperand,
  previousOperand,
  operator,
  lastExpression,
  error,
}) {
  const secondaryText =
    previousOperand !== null && operator !== null
      ? `${formatDisplayOperand(previousOperand)} ${operator}`
      : lastExpression;

  const primaryText = error ? error : formatDisplayOperand(currentOperand);

  const length = primaryText.length;
  let sizeClass = '';
  if (error) {
    sizeClass = 'calc-display__value--error';
  } else if (length > 14) {
    sizeClass = 'calc-display__value--xs';
  } else if (length > 10) {
    sizeClass = 'calc-display__value--sm';
  } else if (length > 8) {
    sizeClass = 'calc-display__value--md';
  }

  return (
    <div className="calc-display" aria-live="polite">
      <div className="calc-display__expression" title={secondaryText || undefined}>
        {secondaryText || '\u00A0'}
      </div>
      <div
        className={`calc-display__value ${sizeClass}`.trim()}
        data-testid="calculator-display"
        title={primaryText}
      >
        {primaryText}
      </div>
    </div>
  );
}
