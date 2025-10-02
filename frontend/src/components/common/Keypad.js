import React, { useState, useEffect } from "react";
import styled, { keyframes } from "styled-components";
import { EnhancedButton } from './AdventureComponents';
import TouchOptimizedKeypad from './TouchOptimizedKeypad';
import { useKeypadInteractions } from '../../hooks/useTouchInteractions';
import '../../styles/touch-interactions.css';

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const buttonPress = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(0.95); }
  100% { transform: scale(1); }
`;

// Main Container
const KeypadContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px;
  background: var(--color-neutral);
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  animation: ${fadeInUp} 0.6s ease-out;
  width: fit-content;
  margin: 0 auto;
  position: relative;

  @media (max-width: 768px) {
    padding: 16px;
  }

  @media (max-width: 480px) {
    padding: 12px;
  }
`;

// Display for current input
const KeypadDisplay = styled.div`
  width: 100%;
  padding: 16px 20px;
  background: var(--color-light-cream);
  border: 2px solid var(--color-supporting);
  border-radius: 12px;
  text-align: center;
  font-family: var(--font-family-primary-heading);
  font-size: 24px;
  font-weight: 700;
  color: var(--color-tertiary);
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  margin: 0 auto;

  @media (max-width: 768px) {
    font-size: 20px;
    min-height: 50px;
    padding: 12px 16px;
  }

  @media (max-width: 480px) {
    font-size: 18px;
    min-height: 45px;
    padding: 10px 14px;
  }
`;

// Grid for number buttons
const KeypadGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  width: 100%;
  max-width: 240px;
  margin: 0 auto;
  justify-items: center;
  place-items: center;
  justify-content: center;

  @media (max-width: 768px) {
    gap: 10px;
    max-width: 200px;
  }

  @media (max-width: 480px) {
    gap: 8px;
    max-width: 180px;
  }
`;

// Individual keypad button with touch optimizations
const KeypadButton = styled(EnhancedButton)`
  min-width: var(--touch-target-large); /* 52px minimum for touch */
  min-height: var(--touch-target-large);
  width: 70px;
  height: 60px;
  font-size: 20px;
  font-weight: 700;
  border-radius: 12px;
  background: var(--color-primary);
  color: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  transition: all var(--touch-feedback-duration) var(--touch-feedback-easing);
  justify-self: center;
  align-self: center;
  touch-action: manipulation;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  margin: var(--touch-spacing-minimum); /* Ensure 8px spacing */

  &:hover:not(:disabled) {
    background: var(--color-secondary);
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2);
  }

  &:active:not(:disabled) {
    animation: ${buttonPress} 0.1s ease;
    transform: scale(0.95);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }

  &:focus-visible {
    outline: 3px solid var(--color-emerald-green);
    outline-offset: 2px;
  }

  @media (max-width: 768px) {
    min-width: var(--touch-target-comfortable); /* 48px on mobile */
    min-height: var(--touch-target-comfortable);
    width: 60px;
    height: 50px;
    font-size: 18px;
  }

  @media (max-width: 480px) {
    min-width: var(--touch-target-minimum); /* 44px on small screens */
    min-height: var(--touch-target-minimum);
    width: 55px;
    height: 45px;
    font-size: 16px;
  }
`;

// Action buttons (Backspace and Submit) with enhanced touch feedback
const ActionButton = styled(KeypadButton)`
  background: var(--color-secondary);
  font-size: 24px; // Larger icon size
  width: 70px; // Same fixed width as regular buttons

  &.submit-button {
    background: var(--color-emerald-green); // Use design system green
  }

  &.backspace-button {
    background: var(--color-adventure-orange);
  }

  &:hover:not(:disabled) {
    background: var(--color-primary);
  }

  /* Enhanced haptic feedback visual indicator */
  &:active:not(:disabled) {
    background: var(--color-treasure-gold);
    transform: scale(0.92); /* Slightly more feedback for actions */
  }

  @media (max-width: 768px) {
    width: 60px;
  }

  @media (max-width: 480px) {
    width: 55px;
  }
