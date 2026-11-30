export default function Button({
  label,
  value,
  variant = 'number',
  spanTwo = false,
  isActive = false,
  isSelected = false,
  ariaLabel,
  onPress,
}) {
  const classes = [
    'calc-btn',
    `calc-btn--${variant}`,
    spanTwo ? 'calc-btn--span-2' : '',
    isActive ? 'is-pressed' : '',
    isSelected ? 'is-selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-label={ariaLabel || label}
      aria-pressed={isSelected || undefined}
      onClick={(e) => {
        // Prevent focused buttons from re-triggering on Enter keydown.
        e.currentTarget.blur();
        onPress(value ?? label);
      }}
    >
      {label}
    </button>
  );
}
