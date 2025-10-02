/**
 * TouchOptimizedKeypad Component
 * A touch-friendly numeric keypad with haptic feedback and gesture recognition
 */

import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import { useKeypadInteractions } from '../../hooks/useTouchInteractions';
import TouchOptimizedButton from './TouchOptimizedButton';
import '../../styles/touch-interactions.css';

const TouchOptimizedKeypad = forwardRef(({
  value = '',
  onChange = () => {},
  onSubmit = () => {},
  onClear = () => {},
  maxLength = null,
  disabled = false,
  hapticFeedback = true,
  showSubmitButton = true,
  showClearButton = true,
  submitLabel = 'Submit',
  clearLabel = 'Clear',
  className = '',
  displayValue = null,
  placeholder = 'Enter value...',
  allowedKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  customKeys = [],
  layout = 'standard', // 'standard', 'phone', 'calculator'
  ...props
}, ref) => {
  const {
    value: keypadValue,
    isSubmitting,
    handleKeyPress,
    handleSubmit,
    clearValue
  } = useKeypadInteractions({
    onKeyPress: (key, newValue) => {
      onChange(newValue);
    },
    onSubmit: async (submitValue) => {
      await onSubmit(submitValue);
    },
    onClear: () => {
      onChange('');
      onClear();
    },
    hapticFeedback,
    maxLength,
    allowedKeys: [...allowedKeys, ...customKeys.map(k => k.key)]
  });

  // Use controlled value if provided, otherwise use internal value
  const currentValue = value !== '' ? value : keypadValue;

  // Get keypad layout
  const getKeypadLayout = () => {
    const layouts = {
      standard: [
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
        ['clear', '0', 'submit']
      ],
      phone: [
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
        ['*', '0', '#']
      ],
      calculator: [
        ['clear', 'backspace', '/'],
        ['7', '8', '9', '*'],
        ['4', '5', '6', '-'],
        ['1', '2', '3', '+'],
        ['0', '.', '=']
      ]
    };

    return layouts[layout] || layouts.standard;
  };

  // Get key display text
  const getKeyDisplay = (key) => {
    const keyDisplayMap = {
      'clear': 'Clear',
      'backspace': '⌫',
      'submit': '↵',
      '*': '✱',
      '#': '#',
      '/': '÷',
      '*': '×',
      '-': '−',
      '+': '+',
      '=': '=',
      '.': '.'
    };

    // Check for custom keys
    const customKey = customKeys.find(k => k.key === key);
    if (customKey) {
      return customKey.display || customKey.key;
    }

    return keyDisplayMap[key] || key;
  };

  // Get key variant
  const getKeyVariant = (key) => {
    if (key === 'clear') return 'danger';
    if (key === 'submit' || key === '=') return 'success';
    if (['backspace', '*', '#', '/', '-', '+', '.'].includes(key)) return 'secondary';
    return 'primary';
  };

  // Get key size
  const getKeySize = (key) => {
    if (key === '0' && layout === 'calculator') return 'large';
    return 'medium';
  };

  // Handle key press
  const onKeyPress = (key) => {
    if (disabled) return;
    handleKeyPress(key);
  };

  // Handle submit
  const onSubmitPress = async () => {
    if (disabled || !currentValue) return;
    await handleSubmit();
  };

  // Handle clear
  const onClearPress = () => {
    if (disabled) return;
    clearValue();
  };

  const keypadLayout = getKeypadLayout();

  return (
    <div
      ref={ref}
      className={`touch-keypad-container ${className}`}
      {...props}
    >
      {/* Display */}
      <div className="touch-keypad-display">
        <div className="touch-keypad-display__value">
          {displayValue !== null ? displayValue : (currentValue || placeholder)}
        </div>
        {maxLength && (
          <div className="touch-keypad-display__counter">
            {currentValue.length}/{maxLength}
          </div>
        )}
      </div>

      {/* Keypad Grid */}
      <div className="touch-keypad">
        {keypadLayout.map((row, rowIndex) => (
          <div key={rowIndex} className="touch-keypad-row">
            {row.map((key) => {
              const isDisabled = disabled || 
                (key === 'submit' && !currentValue) ||
                (key === 'backspace' && !currentValue) ||
                (maxLength && currentValue.length >= maxLength && !['clear', 'backspace', 'submit'].includes(key));

              return (
                <TouchOptimizedButton
                  key={key}
                  className={`touch-keypad-button touch-keypad-button--${key}`}
                  variant={getKeyVariant(key)}
                  size={getKeySize(key)}
                  disabled={isDisabled}
                  loading={key === 'submit' && isSubmitting}
                  hapticFeedback={hapticFeedback}
                  onClick={() => onKeyPress(key)}
                  ariaLabel={`Keypad ${getKeyDisplay(key)}`}
                >
                  {getKeyDisplay(key)}
                </TouchOptimizedButton>
              );
            })}
          </div>
        ))}
      </div>


    </div>
  );
});

TouchOptimizedKeypad.displayName = 'TouchOptimizedKeypad';