`;

// Error message
const ErrorMessage = styled.div`
  color: var(--color-danger-bg, #dc3545);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  margin-top: 8px;
  min-height: 20px;

  @media (max-width: 480px) {
    font-size: 12px;
  }
`;

// Helper text
const HelperText = styled.div`
  color: var(--color-surface);
  font-size: 12px;
  text-align: center;
  margin-top: 4px;
  font-style: italic;

  @media (max-width: 480px) {
    font-size: 11px;
  }
`;

const Keypad = ({
  value = "",
  onChange,
  onSubmit,
  placeholder = "Enter number",
  maxLength = 2,
  minValue = 1,
  maxValue = 10,
  helperText = "",
  disabled = false,
  autoSubmit = false, // Auto-submit when maxLength is reached
  hapticFeedback = true, // Enable haptic feedback by default
  useTouchOptimized = true, // Use new touch-optimized version by default
  className,
  ...props
}) => {
  const [currentValue, setCurrentValue] = useState(value.toString());
  const [error, setError] = useState("");

  // Use touch-optimized keypad interactions
  const {
    value: keypadValue,
    isSubmitting,
    handleKeyPress: touchHandleKeyPress,
    handleSubmit: touchHandleSubmit,
    clearValue
  } = useKeypadInteractions({
    onKeyPress: (key, newValue) => {
      setCurrentValue(newValue);
      if (onChange) {
        onChange(newValue);
      }
      setError("");
      
      // Auto-submit if enabled and max length reached
      if (autoSubmit && newValue.length === maxLength) {
        setTimeout(() => handleSubmit(newValue), 200);
      }
    },
    onSubmit: async (submitValue) => {
      const numValue = parseInt(submitValue, 10);
      
      // Validation
      if (!submitValue || isNaN(numValue)) {
        setError("Please enter a valid number");
        throw new Error("Invalid number");
      }

      if (numValue < minValue || numValue > maxValue) {
        setError(`Please enter a number between ${minValue} and ${maxValue}`);
        throw new Error("Number out of range");
      }

      setError("");
      if (onSubmit) {
        await onSubmit(numValue);
      }
    },
    onClear: () => {
      setCurrentValue("");
      if (onChange) {
        onChange("");
      }
      setError("");
    },
    hapticFeedback,
    maxLength,
    allowedKeys: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  });

  // If touch-optimized version is requested, use the new component
  if (useTouchOptimized) {
    return (
      <TouchOptimizedKeypad
        value={currentValue}
        onChange={(newValue) => {
          setCurrentValue(newValue);
          if (onChange) {
            onChange(newValue);
          }
          setError("");
        }}
        onSubmit={async (submitValue) => {
          const numValue = parseInt(submitValue, 10);
          
          // Validation
          if (!submitValue || isNaN(numValue)) {
            setError("Please enter a valid number");
            throw new Error("Invalid number");
          }

          if (numValue < minValue || numValue > maxValue) {
            setError(`Please enter a number between ${minValue} and ${maxValue}`);
            throw new Error("Number out of range");
          }

          if (numValue < minValue || numValue > maxValue) {
            setError(`Please enter a number between ${minValue} and ${maxValue}`);
            throw new Error("Number out of range");
          }

          setError("");
          if (onSubmit) {
            await onSubmit(numValue);
          }
        }}
        onClear={() => {
          setCurrentValue("");
          if (onChange) {
            onChange("");
          }
          setError("");
        }}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        hapticFeedback={hapticFeedback}
        className={className}
        {...props}
      />
    );
  }

  // Update internal state when prop changes
  useEffect(() => {
    setCurrentValue(value.toString());
  }, [value]);

  // Handle number button press
  const handleNumberPress = (number) => {
    if (disabled) return;

    const newValue = currentValue + number.toString();

    // Check max length
    if (newValue.length > maxLength) {
      setError(`Maximum ${maxLength} digits allowed`);
      return;
    }

    setCurrentValue(newValue);
    setError("");

    // Call onChange callback
    if (onChange) {
      onChange(newValue);
    }

    // Auto-submit if enabled and max length reached
    if (autoSubmit && newValue.length === maxLength) {
      setTimeout(() => handleSubmit(newValue), 200);
    }
  };

  // Handle backspace
  const handleBackspace = () => {
    if (disabled) return;

    const newValue = currentValue.slice(0, -1);
    setCurrentValue(newValue);
    setError("");

    if (onChange) {
      onChange(newValue);
    }
  };

  // Handle submit
  const handleSubmit = (valueToSubmit = currentValue) => {
    if (disabled) return;

    const numValue = parseInt(valueToSubmit, 10);

    // Validation
    if (!valueToSubmit || isNaN(numValue)) {
      setError("Please enter a valid number");
      return;
    }

    // Special validation for team members (0 is not allowed)
    if (numValue === 0) {
      setError("Team must have between 1-9 members");
      return;
    }

    if (numValue < minValue || numValue > maxValue) {
      setError(`Please enter a number between ${minValue} and ${maxValue}`);
      return;
    }

    setError("");

    if (onSubmit) {
      onSubmit(numValue);
    }
  };

  // Generate number buttons (1-9) with touch optimizations
  const numberButtons = [];
  for (let i = 1; i <= 9; i++) {
    numberButtons.push(
      <KeypadButton
        key={i}
        onClick={() => handleNumberPress(i)}
        disabled={disabled}
        variant="filled"
        hapticFeedback={hapticFeedback}
        ariaLabel={`Number ${i}`}
      >
        {i}
      </KeypadButton>
    );
  }

  return (
    <KeypadContainer className={className} {...props}>
      <KeypadDisplay>{currentValue || placeholder}</KeypadDisplay>

      <KeypadGrid>
        {numberButtons}
        <ActionButton
          className="clear clear-button"
          onClick={handleBackspace}
          disabled={disabled || !currentValue}
          variant="filled"
          hapticFeedback={hapticFeedback}
          ariaLabel="Clear"
        >
          Clear
        </ActionButton>
        <KeypadButton
          onClick={() => handleNumberPress(0)}
          disabled={disabled}
          variant="filled"
          hapticFeedback={hapticFeedback}
          ariaLabel="Number 0"
        >
          0
        </KeypadButton>
        <ActionButton
          className="submit-button"
          onClick={() => handleSubmit()}
          disabled={disabled || !currentValue}
          loading={isSubmitting}
          variant="filled"
          hapticFeedback={hapticFeedback}
          ariaLabel="Submit"
        >
          ↵
        </ActionButton>
      </KeypadGrid>

      <ErrorMessage>{error}</ErrorMessage>

      {helperText && <HelperText>{helperText}</HelperText>}
    </KeypadContainer>
  );
};

export default Keypad;