TouchOptimizedKeypad.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSubmit: PropTypes.func,
  onClear: PropTypes.func,
  maxLength: PropTypes.number,
  disabled: PropTypes.bool,
  hapticFeedback: PropTypes.bool,
  showSubmitButton: PropTypes.bool,
  showClearButton: PropTypes.bool,
  submitLabel: PropTypes.string,
  clearLabel: PropTypes.string,
  className: PropTypes.string,
  displayValue: PropTypes.string,
  placeholder: PropTypes.string,
  allowedKeys: PropTypes.arrayOf(PropTypes.string),
  customKeys: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    display: PropTypes.string,
    variant: PropTypes.string
  })),
  layout: PropTypes.oneOf(['standard', 'phone', 'calculator'])
};

// Additional CSS for the keypad component
const keypadStyles = `
.touch-keypad-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-medium);
  background: var(--color-parchment-cream);
  border-radius: var(--border-radius-large);
  padding: var(--spacing-large);
  border: 2px solid var(--color-weathered-bronze);
  box-shadow: var(--elevation-2);
}

.touch-keypad-display {
  background: var(--color-rich-mahogany);
  color: var(--color-parchment-cream);
  border-radius: var(--border-radius-medium);
  padding: var(--spacing-large);
  text-align: center;
  position: relative;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-weathered-bronze);
}

.touch-keypad-display__value {
  font-size: 2rem;
  font-weight: 700;
  font-family: var(--font-family-monospace, 'Courier New', monospace);
  letter-spacing: 0.1em;
  word-break: break-all;
  line-height: 1.2;
}

.touch-keypad-display__counter {
  position: absolute;
  bottom: 4px;
  right: 8px;
  font-size: 0.75rem;
  opacity: 0.7;
  font-weight: 400;
}

.touch-keypad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-medium);
}

.touch-keypad-row {
  display: contents;
}

.touch-keypad-button {
  aspect-ratio: 1;
  font-size: 1.5rem;
  font-weight: 700;
  border-radius: var(--border-radius-medium);
}

.touch-keypad-button--0 {
  grid-column: span 1;
}

.touch-keypad-button--clear {
  background: var(--color-error) !important;
  color: var(--color-parchment-cream) !important;
}

.touch-keypad-button--backspace {
  background: var(--color-adventure-orange) !important;
  color: var(--color-parchment-cream) !important;
  font-size: 1.25rem;
}

.touch-keypad-button--submit {
  background: var(--color-emerald-green) !important;
  color: var(--color-parchment-cream) !important;
}

.touch-keypad-actions {
  display: flex;
  gap: var(--spacing-medium);
  justify-content: center;
}

.touch-keypad-action-button {
  flex: 1;
  max-width: 150px;
}

/* Layout variants */
.touch-keypad-container[data-layout="phone"] .touch-keypad {
  grid-template-columns: repeat(3, 1fr);
}

.touch-keypad-container[data-layout="calculator"] .touch-keypad {
  grid-template-columns: repeat(4, 1fr);
}

.touch-keypad-container[data-layout="calculator"] .touch-keypad-button--0 {
  grid-column: span 2;
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .touch-keypad-container {
    padding: var(--spacing-medium);
    gap: var(--spacing-small);
  }
  
  .touch-keypad {
    gap: var(--spacing-small);
  }
  
  .touch-keypad-button {
    font-size: 1.25rem;
    min-height: var(--touch-target-comfortable);
  }
  
  .touch-keypad-display__value {
    font-size: 1.5rem;
  }
  
  .touch-keypad-actions {
    flex-direction: column;
    gap: var(--spacing-small);
  }
  
  .touch-keypad-action-button {
    max-width: none;
  }
}

/* Tablet optimizations */
@media (min-width: 769px) and (max-width: 1024px) {
  .touch-keypad-button {
    font-size: 1.75rem;
    min-height: calc(var(--touch-target-large) + 8px);
  }
  
  .touch-keypad-display__value {
    font-size: 2.25rem;
  }
}

/* Landscape mobile optimizations */
@media (max-width: 768px) and (orientation: landscape) {
  .touch-keypad-container {
    padding: var(--spacing-small);
  }
  
  .touch-keypad-display {
    min-height: 50px;
    padding: var(--spacing-medium);
  }
  
  .touch-keypad-display__value {
    font-size: 1.25rem;
  }
  
  .touch-keypad-button {
    font-size: 1rem;
    min-height: var(--touch-target-minimum);
  }
}

/* High contrast mode */
@media (prefers-contrast: high) {
  .touch-keypad-display {
    background: #000000;
    color: #FFFFFF;
    border-color: #000000;
  }
  
  .touch-keypad-button {
    border-width: 3px;
  }
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .touch-keypad-button {
    transition: none !important;
  }
  
  .touch-keypad-button:active {
    transform: none !important;
  }
}

/* Focus management */
.touch-keypad-button:focus-visible {
  outline: 3px solid var(--color-emerald-green);
  outline-offset: 2px;
  z-index: 10;
}

/* Loading state for submit button */
.touch-keypad-button--submit[aria-busy="true"] {
  pointer-events: none;
  opacity: 0.8;
}

/* Error state */
.touch-keypad-container--error .touch-keypad-display {
  border-color: var(--color-error);
  animation: shake 0.6s ease-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

/* Success state */
.touch-keypad-container--success .touch-keypad-display {
  border-color: var(--color-emerald-green);
  background: var(--color-emerald-green);
}
`;

// Inject keypad styles
if (typeof document !== 'undefined') {
  const styleId = 'touch-optimized-keypad-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = keypadStyles;
    document.head.appendChild(style);
  }
}

export default TouchOptimizedKeypad;